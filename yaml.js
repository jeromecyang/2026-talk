/**
 * Lightweight, zero-dependency YAML parser for browser use (window.YAML.parse).
 * Supports block mappings & sequences, compact sequence mappings (- key: val),
 * quoted strings, comments (preserving # inside URLs/quotes), block scalars (| and >),
 * basic flow arrays/objects, booleans, numbers, and null.
 */
(function (global) {
  function stripInlineComment(str) {
    let inSingle = false;
    let inDouble = false;
    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      if (inDouble) {
        if (ch === "\\") {
          i++;
        } else if (ch === '"') {
          inDouble = false;
        }
      } else if (inSingle) {
        if (ch === "'") {
          if (str[i + 1] === "'") {
            i++;
          } else {
            inSingle = false;
          }
        }
      } else {
        if (ch === '"') {
          inDouble = true;
        } else if (ch === "'") {
          inSingle = true;
        } else if (ch === "#" && (i === 0 || str[i - 1] === " " || str[i - 1] === "\t")) {
          return str.slice(0, i).trimEnd();
        }
      }
    }
    return str.trimEnd();
  }

  function findMappingColon(str) {
    let inSingle = false;
    let inDouble = false;
    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      if (inDouble) {
        if (ch === "\\") i++;
        else if (ch === '"') inDouble = false;
      } else if (inSingle) {
        if (ch === "'") {
          if (str[i + 1] === "'") i++;
          else inSingle = false;
        }
      } else {
        if (ch === '"') {
          inDouble = true;
        } else if (ch === "'") {
          inSingle = true;
        } else if (ch === ":") {
          const next = str[i + 1];
          if (next === undefined || next === " " || next === "\t") {
            return i;
          }
        }
      }
    }
    return -1;
  }

  function unquoteDouble(str) {
    return str.replace(/\\(u[0-9a-fA-F]{4}|["\\/bfnrt])/g, (_, esc) => {
      switch (esc) {
        case '"': return '"';
        case "\\": return "\\";
        case "/": return "/";
        case "b": return "\b";
        case "f": return "\f";
        case "n": return "\n";
        case "r": return "\r";
        case "t": return "\t";
        default:
          return esc.startsWith("u") ? String.fromCharCode(parseInt(esc.slice(1), 16)) : esc;
      }
    });
  }

  function splitFlowItems(inner) {
    const items = [];
    let current = "";
    let depth = 0;
    let inSingle = false;
    let inDouble = false;

    for (let i = 0; i < inner.length; i++) {
      const ch = inner[i];
      if (inDouble) {
        current += ch;
        if (ch === "\\" && i + 1 < inner.length) {
          current += inner[++i];
        } else if (ch === '"') {
          inDouble = false;
        }
      } else if (inSingle) {
        current += ch;
        if (ch === "'") {
          if (inner[i + 1] === "'") {
            current += inner[++i];
          } else {
            inSingle = false;
          }
        }
      } else {
        if (ch === '"') {
          inDouble = true;
          current += ch;
        } else if (ch === "'") {
          inSingle = true;
          current += ch;
        } else if (ch === "[" || ch === "{") {
          depth++;
          current += ch;
        } else if (ch === "]" || ch === "}") {
          depth--;
          current += ch;
        } else if (ch === "," && depth === 0) {
          items.push(current.trim());
          current = "";
        } else {
          current += ch;
        }
      }
    }
    if (current.trim() !== "") {
      items.push(current.trim());
    }
    return items;
  }

  function parseScalar(raw) {
    const s = raw.trim();
    if (s === "" || s === "~" || s === "null" || s === "Null" || s === "NULL") {
      return null;
    }
    if (s === "true" || s === "True" || s === "TRUE") return true;
    if (s === "false" || s === "False" || s === "FALSE") return false;

    if (s.length >= 2 && s[0] === '"' && s[s.length - 1] === '"') {
      return unquoteDouble(s.slice(1, -1));
    }
    if (s.length >= 2 && s[0] === "'" && s[s.length - 1] === "'") {
      return s.slice(1, -1).replace(/''/g, "'");
    }

    if (s.startsWith("[") && s.endsWith("]")) {
      const inner = s.slice(1, -1).trim();
      if (!inner) return [];
      return splitFlowItems(inner).map(parseScalar);
    }

    if (s.startsWith("{") && s.endsWith("}")) {
      const inner = s.slice(1, -1).trim();
      if (!inner) return {};
      const obj = {};
      splitFlowItems(inner).forEach((pair) => {
        const colonIdx = findMappingColon(pair);
        if (colonIdx !== -1) {
          const k = parseKey(pair.slice(0, colonIdx));
          const v = parseScalar(pair.slice(colonIdx + 1));
          obj[k] = v;
        }
      });
      return obj;
    }

    if (/^-?(?:0|[1-9]\d*)(?:\.\d+)?$/.test(s)) {
      return Number(s);
    }

    return s;
  }

  function parseKey(raw) {
    const s = raw.trim();
    if (s.length >= 2 && s[0] === '"' && s[s.length - 1] === '"') {
      return unquoteDouble(s.slice(1, -1));
    }
    if (s.length >= 2 && s[0] === "'" && s[s.length - 1] === "'") {
      return s.slice(1, -1).replace(/''/g, "'");
    }
    return s;
  }

  function isSequenceLine(text) {
    return text === "-" || text.startsWith("- ") || text.startsWith("-\t");
  }

  function parse(source) {
    const rawLines = String(source || "").replace(/\r\n?/g, "\n").split("\n");
    const lines = [];

    for (let i = 0; i < rawLines.length; i++) {
      const rawLine = rawLines[i];
      const match = rawLine.match(/^( *)(.*)$/);
      const indent = match[1].length;
      const content = match[2];
      const stripped = stripInlineComment(content);
      lines.push({
        lineNo: i + 1,
        indent,
        raw: rawLine,
        text: stripped,
        isBlank: stripped.trim() === "",
      });
    }

    let pos = 0;

    function skipBlanks() {
      while (pos < lines.length && lines[pos].isBlank) {
        pos++;
      }
    }

    function parseBlockScalar(parentIndent, indicator) {
      const folded = indicator.startsWith(">");
      const chomp = indicator.endsWith("-") ? "strip" : indicator.endsWith("+") ? "keep" : "clip";
      const collected = [];
      let blockIndent = null;

      while (pos < lines.length) {
        const line = lines[pos];
        if (line.raw.trim() === "") {
          collected.push("");
          pos++;
          continue;
        }
        if (line.indent <= parentIndent) break;
        if (blockIndent === null) blockIndent = line.indent;
        collected.push(line.raw.slice(Math.min(blockIndent, line.indent)));
        pos++;
      }

      let trailingBlanks = 0;
      while (collected.length > 0 && collected[collected.length - 1] === "") {
        collected.pop();
        trailingBlanks++;
      }

      let result = folded
        ? collected
            .join("\n")
            .replace(/([^\n])\n([^\n])/g, "$1 $2")
        : collected.join("\n");

      if (chomp === "keep") {
        result += "\n".repeat(trailingBlanks + (collected.length ? 1 : 0));
      } else if (chomp === "clip" && collected.length > 0) {
        result += "\n";
      }
      return result;
    }

    function parseNode(minIndent) {
      skipBlanks();
      if (pos >= lines.length || lines[pos].indent < minIndent) {
        return null;
      }

      const line = lines[pos];
      if (isSequenceLine(line.text)) {
        return parseSequence(line.indent);
      }
      if (findMappingColon(line.text) !== -1) {
        return parseMapping(line.indent);
      }

      pos++;
      return parseScalar(line.text);
    }

    function parseSequence(seqIndent) {
      const arr = [];
      while (true) {
        skipBlanks();
        if (pos >= lines.length) break;
        const line = lines[pos];
        if (line.indent < seqIndent) break;
        if (line.indent > seqIndent || !isSequenceLine(line.text)) break;

        const afterDash = line.text.slice(1);
        const leadingSpaces = afterDash.match(/^ */)[0].length;
        const rest = afterDash.trim();
        const itemIndent = seqIndent + 1 + leadingSpaces;
        pos++;

        if (rest === "") {
          arr.push(parseNode(seqIndent + 1));
          continue;
        }

        if (/^[|>][+-]?$/.test(rest)) {
          arr.push(parseBlockScalar(seqIndent, rest));
          continue;
        }

        const colonIdx = findMappingColon(rest);
        if (colonIdx !== -1) {
          const obj = {};
          const key = parseKey(rest.slice(0, colonIdx));
          const valRaw = rest.slice(colonIdx + 1).trim();
          obj[key] = parseMappingValue(itemIndent, valRaw);
          parseMappingInto(obj, itemIndent);
          arr.push(obj);
        } else {
          arr.push(parseScalar(rest));
        }
      }
      return arr;
    }

    function parseMappingValue(keyIndent, valRaw) {
      if (/^[|>][+-]?$/.test(valRaw)) {
        return parseBlockScalar(keyIndent, valRaw);
      }
      if (valRaw !== "") {
        return parseScalar(valRaw);
      }

      skipBlanks();
      if (pos >= lines.length) return null;
      const next = lines[pos];
      if (next.indent > keyIndent) {
        return parseNode(next.indent);
      }
      if (next.indent === keyIndent && isSequenceLine(next.text)) {
        return parseSequence(next.indent);
      }
      return null;
    }

    function parseMappingInto(obj, mapIndent) {
      while (true) {
        skipBlanks();
        if (pos >= lines.length) break;
        const line = lines[pos];
        if (line.indent !== mapIndent) break;
        if (isSequenceLine(line.text)) break;

        const colonIdx = findMappingColon(line.text);
        if (colonIdx === -1) {
          throw new Error(`YAML syntax error on line ${line.lineNo}: expected "key: value"`);
        }

        const key = parseKey(line.text.slice(0, colonIdx));
        const valRaw = line.text.slice(colonIdx + 1).trim();
        pos++;
        obj[key] = parseMappingValue(mapIndent, valRaw);
      }
      return obj;
    }

    function parseMapping(mapIndent) {
      return parseMappingInto({}, mapIndent);
    }

    skipBlanks();
    if (pos < lines.length && lines[pos].text === "---") {
      pos++;
    }
    return parseNode(0);
  }

  global.YAML = { parse };
})(typeof window !== "undefined" ? window : globalThis);
