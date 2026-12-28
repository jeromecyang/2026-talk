#!/usr/bin/env python3
"""
Optimize local images in ./images into ./images-optimized and upload them to ImageKit.

Usage:
  python3 scripts/imagekit_sync.py --optimize
  python3 scripts/imagekit_sync.py --upload
  python3 scripts/imagekit_sync.py --optimize --upload
"""

import argparse
import base64
import concurrent.futures
import json
import mimetypes
import os
import shutil
import subprocess
import sys
import time
import urllib.error
import urllib.request
import uuid
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC_DIR = ROOT / "images"
OPT_DIR = ROOT / "images-optimized"
ENV_FILE = ROOT / ".env"

MAX_EDGE = 2000
FFMPEG_JPEG_Q = 5  # ~82-85 visual JPEG quality (2=highest, 31=lowest)
UPLOAD_URL = "https://upload.imagekit.io/api/v1/files/upload"


def load_env(path: Path) -> dict[str, str]:
    env = dict(os.environ)
    if path.exists():
        for line in path.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            k, v = line.split("=", 1)
            env[k.strip()] = v.strip().strip('"').strip("'")
    return env


def collect_files(base_dir: Path) -> list[Path]:
    files = []
    for root, _, names in os.walk(base_dir):
        for name in sorted(names):
            if name.startswith("."):
                continue
            files.append(Path(root) / name)
    return sorted(files)


def get_sips_dims(path: Path) -> tuple[int, int]:
    out = subprocess.check_output(
        ["sips", "-g", "pixelWidth", "-g", "pixelHeight", str(path)],
        stderr=subprocess.DEVNULL,
    ).decode("utf-8", errors="ignore")
    w = h = 0
    for line in out.splitlines():
        line = line.strip()
        if line.startswith("pixelWidth:"):
            w = int(line.split(":", 1)[1].strip())
        elif line.startswith("pixelHeight:"):
            h = int(line.split(":", 1)[1].strip())
    return w, h


