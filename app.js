(function () {
  const ICONS = {
    external: `<svg class="point-icon" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M6 14L14 6M14 6H7.5M14 6V12.5" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" />
    </svg>`,
    slide: `<svg class="point-icon" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <rect x="2.75" y="4" width="14.5" height="10" rx="2" stroke="currentColor" stroke-width="1.6"/>
      <path d="M10 14V17M7 17H13" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M8.5 7.2L12.2 9L8.5 10.8V7.2Z" fill="currentColor"/>
    </svg>`,
    htmlPage: `<svg class="point-icon" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <rect x="2.75" y="4" width="14.5" height="12" rx="2" stroke="currentColor" stroke-width="1.6"/>
      <path d="M2.75 7.5H17.25" stroke="currentColor" stroke-width="1.4"/>
      <circle cx="5.5" cy="5.75" r="0.7" fill="currentColor"/>
      <circle cx="7.7" cy="5.75" r="0.7" fill="currentColor"/>
    </svg>`,
    map: `<svg class="point-icon" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M2.75 5.2L7.5 3.5L12.5 5.5L17.25 3.8V14.8L12.5 16.5L7.5 14.5L2.75 16.2V5.2Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M7.5 3.5V14.5M12.5 5.5V16.5" stroke="currentColor" stroke-width="1.4"/>
    </svg>`,
    youtube: `<svg class="point-icon" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <rect x="2.5" y="4.25" width="15" height="11.5" rx="3" stroke="currentColor" stroke-width="1.6"/>
      <path d="M8.5 7.6L13 10L8.5 12.4V7.6Z" fill="currentColor"/>
    </svg>`,
    image: `<svg class="point-icon" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <rect x="2.75" y="3.75" width="14.5" height="12.5" rx="2.2" stroke="currentColor" stroke-width="1.6"/>
      <circle cx="7.2" cy="7.8" r="1.25" fill="currentColor"/>
      <path d="M3.5 14L7.8 10.2L10.8 12.8L13.5 10.4L16.5 13.4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,
    album: `<svg class="point-icon" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <rect x="4.5" y="5" width="12.75" height="11" rx="2" stroke="currentColor" stroke-width="1.55"/>
      <path d="M2.75 13.25V4.75C2.75 3.65 3.65 2.75 4.75 2.75H14.25" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
      <circle cx="8.4" cy="8.7" r="1.1" fill="currentColor"/>
      <path d="M5.2 14L8.6 10.9L11.2 13.1L13.6 11L16.5 13.8" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,
  };

  const heroEl = document.getElementById("hero");
  const navEl = document.getElementById("chapter-nav");
  const mainEl = document.getElementById("outline-main");
  const footerEl = document.getElementById("site-footer");
  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("is-visible");
    }, 2200);
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // Parse YouTube timestamp strings like "90", "90s", "1m30s", "1h2m3s" into seconds
  function parseYouTubeTime(val) {
    if (!val) return 0;
    const s = String(val).trim();
    if (/^\d+$/.test(s)) return Number(s);
    const match = s.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/i);
    if (!match) return 0;
    return Number(match[1] || 0) * 3600 + Number(match[2] || 0) * 60 + Number(match[3] || 0);
  }

  // Normalize any YouTube URL (watch?v=, youtu.be/, shorts/, embed/) to an embed URL
  function toYouTubeEmbedUrl(rawUrl, startOverride, endOverride) {
    const trimmed = (rawUrl || "").trim();
    if (!trimmed || trimmed === "#") return "";
    try {
      const parsed = new URL(trimmed);
      let videoId = "";

      if (parsed.hostname.includes("youtu.be")) {
        videoId = parsed.pathname.replace(/^\/+/, "").split("/")[0];
      } else if (parsed.pathname === "/watch") {
        videoId = parsed.searchParams.get("v") || "";
      } else {
        const pathMatch = parsed.pathname.match(/^\/(?:embed|shorts|live)\/([^/?]+)/);
        if (pathMatch) videoId = pathMatch[1];
      }

      if (!videoId) return "";

      const params = new URLSearchParams({ rel: "0", modestbranding: "1" });
      const startSec =
        parseYouTubeTime(startOverride) ||
        parseYouTubeTime(parsed.searchParams.get("t")) ||
        parseYouTubeTime(parsed.searchParams.get("start"));
      const endSec =
        parseYouTubeTime(endOverride) ||
        parseYouTubeTime(parsed.searchParams.get("end"));

      if (startSec > 0) params.set("start", String(startSec));
      if (endSec > 0) params.set("end", String(endSec));

      return `https://www.youtube.com/embed/${encodeURIComponent(videoId)}?${params.toString()}`;
    } catch {
      return "";
    }
  }

  // Modal state & elements
  const backdrop = document.getElementById("viewer-backdrop");
  const shell = document.getElementById("viewer-shell");
  const stage = document.getElementById("viewer-stage");
  const codeEl = document.getElementById("viewer-code");
  const titleEl = document.getElementById("viewer-title");
  const openTabBtn = document.getElementById("viewer-open-tab");
  const fullscreenBtn = document.getElementById("viewer-fullscreen");
  const closeBtn = document.getElementById("viewer-close");
  const deckBar = document.getElementById("viewer-deck-bar");
  const deckDots = document.getElementById("deck-dots");
  const deckCounter = document.getElementById("deck-counter");
  const deckPrevBtn = document.getElementById("deck-prev");
  const deckNextBtn = document.getElementById("deck-next");

  const WORKFLOW_ICONS = {
    pen: `<svg class="deck-wf-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M12 20h9"/>
      <path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z"/>
    </svg>`,
    mic: `<svg class="deck-wf-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="9" y="2" width="6" height="11" rx="3"/>
      <path d="M5 10a7 7 0 0 0 14 0"/>
      <path d="M12 17v4M8 21h8"/>
    </svg>`,
    wave: `<svg class="deck-wf-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M2 12h2M6 8v8M10 4v16M14 9v6M18 6v12M22 12h-2"/>
    </svg>`,
    upload: `<svg class="deck-wf-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M12 16V4m0 0-4 4m4-4 4 4"/>
      <path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>
    </svg>`,
    globe: `<svg class="deck-wf-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9"/>
      <path d="M3 12h18M12 3a14.5 14.5 0 0 1 0 18M12 3a14.5 14.5 0 0 0 0 18"/>
    </svg>`,
    mail: `<svg class="deck-wf-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="2"/>
      <path d="m3 7 9 6 9-6"/>
    </svg>`,
    sparkle: `<svg class="deck-wf-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9Z"/>
      <path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9Z"/>
    </svg>`,
    default: `<svg class="deck-wf-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="8"/>
      <path d="M12 8v4l2.5 2.5"/>
    </svg>`,
  };

  let talkDecks = {};
  let imageBaseUrl = "";
  let itemConfigMap = new Map();

  function resolveImageUrl(rawUrl) {
    const url = String(rawUrl || "").trim();
    if (!url || !imageBaseUrl) return url;
    if (/^(?:\.?\/)?images\/(.+)$/.test(url)) {
      return `${imageBaseUrl}/${url.replace(/^(?:\.?\/)?images\//, "")}`;
    }
    if (/^(?:\.?\/)?images\/?$/.test(url)) {
      return imageBaseUrl;
    }
    return url;
  }
  let activeDeck = null;
  let activeSlideIdx = 0;
  let activeFocusIdx = -1;
  let activeGalleryIdx = -1;
  let activeAlbum = null;
  let activeAlbumIdx = 0;
  let activeAlbumGrid = false;
  let lastTriggerEl = null;

  function getFocusableCount(slide) {
    if (!slide || slide.focus === false) return 0;
    if (slide.layout === "workflow") return Array.isArray(slide.steps) ? slide.steps.length : 0;
    if (slide.layout === "cards") return Array.isArray(slide.cards) ? slide.cards.length : 0;
    if (slide.layout === "bullets") return Array.isArray(slide.items) ? slide.items.length : 0;
    return 0;
  }

  function applySlideFocus() {
    const group = stage.querySelector("[data-focus-group]");
    if (!group) return;
    group.classList.toggle("has-focus", activeFocusIdx !== -1);
    group.querySelectorAll("[data-focus-idx]").forEach((el) => {
      const isActive = Number(el.dataset.focusIdx) === activeFocusIdx;
      el.classList.toggle("is-active", isActive);
      el.setAttribute("aria-pressed", isActive ? "true" : "false");
    });
  }

  function renderDeckSlide() {
    if (!activeDeck || !activeDeck.slides?.length) return;
    const slides = activeDeck.slides;
    const slide = slides[activeSlideIdx];
    const focusEnabled = getFocusableCount(slide) > 0;

    let html = "";
    if (slide.layout === "cards") {
      const cards = slide.cards || [];
      const colsClass = cards.length === 2 ? " deck-cards--2" : "";
      html = `
        <div class="deck-canvas">
          ${slide.kicker ? `<div class="deck-kicker">${escapeHtml(slide.kicker)}</div>` : ""}
          <h2 class="deck-heading">${escapeHtml(slide.title)}</h2>
          <div class="deck-cards${colsClass}${focusEnabled && activeFocusIdx !== -1 ? " has-focus" : ""}"${focusEnabled ? " data-focus-group" : ""}>
            ${cards
              .map((c, idx) => {
                const credit = c.imageCredit || c.credit || "";
                const isActive = focusEnabled && idx === activeFocusIdx;
                const focusAttrs = focusEnabled
                  ? ` data-focus-idx="${idx}" role="button" tabindex="0" aria-pressed="${isActive ? "true" : "false"}"`
                  : "";
                return `
                <div class="deck-card${focusEnabled ? " deck-focus-item" : ""}${isActive ? " is-active" : ""}"${focusAttrs}>
                  ${
                    c.image
                      ? `<div class="deck-card-media">
                           <img
                             src="${escapeHtml(resolveImageUrl(c.image))}"
                             alt="${escapeHtml(c.imageAlt || c.title || "")}"
                             style="${c.imageFit ? `object-fit:${escapeHtml(c.imageFit)};` : ""}${c.imagePosition ? `object-position:${escapeHtml(c.imagePosition)};` : ""}"
                           />
                           ${credit ? `<span class="deck-media-credit" title="${escapeHtml(credit)}">${escapeHtml(credit)}</span>` : ""}
                         </div>`
                      : ""
                  }
                  ${c.tag ? `<span class="deck-card-tag">${escapeHtml(c.tag)}</span>` : ""}
                  <h3 class="deck-card-title">${escapeHtml(c.title)}</h3>
                  ${c.body ? `<p class="deck-card-body">${escapeHtml(c.body)}</p>` : ""}
                </div>
              `;
              })
              .join("")}
          </div>
        </div>
      `;
    } else if (slide.layout === "bullets") {
      const hasImage = Boolean(slide.image);
      const credit = slide.imageCredit || slide.credit || "";
      const imgFit = slide.imageFit || "contain";
      const imgStyle = `object-fit:${escapeHtml(imgFit)};${slide.imagePosition ? `object-position:${escapeHtml(slide.imagePosition)};` : ""}`;
      const bulletsHtml = `
        <ul class="deck-bullets${focusEnabled && activeFocusIdx !== -1 ? " has-focus" : ""}"${focusEnabled ? " data-focus-group" : ""}>
          ${(slide.items || [])
            .map((item, idx) => {
              const isActive = focusEnabled && idx === activeFocusIdx;
              const focusAttrs = focusEnabled
                ? ` data-focus-idx="${idx}" role="button" tabindex="0" aria-pressed="${isActive ? "true" : "false"}"`
                : "";
              return `
              <li class="deck-bullet${focusEnabled ? " deck-focus-item" : ""}${isActive ? " is-active" : ""}"${focusAttrs}>
                <div class="deck-bullet-h">${escapeHtml(item.heading)}</div>
                <div class="deck-bullet-b">${escapeHtml(item.body)}</div>
              </li>
            `;
            })
            .join("")}
        </ul>
      `;
      const mediaHtml = hasImage
        ? `
          <figure class="deck-bullets-media">
            <div class="deck-bullets-media-frame${imgFit === "cover" ? " is-cover" : ""}">
              <img
                src="${escapeHtml(resolveImageUrl(slide.image))}"
                alt="${escapeHtml(slide.imageAlt || slide.imageCaption || slide.title || "")}"
                style="${imgStyle}"
              />
            </div>
            ${slide.imageCaption ? `<figcaption class="deck-image-caption">${escapeHtml(slide.imageCaption)}</figcaption>` : ""}
            ${credit ? `<div class="deck-image-credit">圖片來源：${escapeHtml(credit)}</div>` : ""}
          </figure>
        `
        : "";

      html = `
        <div class="deck-canvas${hasImage ? " deck-canvas--bullets-split" : ""}">
          ${slide.kicker ? `<div class="deck-kicker">${escapeHtml(slide.kicker)}</div>` : ""}
          <h2 class="deck-heading">${escapeHtml(slide.title)}</h2>
          ${
            hasImage
              ? `<div class="deck-bullets-split">
                   ${bulletsHtml}
                   ${mediaHtml}
                 </div>`
              : bulletsHtml
          }
          ${slide.footer ? `<div class="deck-footer-note">${escapeHtml(slide.footer)}</div>` : ""}
        </div>
      `;
    } else if (slide.layout === "text") {
      const paragraphs = Array.isArray(slide.body) ? slide.body : [slide.body || ""];
      html = `
        <div class="deck-canvas deck-canvas--text">
          ${slide.kicker ? `<div class="deck-kicker">${escapeHtml(slide.kicker)}</div>` : ""}
          <h2 class="deck-heading">${escapeHtml(slide.title)}</h2>
          <div class="deck-text-card">
            ${paragraphs
              .filter(Boolean)
              .map((p) => `<p class="deck-text-body">${escapeHtml(p)}</p>`)
              .join("")}
          </div>
          ${slide.footer ? `<div class="deck-footer-note">${escapeHtml(slide.footer)}</div>` : ""}
        </div>
      `;
    } else if (slide.layout === "compare") {
      const rows = Array.isArray(slide.rows) ? slide.rows : [];
      const hasHeaders = Boolean(slide.leftLabel || slide.rightLabel);
      html = `
        <div class="deck-canvas deck-canvas--compare">
          ${slide.kicker ? `<div class="deck-kicker">${escapeHtml(slide.kicker)}</div>` : ""}
          <h2 class="deck-heading">${escapeHtml(slide.title)}</h2>
          <div class="deck-compare-card">
            ${
              hasHeaders
                ? `<div class="deck-compare-row deck-compare-row--head">
                     <div class="deck-compare-col deck-compare-col--left">${escapeHtml(slide.leftLabel || "")}</div>
                     <div class="deck-compare-col deck-compare-col--right">${escapeHtml(slide.rightLabel || "")}</div>
                   </div>`
                : ""
            }
            ${rows
              .map(
                (r) => `
                <div class="deck-compare-row">
                  <div class="deck-compare-col deck-compare-col--left">${escapeHtml(r.left)}</div>
                  <div class="deck-compare-col deck-compare-col--right">${escapeHtml(r.right)}</div>
                </div>
              `
              )
              .join("")}
          </div>
          ${slide.footer ? `<div class="deck-footer-note">${escapeHtml(slide.footer)}</div>` : ""}
        </div>
      `;
    } else if (slide.layout === "image") {
      const isCover = slide.imageFit === "cover";
      const credit = slide.imageCredit || slide.credit || "";
      html = `
        <div class="deck-canvas deck-canvas--image">
          <div class="deck-image-frame ${isCover ? "deck-image-frame--cover" : ""}">
            <img
              src="${escapeHtml(resolveImageUrl(slide.image))}"
              alt="${escapeHtml(slide.imageAlt || slide.caption || slide.title || "")}"
              style="${slide.imagePosition ? `object-position:${escapeHtml(slide.imagePosition)};` : ""}"
            />
          </div>
          ${
            slide.kicker || slide.title
              ? `<div class="deck-image-head">
                   ${slide.kicker ? `<div class="deck-kicker">${escapeHtml(slide.kicker)}</div>` : ""}
                   ${slide.title ? `<h2 class="deck-image-title">${escapeHtml(slide.title)}</h2>` : ""}
                 </div>`
              : ""
          }
          ${slide.caption ? `<div class="deck-image-caption">${escapeHtml(slide.caption)}</div>` : ""}
          ${credit ? `<div class="deck-image-credit">圖片來源：${escapeHtml(credit)}</div>` : ""}
        </div>
      `;
    } else if (slide.layout === "gallery") {
      const rawImages = Array.isArray(slide.images) ? slide.images : [];
      const items = rawImages.map((entry, idx) =>
        typeof entry === "string"
          ? { image: resolveImageUrl(entry), caption: "", imageAlt: "", imageFit: "", imagePosition: "", imageCredit: "", idx }
          : {
              image: resolveImageUrl((entry && (entry.image || entry.src)) || ""),
              caption: (entry && entry.caption) || "",
              imageAlt: (entry && entry.imageAlt) || "",
              imageFit: (entry && entry.imageFit) || "",
              imagePosition: (entry && entry.imagePosition) || "",
              imageCredit: (entry && (entry.imageCredit || entry.credit)) || "",
              idx,
            }
      );
      const zoomedItem = activeGalleryIdx >= 0 && items[activeGalleryIdx]?.image ? items[activeGalleryIdx] : null;
      const nonEmptyIndices = items.filter((it) => it.image).map((it) => it.idx);

      if (zoomedItem) {
        const posInNonEmpty = nonEmptyIndices.indexOf(zoomedItem.idx);
        const hasMultiple = nonEmptyIndices.length > 1;
        html = `
          <div class="deck-canvas deck-canvas--gallery deck-canvas--gallery-zoom">
            <div class="deck-gallery-zoom-bar">
              <span class="deck-gallery-zoom-meta">${posInNonEmpty + 1} / ${nonEmptyIndices.length}${slide.title ? ` · ${escapeHtml(slide.title)}` : ""}</span>
              <div class="deck-gallery-zoom-actions">
                ${
                  hasMultiple
                    ? `<button class="deck-gallery-zoom-btn" type="button" data-gallery-nav="prev" aria-label="上一張">←</button>
                       <button class="deck-gallery-zoom-btn" type="button" data-gallery-nav="next" aria-label="下一張">→</button>`
                    : ""
                }
                <button class="deck-gallery-zoom-btn" type="button" data-gallery-close="1">返回格狀檢視 (Esc)</button>
              </div>
            </div>
            <div class="deck-image-frame deck-gallery-zoom-stage" data-gallery-close="1" title="點擊返回格狀檢視">
              <img
                src="${escapeHtml(zoomedItem.image)}"
                alt="${escapeHtml(zoomedItem.imageAlt || zoomedItem.caption || slide.title || "")}"
              />
            </div>
            ${zoomedItem.caption ? `<div class="deck-image-caption">${escapeHtml(zoomedItem.caption)}</div>` : ""}
            ${zoomedItem.imageCredit ? `<div class="deck-image-credit">圖片來源：${escapeHtml(zoomedItem.imageCredit)}</div>` : ""}
          </div>
        `;
      } else {
        const cols =
          slide.columns != null && Number(slide.columns) > 0
            ? Number(slide.columns)
            : items.length <= 2
            ? Math.max(items.length, 1)
            : 2;
        const rows = Math.max(1, Math.ceil(items.length / cols));
        const defaultFit = slide.imageFit || "cover";

        html = `
          <div class="deck-canvas deck-canvas--gallery">
            ${
              slide.kicker || slide.title
                ? `<div class="deck-gallery-head">
                     ${slide.kicker ? `<div class="deck-kicker">${escapeHtml(slide.kicker)}</div>` : ""}
                     ${slide.title ? `<h2 class="deck-heading">${escapeHtml(slide.title)}</h2>` : ""}
                   </div>`
                : ""
            }
            <div class="deck-gallery-grid" style="--gallery-cols:${cols};--gallery-rows:${rows};">
              ${items
                .map((item) => {
                  const fit = item.imageFit || defaultFit;
                  const imgStyle = `object-fit:${escapeHtml(fit)};${item.imagePosition ? `object-position:${escapeHtml(item.imagePosition)};` : ""}`;
                  const mediaHtml = item.image
                    ? `<button
                         type="button"
                         class="deck-gallery-media"
                         data-gallery-idx="${item.idx}"
                         aria-label="放大檢視${item.caption ? `：${escapeHtml(item.caption)}` : `第 ${item.idx + 1} 張圖片`}"
                       >
                         <img
                           src="${escapeHtml(item.image)}"
                           alt="${escapeHtml(item.imageAlt || item.caption || slide.title || "")}"
                           style="${imgStyle}"
                         />
                         ${item.imageCredit ? `<span class="deck-media-credit" title="${escapeHtml(item.imageCredit)}">${escapeHtml(item.imageCredit)}</span>` : ""}
                       </button>`
                    : `<div class="deck-gallery-media deck-gallery-media--placeholder"><span>圖片 ${item.idx + 1}</span></div>`;
                  return `
                    <figure class="deck-gallery-item">
                      ${mediaHtml}
                      ${item.caption ? `<figcaption class="deck-gallery-item-caption">${escapeHtml(item.caption)}</figcaption>` : ""}
                    </figure>
                  `;
                })
                .join("")}
            </div>
            ${slide.caption ? `<div class="deck-image-caption">${escapeHtml(slide.caption)}</div>` : ""}
            ${slide.imageCredit || slide.credit ? `<div class="deck-image-credit">圖片來源：${escapeHtml(slide.imageCredit || slide.credit)}</div>` : ""}
          </div>
        `;
      }
    } else if (slide.layout === "timeline") {
      const rawEvents = Array.isArray(slide.events) ? slide.events : [];
      const total = Math.max(rawEvents.length, 1);

      // Spread bubble center X positions (%) so same-side callouts never overlap while staying close to their true date dot
      function spreadPositions(targets, minGap, minPos, maxPos) {
        if (!targets.length) return [];
        const pos = targets.map((x) => Math.min(maxPos, Math.max(minPos, x)));

        for (let iter = 0; iter < 30; iter++) {
          for (let i = 1; i < pos.length; i++) {
            const diff = pos[i] - pos[i - 1];
            if (diff < minGap) {
              const push = (minGap - diff) / 2;
              pos[i - 1] -= push;
              pos[i] += push;
            }
          }
          // Enforce left bound then sweep right
          pos[0] = Math.max(minPos, pos[0]);
          for (let i = 1; i < pos.length; i++) {
            if (pos[i] - pos[i - 1] < minGap) {
              pos[i] = pos[i - 1] + minGap;
            }
          }
          // Enforce right bound then sweep left
          pos[pos.length - 1] = Math.min(maxPos, pos[pos.length - 1]);
          for (let i = pos.length - 2; i >= 0; i--) {
            if (pos[i + 1] - pos[i] < minGap) {
              pos[i] = pos[i + 1] - minGap;
            }
          }
          pos[0] = Math.max(minPos, pos[0]);
        }
        return pos;
      }

      const positioned = rawEvents.map((ev, idx) => {
        const monthVal =
          typeof ev.month === "number" && !Number.isNaN(ev.month)
            ? ev.month
            : 1 + ((idx + 0.5) / total) * 12;
        const dotX = Math.min(99, Math.max(1, ((monthVal - 1) / 12) * 100));
        const side = idx % 2 === 0 ? "top" : "bottom";
        return { ...ev, idx, dotX, side };
      });

      const topItems = positioned.filter((e) => e.side === "top");
      const bottomItems = positioned.filter((e) => e.side === "bottom");
      const maxPerSide = Math.max(topItems.length, bottomItems.length, 1);
      const bubbleW = Math.min(16.8, (100 - (maxPerSide - 1) * 1.4 - 1) / maxPerSide);
      const minGap = bubbleW + 1.4;
      const minPos = bubbleW / 2 + 0.4;
      const maxPos = 100 - minPos;

      const topXs = spreadPositions(topItems.map((e) => e.dotX), minGap, minPos, maxPos);
      topItems.forEach((e, i) => {
        e.boxX = topXs[i];
      });
      const bottomXs = spreadPositions(bottomItems.map((e) => e.dotX), minGap, minPos, maxPos);
      bottomItems.forEach((e, i) => {
        e.boxX = bottomXs[i];
      });

      const months = Array.from({ length: 12 }, (_, i) => `${i + 1}月`);

      const legend = slide.legend || {};
      const legendHtml =
        legend.highlight || legend.regular
          ? `<div class="deck-timeline-legend">
               ${
                 legend.highlight
                   ? `<span class="deck-tl-legend-item">
                        <span class="deck-tl-legend-dot deck-tl-legend-dot--highlight"></span>
                        ${escapeHtml(legend.highlight)}
                      </span>`
                   : ""
               }
               ${
                 legend.regular
                   ? `<span class="deck-tl-legend-item">
                        <span class="deck-tl-legend-dot"></span>
                        ${escapeHtml(legend.regular)}
                      </span>`
                   : ""
               }
             </div>`
          : "";

      const svgPaths = positioned
        .map((ev) => {
          const x1 = (ev.boxX * 10).toFixed(1);
          const x2 = (ev.dotX * 10).toFixed(1);
          const y1 = ev.side === "top" ? 330 : 670;
          const y2 = ev.side === "top" ? 460 : 540;
          const midY = ev.side === "top" ? 395 : 605;
          return `<path
            class="deck-tl-leader ${ev.highlight ? "is-highlight" : ""}"
            d="M ${x1} ${y1} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2}"
            vector-effect="non-scaling-stroke"
          />`;
        })
        .join("");

      const renderBubble = (ev) => `
        <div
          class="deck-tl-bubble-wrap deck-tl-bubble-wrap--${ev.side} ${ev.highlight ? "is-highlight" : ""}"
          style="left: ${ev.boxX.toFixed(2)}%; width: ${bubbleW.toFixed(2)}%;"
        >
          <div class="deck-tl-bubble">
            <span class="deck-tl-date">${ev.highlight ? "✈ " : ""}${escapeHtml(ev.date)}</span>
            <h3 class="deck-tl-title">${escapeHtml(ev.title)}</h3>
            ${ev.detail ? `<p class="deck-tl-detail">${escapeHtml(ev.detail)}</p>` : ""}
          </div>
        </div>
      `;

      const dotsHtml = positioned
        .map(
          (ev) => `
          <span
            class="deck-tl-dot deck-tl-dot--${ev.side} ${ev.highlight ? "is-highlight" : ""}"
            style="left: ${ev.dotX.toFixed(2)}%;"
            aria-hidden="true"
          ></span>
        `
        )
        .join("");

      const mobileListHtml = positioned
        .map(
          (ev) => `
          <div class="deck-tl-m-item ${ev.highlight ? "is-highlight" : ""}">
            <span class="deck-tl-m-dot" aria-hidden="true"></span>
            <div class="deck-tl-bubble">
              <span class="deck-tl-date">${ev.highlight ? "✈ " : ""}${escapeHtml(ev.date)}</span>
              <h3 class="deck-tl-title">${escapeHtml(ev.title)}</h3>
              ${ev.detail ? `<p class="deck-tl-detail">${escapeHtml(ev.detail)}</p>` : ""}
            </div>
          </div>
        `
        )
        .join("");

      html = `
        <div class="deck-canvas deck-canvas--timeline">
          <div class="deck-timeline-header">
            <div>
              ${slide.kicker ? `<div class="deck-kicker">${escapeHtml(slide.kicker)}</div>` : ""}
              ${slide.title ? `<h2 class="deck-heading">${escapeHtml(slide.title)}</h2>` : ""}
            </div>
            ${legendHtml}
          </div>

          <div class="deck-tl-stage">
            <svg class="deck-tl-svg" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">
              ${svgPaths}
            </svg>

            <div class="deck-tl-layer deck-tl-layer--top">
              ${topItems.map(renderBubble).join("")}
            </div>

            <div class="deck-tl-axis" role="list" aria-label="1月至12月時間軸">
              ${months.map((m) => `<span class="deck-tl-month" role="listitem">${m}</span>`).join("")}
            </div>

            ${dotsHtml}

            <div class="deck-tl-layer deck-tl-layer--bottom">
              ${bottomItems.map(renderBubble).join("")}
            </div>
          </div>

          <div class="deck-tl-mobile">${mobileListHtml}</div>
        </div>
      `;
    } else if (slide.layout === "workflow") {
      const rawSteps = Array.isArray(slide.steps) ? slide.steps : [];
      const steps = rawSteps.map((raw, idx) => {
        const s = typeof raw === "string" ? { title: raw } : raw || {};
        const num = s.num != null && s.num !== "" ? String(s.num) : String(idx + 1).padStart(2, "0");
        const iconSvg = WORKFLOW_ICONS[s.icon] || WORKFLOW_ICONS.default;
        return { ...s, num, iconSvg, idx };
      });

      const splitAt =
        slide.rowSplit != null
          ? Number(slide.rowSplit)
          : steps.length > 4
          ? Math.ceil(steps.length / 2)
          : steps.length;

      const row1 = steps.slice(0, splitAt);
      const row2 = steps.slice(splitAt);
      const arrowSvg = `<span class="deck-wf-arrow" aria-hidden="true"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10h12m0 0-4.5-4.5M16 10l-4.5 4.5"/></svg></span>`;
      const downSvg = `<div class="deck-wf-divider" aria-hidden="true"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 4v12m0 0-4.5-4.5M10 16l4.5-4.5"/></svg></div>`;

      const renderWfRow = (row) => `
        <div class="deck-wf-row">
          ${row
            .map(
              (step, pos) => `
              <div class="deck-wf-item">
                <button
                  class="deck-wf-step ${step.idx === activeFocusIdx ? "is-active" : ""}"
                  type="button"
                  data-focus-idx="${step.idx}"
                  aria-pressed="${step.idx === activeFocusIdx ? "true" : "false"}"
                >
                  <span class="deck-wf-num">${escapeHtml(step.num)}</span>
                  <span class="deck-wf-icon-wrap">${step.iconSvg}</span>
                  <div class="deck-wf-title">${escapeHtml(step.title)}</div>
                </button>
                ${pos < row.length - 1 ? arrowSvg : ""}
              </div>
            `
            )
            .join("")}
        </div>
      `;

      html = `
        <div class="deck-canvas deck-canvas--workflow">
          <div class="deck-wf-header">
            ${slide.kicker ? `<div class="deck-kicker">${escapeHtml(slide.kicker)}</div>` : ""}
            ${slide.title ? `<h2 class="deck-heading">${escapeHtml(slide.title)}</h2>` : ""}
          </div>
          <div class="deck-wf-wrap ${activeFocusIdx !== -1 ? "has-focus" : ""}" data-focus-group>
            ${renderWfRow(row1)}
            ${row2.length ? downSvg + renderWfRow(row2) : ""}
          </div>
          <div class="deck-wf-hint">
            <span>點選卡片或按 1–${steps.length} 聚焦單一步驟</span>
            <span>按 A 或 0 顯示全部</span>
          </div>
        </div>
      `;
    }

    stage.innerHTML = html;

    if (focusEnabled) {
      stage.querySelectorAll("[data-focus-idx]").forEach((el) => {
        const toggle = () => {
          const clicked = Number(el.dataset.focusIdx);
          activeFocusIdx = activeFocusIdx === clicked ? -1 : clicked;
          applySlideFocus();
        };
        el.addEventListener("click", toggle);
        el.addEventListener("keydown", (e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            toggle();
          }
        });
      });
    }
    if (slide.layout === "gallery") {
      stage.querySelectorAll("[data-gallery-idx]").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeGalleryIdx = Number(btn.dataset.galleryIdx);
          renderDeckSlide();
        });
      });
      stage.querySelectorAll("[data-gallery-close]").forEach((el) => {
        el.addEventListener("click", () => {
          activeGalleryIdx = -1;
          renderDeckSlide();
        });
      });
      stage.querySelectorAll("[data-gallery-nav]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          stepGalleryZoom(slide, btn.dataset.galleryNav === "next" ? 1 : -1);
        });
      });
    }
    deckCounter.textContent = `${activeSlideIdx + 1} / ${slides.length}`;
    deckPrevBtn.disabled = activeSlideIdx === 0;
    deckNextBtn.disabled = activeSlideIdx === slides.length - 1;
    deckPrevBtn.style.opacity = activeSlideIdx === 0 ? "0.45" : "1";
    deckNextBtn.style.opacity = activeSlideIdx === slides.length - 1 ? "0.45" : "1";

    deckDots.innerHTML = slides
      .map(
        (_, idx) => `
        <button
          class="deck-dot ${idx === activeSlideIdx ? "is-active" : ""}"
          type="button"
          aria-label="第 ${idx + 1} 頁"
          data-slide="${idx}"
        ></button>
      `
      )
      .join("");

    deckDots.querySelectorAll(".deck-dot").forEach((dot) => {
      dot.addEventListener("click", () => {
        activeSlideIdx = Number(dot.dataset.slide);
        activeFocusIdx = -1;
        activeGalleryIdx = -1;
        renderDeckSlide();
      });
    });
  }

  function stepGalleryZoom(slide, delta) {
    const rawImages = Array.isArray(slide?.images) ? slide.images : [];
    const validIndices = rawImages
      .map((entry, idx) => ((typeof entry === "string" ? entry : entry?.image || entry?.src) ? idx : -1))
      .filter((idx) => idx !== -1);
    if (validIndices.length <= 1) return;
    const pos = validIndices.indexOf(activeGalleryIdx);
    if (pos === -1) return;
    activeGalleryIdx = validIndices[(pos + delta + validIndices.length) % validIndices.length];
    renderDeckSlide();
  }

  function resolveAlbumPhotos(item) {
    if (!item) return [];
    if (Array.isArray(item.photos) && item.photos.length) {
      return item.photos.map((p, idx) =>
        typeof p === "string"
          ? { src: resolveImageUrl(p), caption: "", index: idx + 1 }
          : { src: resolveImageUrl(p.src || p.image || ""), caption: p.caption || "", index: idx + 1 }
      ).filter((p) => p.src);
    }
    const count = Number(item.count || 0);
    if (item.folder && count > 0) {
      const folder = resolveImageUrl(String(item.folder).replace(/\/+$/, ""));
      const prefix = item.prefix != null ? String(item.prefix) : "";
      const ext = String(item.ext || "jpg").replace(/^\./, "");
      const pad = item.pad != null ? Number(item.pad) : 2;
      const captions = Array.isArray(item.captions) ? item.captions : [];
      const excludeList = Array.isArray(item.exclude) ? item.exclude : [];
      const excludedNums = new Set(
        excludeList
          .map((v) => Number(v))
          .filter((n) => Number.isFinite(n))
      );
      const excludedNames = new Set(excludeList.map((v) => String(v).trim()));
      const photos = [];
      for (let idx = 0; idx < count; idx++) {
        const num = idx + 1;
        const numStr = String(num).padStart(pad, "0");
        const filename = `${prefix}${numStr}.${ext}`;
        if (excludedNums.has(num) || excludedNames.has(numStr) || excludedNames.has(filename)) {
          continue;
        }
        photos.push({
          src: `${folder}/${filename}`,
          caption: captions[idx] || "",
          index: photos.length + 1,
        });
      }
      return photos;
    }
    return [];
  }

  function renderAlbumView() {
    if (!activeAlbum || !activeAlbum.photos.length) return;
    const photos = activeAlbum.photos;
    const current = photos[activeAlbumIdx];
    const total = photos.length;

    openTabBtn.href = current.src;
    openTabBtn.hidden = false;

    // Preload adjacent photos for instant navigation
    [activeAlbumIdx - 1, activeAlbumIdx + 1].forEach((nIdx) => {
      if (nIdx >= 0 && nIdx < total) {
        const img = new Image();
        img.src = photos[nIdx].src;
      }
    });

    if (activeAlbumGrid) {
      stage.innerHTML = `
        <div class="album-viewer album-viewer--grid">
          <div class="album-topbar">
            <span class="album-pill">共 ${total} 張照片</span>
            <button class="album-toggle-btn" id="album-toggle-grid" type="button">返回單張檢視 (G)</button>
          </div>
          <div class="album-grid">
            ${photos
              .map(
                (p, idx) => `
                <button
                  class="album-grid-tile ${idx === activeAlbumIdx ? "is-active" : ""}"
                  type="button"
                  data-photo="${idx}"
                  aria-label="第 ${idx + 1} 張照片"
                >
                  <img src="${escapeHtml(p.src)}" alt="${escapeHtml(p.caption || `${activeAlbum.label} #${idx + 1}`)}" loading="lazy" />
                  <span class="album-grid-num">${String(idx + 1).padStart(2, "0")}</span>
                </button>
              `
              )
              .join("")}
          </div>
        </div>
      `;

      document.getElementById("album-toggle-grid")?.addEventListener("click", () => {
        activeAlbumGrid = false;
        renderAlbumView();
      });

      stage.querySelectorAll(".album-grid-tile").forEach((tile) => {
        tile.addEventListener("click", () => {
          activeAlbumIdx = Number(tile.dataset.photo);
          activeAlbumGrid = false;
          renderAlbumView();
        });
      });
      return;
    }

    stage.innerHTML = `
      <div class="album-viewer">
        <div class="album-main">
          <div class="album-topbar">
            <span class="album-pill">${activeAlbumIdx + 1} / ${total}</span>
            <button class="album-toggle-btn" id="album-toggle-grid" type="button">總覽網格 (G)</button>
          </div>

          <button
            class="album-arrow album-arrow--prev"
            id="album-prev"
            type="button"
            aria-label="上一張"
            ${activeAlbumIdx === 0 ? "disabled" : ""}
          >‹</button>

          <img
            class="album-photo"
            id="album-photo"
            src="${escapeHtml(current.src)}"
            alt="${escapeHtml(current.caption || `${activeAlbum.label} ${activeAlbumIdx + 1} / ${total}`)}"
          />

          <button
            class="album-arrow album-arrow--next"
            id="album-next"
            type="button"
            aria-label="下一張"
            ${activeAlbumIdx === total - 1 ? "disabled" : ""}
          >›</button>

          ${current.caption ? `<div class="album-caption">${escapeHtml(current.caption)}</div>` : ""}
        </div>

        <div class="album-strip" id="album-strip" role="listbox" aria-label="相簿縮圖">
          ${photos
            .map(
              (p, idx) => `
              <button
                class="album-thumb ${idx === activeAlbumIdx ? "is-active" : ""}"
                type="button"
                data-photo="${idx}"
                aria-label="第 ${idx + 1} 張"
                aria-selected="${idx === activeAlbumIdx ? "true" : "false"}"
              >
                <img src="${escapeHtml(p.src)}" alt="" loading="lazy" />
                <span class="album-thumb-num">${String(idx + 1).padStart(2, "0")}</span>
              </button>
            `
            )
            .join("")}
        </div>
      </div>
    `;

    document.getElementById("album-toggle-grid")?.addEventListener("click", () => {
      activeAlbumGrid = true;
      renderAlbumView();
    });

    document.getElementById("album-prev")?.addEventListener("click", () => {
      if (activeAlbumIdx > 0) {
        activeAlbumIdx--;
        renderAlbumView();
      }
    });

    document.getElementById("album-next")?.addEventListener("click", () => {
      if (activeAlbumIdx < total - 1) {
        activeAlbumIdx++;
        renderAlbumView();
      }
    });

    const strip = document.getElementById("album-strip");
    strip?.querySelectorAll(".album-thumb").forEach((thumb) => {
      thumb.addEventListener("click", () => {
        activeAlbumIdx = Number(thumb.dataset.photo);
        renderAlbumView();
      });
    });

    const activeThumb = strip?.querySelector(".album-thumb.is-active");
    activeThumb?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
  }

  function renderZoomableImage(src, label) {
    stage.innerHTML = `
      <div class="img-viewer" id="img-viewer" title="點擊放大 / 拖曳移動 / 滾輪縮放">
        <img class="img-viewer-img" id="img-viewer-img" src="${escapeHtml(src)}" alt="${escapeHtml(label)}" />
        <div class="img-viewer-toolbar" id="img-viewer-toolbar">
          <button class="img-viewer-btn" id="img-zoom-out" type="button" aria-label="縮小">−</button>
          <span class="img-viewer-level" id="img-zoom-level">100%</span>
          <button class="img-viewer-btn" id="img-zoom-in" type="button" aria-label="放大">+</button>
          <button class="img-viewer-btn" id="img-zoom-reset" type="button">重設</button>
        </div>
      </div>
    `;

    const viewer = document.getElementById("img-viewer");
    const img = document.getElementById("img-viewer-img");
    const toolbar = document.getElementById("img-viewer-toolbar");
    const levelEl = document.getElementById("img-zoom-level");
    const btnOut = document.getElementById("img-zoom-out");
    const btnIn = document.getElementById("img-zoom-in");
    const btnReset = document.getElementById("img-zoom-reset");

    let scale = 1;
    let tx = 0;
    let ty = 0;
    let dragging = false;
    let moved = false;
    let startX = 0;
    let startY = 0;
    let originTx = 0;
    let originTy = 0;

    function applyTransform() {
      if (scale <= 1.01) {
        scale = 1;
        tx = 0;
        ty = 0;
      }
      img.style.transform = `translate(${tx}px, ${ty}px) scale(${scale})`;
      levelEl.textContent = `${Math.round(scale * 100)}%`;
      viewer.classList.toggle("is-zoomed", scale > 1);
    }

    function setZoom(nextScale, clientX, clientY) {
      const clamped = Math.min(4, Math.max(1, nextScale));
      if (clamped === 1) {
        scale = 1;
        tx = 0;
        ty = 0;
        applyTransform();
        return;
      }
      if (clientX !== undefined && clientY !== undefined) {
        const rect = viewer.getBoundingClientRect();
        const cx = clientX - (rect.left + rect.width / 2);
        const cy = clientY - (rect.top + rect.height / 2);
        const ratio = clamped / scale;
        tx = cx - (cx - tx) * ratio;
        ty = cy - (cy - ty) * ratio;
      }
      scale = clamped;
      applyTransform();
    }

    img.addEventListener("error", () => {
      stage.innerHTML = `
        <div class="img-viewer-fallback">
          <div class="deck-kicker">找不到圖片檔案</div>
          <h3 style="margin:0; font-family:var(--font-serif); font-size:24px;">${escapeHtml(label)}</h3>
          <p style="margin:0; color:var(--ink-muted); max-width:48ch;">
            請將圖片儲存到 <code>${escapeHtml(src)}</code> 後重新整理頁面即可顯示（支援點擊放大與拖曳平移）。
          </p>
        </div>
      `;
    });

    toolbar.addEventListener("pointerdown", (e) => e.stopPropagation());
    toolbar.addEventListener("click", (e) => e.stopPropagation());

    btnIn.addEventListener("click", () => setZoom(scale * 1.4));
    btnOut.addEventListener("click", () => setZoom(scale / 1.4));
    btnReset.addEventListener("click", () => setZoom(1));

    viewer.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        const factor = e.deltaY < 0 ? 1.18 : 1 / 1.18;
        setZoom(scale * factor, e.clientX, e.clientY);
      },
      { passive: false }
    );

    viewer.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      dragging = true;
      moved = false;
      startX = e.clientX;
      startY = e.clientY;
      originTx = tx;
      originTy = ty;
      viewer.setPointerCapture(e.pointerId);
      if (scale > 1) viewer.classList.add("is-dragging");
    });

    viewer.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (Math.hypot(dx, dy) > 5) moved = true;
      if (scale > 1) {
        tx = originTx + dx;
        ty = originTy + dy;
        applyTransform();
      }
    });

    viewer.addEventListener("pointerup", (e) => {
      if (!dragging) return;
      dragging = false;
      viewer.classList.remove("is-dragging");
      if (!moved) {
        if (scale === 1) {
          setZoom(2.2, e.clientX, e.clientY);
        } else {
          setZoom(1);
        }
      }
    });
  }

  function openViewer(link, updateHash = true) {
    const mode = link.dataset.mode;
    const itemId = link.dataset.id || "";
    const label = link.querySelector(".point-label")?.textContent?.trim() || "投影片";
    const href = (link.getAttribute("href") || "").trim();

    lastTriggerEl = link;
    activeDeck = null;
    activeSlideIdx = 0;
    activeFocusIdx = -1;
    activeGalleryIdx = -1;
    activeAlbum = null;
    activeAlbumIdx = 0;
    activeAlbumGrid = false;
    deckBar.classList.remove("is-visible");
    openTabBtn.hidden = true;
    openTabBtn.textContent = "在新分頁開啟 ↗";

    const secIdx = link.closest("[data-sec]")?.dataset.sec ?? "";
    if (secIdx !== "") {
      shell.dataset.sec = secIdx;
    } else {
      delete shell.dataset.sec;
    }
    codeEl.textContent = itemId.toUpperCase() || "SLIDE";
    titleEl.textContent = label;

    if (mode === "deck") {
      const deckKey = link.dataset.deck;
      const deck = talkDecks[deckKey];
      if (!deck) {
        showToast(`找不到簡報資料：${deckKey}`);
        return;
      }
      activeDeck = deck;
      deckBar.classList.add("is-visible");
      renderDeckSlide();
    } else if (mode === "album") {
      const cfg = itemConfigMap.get(link.dataset.itemKey);
      const photos = resolveAlbumPhotos(cfg);
      if (!photos.length) {
        showToast(`「${label}」尚未設定相簿照片`);
        return;
      }
      activeAlbum = { label, photos };
      activeAlbumIdx = 0;
      activeAlbumGrid = false;
      renderAlbumView();
    } else if (mode === "html-page" || mode === "map") {
      openTabBtn.href = href;
      openTabBtn.hidden = false;
      stage.innerHTML = `<iframe class="viewer-iframe" src="${escapeHtml(href)}" title="${escapeHtml(label)}" allowfullscreen></iframe>`;
    } else if (mode === "image") {
      if (!href || href === "#") {
        showToast("尚未設定圖片路徑");
        return;
      }
      openTabBtn.href = href;
      openTabBtn.hidden = false;
      renderZoomableImage(href, label);
    } else if (mode === "youtube") {
      const embedUrl = toYouTubeEmbedUrl(href, link.dataset.start, link.dataset.end);
      if (!embedUrl) {
        showToast("無法解析 YouTube 影片網址");
        return;
      }
      openTabBtn.href = href;
      openTabBtn.textContent = "在 YouTube 開啟 ↗";
      openTabBtn.hidden = false;
      stage.innerHTML = `<iframe
        class="viewer-iframe"
        src="${escapeHtml(embedUrl)}"
        title="${escapeHtml(label)}"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        referrerpolicy="strict-origin-when-cross-origin"
        allowfullscreen
      ></iframe>`;
    }

    backdrop.classList.add("is-open");
    backdrop.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");

    if (updateHash && itemId) {
      history.replaceState(null, "", `#open=${encodeURIComponent(itemId)}`);
    }
  }

  function closeViewer() {
    if (!backdrop.classList.contains("is-open")) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
    backdrop.classList.remove("is-open");
    backdrop.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    stage.innerHTML = "";
    activeDeck = null;
    activeGalleryIdx = -1;
    activeAlbum = null;
    activeAlbumGrid = false;
    if (location.hash.startsWith("#open=")) {
      history.replaceState(null, "", location.pathname + location.search);
    }
    if (lastTriggerEl) {
      lastTriggerEl.focus({ preventScroll: true });
    }
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      shell.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  closeBtn.addEventListener("click", closeViewer);
  fullscreenBtn.addEventListener("click", toggleFullscreen);
  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop) closeViewer();
  });

  deckPrevBtn.addEventListener("click", () => {
    if (activeDeck && activeSlideIdx > 0) {
      activeSlideIdx--;
      activeFocusIdx = -1;
      activeGalleryIdx = -1;
      renderDeckSlide();
    }
  });

  deckNextBtn.addEventListener("click", () => {
    if (activeDeck && activeSlideIdx < activeDeck.slides.length - 1) {
      activeSlideIdx++;
      activeFocusIdx = -1;
      activeGalleryIdx = -1;
      renderDeckSlide();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (!backdrop.classList.contains("is-open")) return;
    const tag = document.activeElement?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA") {
      if (e.key === "Escape") closeViewer();
      return;
    }

    if (e.key === "Escape") {
      if (activeDeck && activeGalleryIdx !== -1) {
        activeGalleryIdx = -1;
        renderDeckSlide();
      } else {
        closeViewer();
      }
    } else if (e.key.toLowerCase() === "f") {
      toggleFullscreen();
    } else if (activeAlbum && e.key.toLowerCase() === "g") {
      e.preventDefault();
      activeAlbumGrid = !activeAlbumGrid;
      renderAlbumView();
    } else if (activeAlbum && !activeAlbumGrid && (e.key === "ArrowRight" || e.key === " " || e.key === "PageDown")) {
      e.preventDefault();
      if (activeAlbumIdx < activeAlbum.photos.length - 1) {
        activeAlbumIdx++;
        renderAlbumView();
      }
    } else if (activeAlbum && !activeAlbumGrid && (e.key === "ArrowLeft" || e.key === "PageUp")) {
      e.preventDefault();
      if (activeAlbumIdx > 0) {
        activeAlbumIdx--;
        renderAlbumView();
      }
    } else if (activeDeck) {
      const currentSlide = activeDeck.slides?.[activeSlideIdx];
      const focusCount = getFocusableCount(currentSlide);

      if (focusCount > 0 && (e.key === "0" || e.key.toLowerCase() === "a")) {
        activeFocusIdx = -1;
        applySlideFocus();
      } else if (focusCount > 0 && /^[1-9]$/.test(e.key)) {
        const n = Number(e.key) - 1;
        if (n < focusCount) {
          activeFocusIdx = n;
          applySlideFocus();
        }
      } else if (e.key === "ArrowRight" || e.key === " " || e.key === "PageDown") {
        e.preventDefault();
        if (currentSlide?.layout === "gallery" && activeGalleryIdx !== -1) {
          stepGalleryZoom(currentSlide, 1);
        } else if (focusCount > 0 && activeFocusIdx < focusCount - 1) {
          activeFocusIdx++;
          applySlideFocus();
        } else if (activeSlideIdx < activeDeck.slides.length - 1) {
          activeSlideIdx++;
          activeFocusIdx = -1;
          activeGalleryIdx = -1;
          renderDeckSlide();
        } else if (focusCount > 0 && activeFocusIdx >= focusCount - 1) {
          activeFocusIdx = -1;
          applySlideFocus();
        }
      } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
        e.preventDefault();
        if (currentSlide?.layout === "gallery" && activeGalleryIdx !== -1) {
          stepGalleryZoom(currentSlide, -1);
        } else if (focusCount > 0 && activeFocusIdx >= 0) {
          activeFocusIdx--;
          applySlideFocus();
        } else if (activeSlideIdx > 0) {
          activeSlideIdx--;
          activeFocusIdx = -1;
          activeGalleryIdx = -1;
          renderDeckSlide();
        } else if (focusCount > 0 && activeDeck.slides.length === 1) {
          activeFocusIdx = focusCount - 1;
          applySlideFocus();
        }
      }
    }
  });

  // Allow local HTML slide iframes to close the viewer when Esc is pressed inside them
  window.addEventListener("message", (event) => {
    if (event.data && event.data.type === "close-slide-modal") {
      closeViewer();
    }
  });

  // Convert 0-based index to letter code: 0 -> "a", 25 -> "z", 26 -> "aa"
  function indexToCode(idx) {
    let n = idx;
    let code = "";
    do {
      code = String.fromCharCode(97 + (n % 26)) + code;
      n = Math.floor(n / 26) - 1;
    } while (n >= 0);
    return code;
  }

  function normalizeSections(rawSections) {
    const list = Array.isArray(rawSections) ? rawSections : [];
    let chapterCount = 0;
    return list.map((sec, rawIdx) => {
      const isText = sec.type === "text";
      const hideInNav = sec.hideInNav === true || (isText && sec.hideInNav !== false);
      if (isText) {
        const id = sec.id || `intro-${rawIdx + 1}`;
        return { ...sec, id, num: sec.num != null ? String(sec.num) : "", hideInNav, chapterIdx: -1, items: [] };
      }
      const chapterIdx = chapterCount++;
      const seqNum = chapterIdx + 1;
      const num = sec.num != null && sec.num !== "" ? String(sec.num) : String(seqNum).padStart(2, "0");
      const id = sec.id || `sec-${seqNum}`;
      const rawItems = Array.isArray(sec.items) ? sec.items : [];
      const items = rawItems.map((rawItem, itemIdx) => {
        const item = typeof rawItem === "string" ? { label: rawItem } : rawItem || {};
        const code = item.code != null && item.code !== "" ? String(item.code) : indexToCode(itemIdx);
        const itemId = item.id || `${seqNum}${code}`;
        return { ...item, code, id: itemId };
      });
      return { ...sec, id, num, hideInNav, chapterIdx, items };
    });
  }

  function renderPointButton(item, itemKey) {
    const href = item.href ? resolveImageUrl(item.href) : "#";
    itemConfigMap.set(itemKey, item);

    const attrs = [
      `class="point-btn"`,
      `data-item-key="${escapeHtml(itemKey)}"`,
      `data-id="${escapeHtml(item.id)}"`,
      item.mode ? `data-mode="${escapeHtml(item.mode)}"` : "",
      item.deck ? `data-deck="${escapeHtml(item.deck)}"` : "",
      item.badge ? `data-badge="${escapeHtml(item.badge)}"` : "",
      item.start !== undefined && item.start !== null ? `data-start="${escapeHtml(item.start)}"` : "",
      item.end !== undefined && item.end !== null ? `data-end="${escapeHtml(item.end)}"` : "",
      `href="${escapeHtml(href)}"`,
    ]
      .filter(Boolean)
      .join(" ");

    return `
      <a ${attrs}>
        <span class="point-left">
          <span class="point-code">${escapeHtml(item.code)}</span>
          <span class="point-label">${escapeHtml(item.label)}</span>
        </span>
        <span class="point-right"></span>
      </a>
    `;
  }

  function renderContent(data) {
    itemConfigMap = new Map();
    if (data.pageTitle) {
      document.title = data.pageTitle;
    }

    if (data.hero && heroEl) {
      heroEl.innerHTML = `
        ${data.hero.eyebrow ? `<div class="hero-eyebrow">${escapeHtml(data.hero.eyebrow)}</div>` : ""}
        ${data.hero.title ? `<h1 class="hero-title">${escapeHtml(data.hero.title)}</h1>` : ""}
        ${data.hero.subtitle ? `<p class="hero-subtitle">${escapeHtml(data.hero.subtitle)}</p>` : ""}
      `;
    }

    const sections = normalizeSections(data.sections);

    if (navEl) {
      const navSections = sections.filter((sec) => !sec.hideInNav);
      navEl.innerHTML = navSections
        .map(
          (sec, idx) => `
          <a class="nav-pill ${idx === 0 ? "is-active" : ""}" data-sec="${sec.type === "closing" ? "closing" : sec.chapterIdx % 7}" href="#${escapeHtml(sec.id)}">
            ${sec.num ? `<span class="nav-pill-num">${escapeHtml(sec.num)}</span>` : ""}${escapeHtml(sec.navLabel || sec.title)}
          </a>
        `
        )
        .join("");
    }

    if (mainEl) {
      mainEl.innerHTML = sections
        .map((sec) => {
          const titleId = `${sec.id}-title`;
          if (sec.type === "text") {
            const paragraphs = Array.isArray(sec.body) ? sec.body : sec.body ? [sec.body] : [];
            const hasBanner = Boolean(sec.banner);
            const hasContent = Boolean(sec.title || paragraphs.length);
            return `
              <section class="text-section-card${hasBanner ? " text-section-card--has-banner" : ""}" id="${escapeHtml(sec.id)}"${sec.title ? ` aria-labelledby="${escapeHtml(titleId)}"` : ""}>
                ${
                  hasBanner
                    ? `<img class="text-section-banner" src="${escapeHtml(resolveImageUrl(sec.banner))}" alt="${escapeHtml(sec.bannerAlt || sec.title || "")}" />`
                    : ""
                }
                ${
                  hasContent
                    ? `<div class="text-section-content">
                         ${sec.title ? `<h2 class="text-section-title" id="${escapeHtml(titleId)}">${escapeHtml(sec.title)}</h2>` : ""}
                         ${
                           paragraphs.length
                             ? `<div class="text-section-body">
                                  ${paragraphs.filter(Boolean).map((p) => `<p>${escapeHtml(p)}</p>`).join("")}
                                </div>`
                             : ""
                         }
                       </div>`
                    : ""
                }
              </section>
            `;
          }

          if (sec.type === "closing") {
            return `
              <section class="closing-card" id="${escapeHtml(sec.id)}" aria-labelledby="${escapeHtml(titleId)}">
                <span class="closing-num">${escapeHtml(sec.num)}</span>
                <h2 class="closing-title" id="${escapeHtml(titleId)}">${escapeHtml(sec.title)}</h2>
                ${sec.meta ? `<p class="closing-meta">${escapeHtml(sec.meta)}</p>` : ""}
                <a class="back-top-btn" href="#top">${escapeHtml(sec.backToTopLabel || "↑ 回到頁首")}</a>
              </section>
            `;
          }

          const isSingle = sec.layout === "single" || (!sec.layout && sec.items.length === 1);

          return `
            <section class="section-card" data-sec="${sec.chapterIdx % 7}" id="${escapeHtml(sec.id)}" aria-labelledby="${escapeHtml(titleId)}">
              <div class="section-header">
                <span class="section-num">${escapeHtml(sec.num)}</span>
                <h2 class="section-title" id="${escapeHtml(titleId)}">${escapeHtml(sec.title)}</h2>
              </div>
              <div class="points-grid ${isSingle ? "points-grid--single" : ""}">
                ${sec.items.map((item, idx) => renderPointButton(item, `${sec.id}-${idx}`)).join("")}
              </div>
            </section>
          `;
        })
        .join("");
    }

    if (data.footer && footerEl) {
      footerEl.innerHTML = `
        <span>${escapeHtml(data.footer.left)}</span>
        <span class="footer-mono">${escapeHtml(data.footer.right)}</span>
      `;
    }
  }

  const MODE_META = {
    deck: { badge: "簡報", icon: ICONS.slide },
    album: { badge: "相簿", icon: ICONS.album },
    "html-page": { badge: "互動頁", icon: ICONS.htmlPage },
    map: { badge: "地圖", icon: ICONS.map },
    youtube: { badge: "影片", icon: ICONS.youtube },
    image: { badge: "圖片", icon: ICONS.image },
  };

  function wirePointButtons() {
    const pointLinks = Array.from(document.querySelectorAll(".point-btn"));

    pointLinks.forEach((link) => {
      const mode = link.dataset.mode;
      const href = (link.getAttribute("href") || "").trim();
      const rightSlot = link.querySelector(".point-right");
      const meta = MODE_META[mode];

      if (meta) {
        const label = link.dataset.badge || meta.badge;
        const icon = mode === "image" && label === "地圖" ? ICONS.map : meta.icon;
        link.dataset.kind = "slide";
        rightSlot.innerHTML = icon;
        rightSlot.title = label;
        link.addEventListener("click", (e) => {
          e.preventDefault();
          openViewer(link);
        });
      } else if (href && href !== "#") {
        link.dataset.kind = "external";
        rightSlot.innerHTML = ICONS.external;
        rightSlot.title = "外連";
        if (!link.hasAttribute("target")) {
          link.setAttribute("target", "_blank");
          link.setAttribute("rel", "noopener noreferrer");
        }
      } else {
        link.dataset.kind = "placeholder";
        link.classList.add("is-placeholder");
        rightSlot.innerHTML = ICONS.external;
        link.addEventListener("click", (e) => {
          e.preventDefault();
          const label = link.querySelector(".point-label")?.textContent?.trim() || "此項目";
          showToast(`「${label}」尚未設定連結或投影片`);
        });
      }
    });

    return pointLinks;
  }

  function handleInitialHash(pointLinks) {
    const openMatch = location.hash.match(/^#open=([^&]+)$/);
    if (openMatch) {
      const targetId = decodeURIComponent(openMatch[1]);
      const targetBtn = pointLinks.find((el) => el.dataset.id === targetId && el.dataset.mode);
      if (targetBtn) {
        openViewer(targetBtn, false);
      }
      return;
    }

    if (location.hash && location.hash !== "#top") {
      const targetSection = document.getElementById(location.hash.slice(1));
      if (targetSection) {
        targetSection.scrollIntoView();
      }
    }
  }

  function initScrollSpy() {
    const navPills = Array.from(document.querySelectorAll(".nav-pill"));
    const sections = navPills
      .map((pill) => document.querySelector(pill.getAttribute("href")))
      .filter(Boolean);

    function setActivePill(id) {
      navPills.forEach((pill) => {
        const isMatch = pill.getAttribute("href") === `#${id}`;
        pill.classList.toggle("is-active", isMatch);
        if (isMatch && navEl) {
          const targetLeft = pill.offsetLeft - navEl.clientWidth / 2 + pill.clientWidth / 2;
          navEl.scrollTo({ left: Math.max(0, targetLeft), behavior: "smooth" });
        }
      });
    }

    if ("IntersectionObserver" in window && sections.length) {
      const observer = new IntersectionObserver(
        (entries) => {
          const visible = entries
            .filter((entry) => entry.isIntersecting)
            .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
          if (visible.length > 0) {
            setActivePill(visible[0].target.id);
          }
        },
        { rootMargin: "-90px 0px -65% 0px", threshold: 0.05 }
      );
      sections.forEach((sec) => observer.observe(sec));
    }
  }

  function renderLoadError(error) {
    if (!mainEl) return;
    const isFileProtocol = location.protocol === "file:";
    mainEl.innerHTML = `
      <div class="load-error">
        <h2>無法載入大綱資料（content.yaml）</h2>
        ${
          isFileProtocol
            ? `<p>瀏覽器在直接開啟本機檔案（<code>file://</code>）時會阻擋讀取 <code>content.yaml</code>。</p>
               <p>請在資料夾中啟動本機伺服器，例如執行 <code>python3 -m http.server</code>，再透過 <code>http://localhost:8000</code> 開啟。</p>`
            : `<p>讀取 <code>./content.yaml</code> 時發生錯誤：${escapeHtml(error.message || String(error))}</p>`
        }
      </div>
    `;
  }

  async function loadYaml(url) {
    const res = await fetch(url, { cache: "no-cache" });
    if (!res.ok) {
      throw new Error(`${url}: HTTP ${res.status}`);
    }
    const text = await res.text();
    return window.YAML.parse(text);
  }

  async function init() {
    try {
      const [contentData, decksData] = await Promise.all([
        loadYaml("./content.yaml"),
        loadYaml("./decks.yaml"),
      ]);
      if (!contentData || typeof contentData !== "object") {
        throw new Error("content.yaml 解析結果為空");
      }
      talkDecks = decksData && typeof decksData === "object" ? decksData : {};
      imageBaseUrl = String(contentData.imageBaseUrl || "").trim().replace(/\/+$/, "");
      renderContent(contentData);
      const pointLinks = wirePointButtons();
      handleInitialHash(pointLinks);
      initScrollSpy();
    } catch (err) {
      console.error("Failed to load YAML data:", err);
      renderLoadError(err);
    }
  }

  init();
})();