def optimize_one(src: Path) -> tuple[str, int, int, str]:
    rel = src.relative_to(SRC_DIR)
    dst = OPT_DIR / rel
    dst.parent.mkdir(parents=True, exist_ok=True)

    orig_size = src.stat().st_size
    ext = src.suffix.lower()

    if ext in {".jpg", ".jpeg"}:
        w, h = get_sips_dims(src)
        vf = f"scale='min({MAX_EDGE},iw)':'min({MAX_EDGE},ih)':force_original_aspect_ratio=decrease"
        cmd = [
            "ffmpeg",
            "-y",
            "-loglevel",
            "error",
            "-i",
            str(src),
            "-vf",
            vf,
            "-q:v",
            str(FFMPEG_JPEG_Q),
            "-map_metadata",
            "-1",
            str(dst),
        ]
        subprocess.run(cmd, check=True)

        # Verify output matches visual orientation (in case of unusual EXIF rotation)
        ow, oh = get_sips_dims(dst)
        if (w > h) != (ow > oh) and w != h:
            # Fallback to sips if EXIF rotation differed
            sips_cmd = ["sips"]
            if max(w, h) > MAX_EDGE:
                sips_cmd += ["-Z", str(MAX_EDGE)]
            sips_cmd += ["-s", "format", "jpeg", "-s", "formatOptions", "72", str(src), "--out", str(dst)]
            subprocess.run(sips_cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

        new_size = dst.stat().st_size
        if new_size >= orig_size:
            shutil.copy2(src, dst)
            return str(rel), orig_size, orig_size, "kept original (already smaller)"
        ow, oh = get_sips_dims(dst)
        note = f"{w}x{h} -> {ow}x{oh}, q{FFMPEG_JPEG_Q}" if (w != ow or h != oh) else f"re-encoded q{FFMPEG_JPEG_Q}"
        return str(rel), orig_size, new_size, note

    if ext == ".png":
        w, h = get_sips_dims(src)
        tmp_src = src
        tmp_resized = dst.with_suffix(".resized.png")
        if max(w, h) > MAX_EDGE:
            subprocess.run(
                ["sips", "-Z", str(MAX_EDGE), str(src), "--out", str(tmp_resized)],
                check=True,
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
            )
            tmp_src = tmp_resized

        try:
            subprocess.run(
                [
                    "ffmpeg",
                    "-y",
                    "-loglevel",
                    "error",
                    "-i",
                    str(tmp_src),
                    "-pred",
                    "mixed",
                    "-compression_level",
                    "100",
                    str(dst),
                ],
                check=True,
            )
            if dst.stat().st_size >= orig_size:
                shutil.copy2(src, dst)
                note = "kept original (already smaller)"
            else:
                note = "lossless PNG recompressed"
        except Exception:
            shutil.copy2(tmp_src, dst)
            note = "copied"
        finally:
            if tmp_resized.exists():
                tmp_resized.unlink()

        return str(rel), orig_size, dst.stat().st_size, note

    shutil.copy2(src, dst)
    return str(rel), orig_size, orig_size, "copied as-is"


def run_optimize() -> None:
    if not SRC_DIR.exists():
        sys.exit(f"Source directory not found: {SRC_DIR}")

    if OPT_DIR.exists():
        shutil.rmtree(OPT_DIR)
    OPT_DIR.mkdir(parents=True, exist_ok=True)

    files = collect_files(SRC_DIR)
    print(f"Optimizing {len(files)} files from {SRC_DIR} -> {OPT_DIR} (max edge {MAX_EDGE}px, ffmpeg q:v {FFMPEG_JPEG_Q})...")

    total_before = 0
    total_after = 0
    results = []

    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
        for res in pool.map(optimize_one, files):
            rel, before, after, note = res
            total_before += before
            total_after += after
            results.append(res)

    saved_pct = (1 - total_after / total_before) * 100 if total_before else 0
    print(
        f"Done: {len(results)} files | "
        f"{total_before / 1024 / 1024:.2f} MB -> {total_after / 1024 / 1024:.2f} MB "
        f"(saved {saved_pct:.1f}%)"
    )

    largest = sorted(results, key=lambda r: r[2], reverse=True)[:8]
    print("\nLargest files after optimization:")
    for rel, before, after, note in largest:
        print(f"  {after / 1024:7.1f} KB (was {before / 1024:7.1f} KB)  {rel}  [{note}]")


def encode_multipart(fields: dict[str, str], file_field: str, filename: str, file_bytes: bytes, content_type: str) -> tuple[bytes, str]:
    boundary = f"----ImageKitBoundary{uuid.uuid4().hex}"
    parts: list[bytes] = []
    for k, v in fields.items():
        parts.append(f"--{boundary}\r\n".encode())
        parts.append(f'Content-Disposition: form-data; name="{k}"\r\n\r\n'.encode())
        parts.append(f"{v}\r\n".encode())

    parts.append(f"--{boundary}\r\n".encode())
    parts.append(
        f'Content-Disposition: form-data; name="{file_field}"; filename="{filename}"\r\n'.encode()
    )
    parts.append(f"Content-Type: {content_type}\r\n\r\n".encode())
    parts.append(file_bytes)
    parts.append(b"\r\n")
    parts.append(f"--{boundary}--\r\n".encode())
    return b"".join(parts), f"multipart/form-data; boundary={boundary}"


def upload_one(file_path: Path, base_dir: Path, ik_folder: str, auth_header: str) -> tuple[str, bool, str]:
    rel = file_path.relative_to(base_dir)
    sub = rel.parent.as_posix()
    folder = ik_folder.rstrip("/")
    if sub and sub != ".":
        folder = f"{folder}/{sub}"
    if not folder.startswith("/"):
        folder = "/" + folder

    content_type = mimetypes.guess_type(file_path.name)[0] or "application/octet-stream"
    file_bytes = file_path.read_bytes()

    fields = {
        "fileName": file_path.name,
        "folder": folder,
        "useUniqueFileName": "false",
        "overwriteFile": "true",
    }
    body, ct = encode_multipart(fields, "file", file_path.name, file_bytes, content_type)

    last_err = ""
    for attempt in range(1, 4):
        req = urllib.request.Request(
            UPLOAD_URL,
            data=body,
            method="POST",
            headers={
                "Authorization": auth_header,
                "Content-Type": ct,
                "User-Agent": "2026-talk-imagekit-sync/1.0",
            },
        )
        try:
            with urllib.request.urlopen(req, timeout=60) as resp:
                payload = json.loads(resp.read().decode("utf-8"))
                return str(rel), True, payload.get("url", "")
        except urllib.error.HTTPError as e:
            err_body = e.read().decode("utf-8", errors="ignore")
            last_err = f"HTTP {e.code}: {err_body[:200]}"
            if e.code in {429, 500, 502, 503, 504} and attempt < 3:
                time.sleep(attempt * 1.5)
                continue
            break
        except Exception as e:
            last_err = str(e)
            if attempt < 3:
                time.sleep(attempt * 1.5)
                continue
            break

    return str(rel), False, last_err


def run_upload() -> None:
    env = load_env(ENV_FILE)
    private_key = env.get("IMAGEKIT_PRIVATE_KEY", "").strip()
    ik_folder = env.get("IMAGEKIT_FOLDER", "/2026-talk").strip()
    if not private_key:
        sys.exit("IMAGEKIT_PRIVATE_KEY not found in .env or environment")

    base_dir = OPT_DIR if OPT_DIR.exists() else SRC_DIR
    files = collect_files(base_dir)
    if not files:
        sys.exit(f"No files found in {base_dir}")

    token = base64.b64encode(f"{private_key}:".encode("utf-8")).decode("ascii")
    auth_header = f"Basic {token}"

    print(f"Uploading {len(files)} files from {base_dir} -> ImageKit folder {ik_folder}...")

    ok = 0
    failed = []
    sample_urls = []

    with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
        futures = [
            pool.submit(upload_one, f, base_dir, ik_folder, auth_header)
            for f in files
        ]
        for idx, fut in enumerate(concurrent.futures.as_completed(futures), 1):
            rel, success, info = fut.result()
            if success:
                ok += 1
                if len(sample_urls) < 5:
                    sample_urls.append(info)
            else:
                failed.append((rel, info))
                print(f"  FAIL [{rel}]: {info}")
            if idx % 20 == 0 or idx == len(files):
                print(f"  Progress: {idx}/{len(files)} ({ok} ok, {len(failed)} failed)")

    print(f"\nUpload complete: {ok}/{len(files)} succeeded, {len(failed)} failed.")
    if sample_urls:
        print("Sample ImageKit URLs:")
        for u in sample_urls:
            print(f"  {u}")
    if failed:
        sys.exit(1)


def main() -> None:
    parser = argparse.ArgumentParser(description="Optimize and upload images to ImageKit")
    parser.add_argument("--optimize", action="store_true", help="Optimize ./images into ./images-optimized")
    parser.add_argument("--upload", action="store_true", help="Upload ./images-optimized to ImageKit")
    args = parser.parse_args()

    if not args.optimize and not args.upload:
        parser.print_help()
        sys.exit(1)

    if args.optimize:
        run_optimize()
    if args.upload:
        run_upload()


if __name__ == "__main__":
    main()
