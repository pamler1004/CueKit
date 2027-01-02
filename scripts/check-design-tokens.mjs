#!/usr/bin/env node
/**
 * CueKit Design System v2.0 — Static Token & Layout Drift Guard
 * Zero-dependency build-time check:
 *   1. Verifies DESIGN.md frontmatter `rounded` tokens match `src/index.css`.
 *   2. Bans arbitrary pixel/rem radii (`rounded-[*px]`, `rounded-[*rem]`, `rounded-3xl`) in `src/`.
 *   3. Bans English `ch` clamps (except single-line `truncate` badges/commands) and
 *      single/multi-line `<p>` half-width clamps (`max-w-lg`, `max-w-[*ch]`) in `src/`.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

function toPx(value) {
  const trimmed = value.trim().replace(/^["']|["']$/g, "");
  if (trimmed.endsWith("px")) return Number.parseFloat(trimmed);
  if (trimmed.endsWith("rem")) return Number.parseFloat(trimmed) * 16;
  return Number.NaN;
}

function lineNumberAt(text, index) {
  let line = 1;
  for (let i = 0; i < index; i += 1) {
    if (text.charCodeAt(i) === 10) line += 1;
  }
  return line;
}

/**
 * Strip JS/TS comments while preserving newline offsets for accurate line reporting.
 */
export function stripCommentsPreserveLines(source) {
  let out = "";
  let i = 0;
  let inSingle = false;
  let inDouble = false;
  let inTemplate = false;
  let inLineComment = false;
  let inBlockComment = false;

  while (i < source.length) {
    const ch = source[i];
    const next = source[i + 1];

    if (inLineComment) {
      if (ch === "\n") {
        inLineComment = false;
        out += "\n";
      } else {
        out += " ";
      }
      i += 1;
      continue;
    }

    if (inBlockComment) {
      if (ch === "*" && next === "/") {
        inBlockComment = false;
        out += "  ";
        i += 2;
      } else {
        out += ch === "\n" ? "\n" : " ";
        i += 1;
      }
      continue;
    }

    if (inSingle || inDouble || inTemplate) {
      out += ch;
      if (ch === "\\" && i + 1 < source.length) {
        out += next;
        i += 2;
        continue;
      }
      if (inSingle && ch === "'") inSingle = false;
      else if (inDouble && ch === '"') inDouble = false;
      else if (inTemplate && ch === "`") inTemplate = false;
      i += 1;
      continue;
    }

    if (ch === "/" && next === "/") {
      inLineComment = true;
      out += "  ";
      i += 2;
      continue;
    }
    if (ch === "/" && next === "*") {
      inBlockComment = true;
      out += "  ";
      i += 2;
      continue;
    }

    if (ch === "'") inSingle = true;
    else if (ch === '"') inDouble = true;
    else if (ch === "`") inTemplate = true;

    out += ch;
    i += 1;
  }

  return out;
}

/**
 * Extract full JSX opening tags matching a tag name (supports multi-line tags and nested `{...}` / quotes).
 */
function findOpeningTags(code, tagName) {
  const tags = [];
  const opener = new RegExp(`<${tagName}(?=[\\s>/])`, "g");
  let match;
  while ((match = opener.exec(code)) !== null) {
    let i = match.index + match[0].length;
    let braceDepth = 0;
    let quote = null;
    while (i < code.length) {
      const ch = code[i];
      if (quote) {
        if (ch === "\\" && i + 1 < code.length) {
          i += 2;
          continue;
        }
        if (ch === quote) quote = null;
        i += 1;
        continue;
      }
      if (ch === '"' || ch === "'" || ch === "`") {
        quote = ch;
        i += 1;
        continue;
      }
      if (ch === "{") {
        braceDepth += 1;
        i += 1;
        continue;
      }
      if (ch === "}") {
        braceDepth = Math.max(0, braceDepth - 1);
        i += 1;
        continue;
      }
      if (ch === ">" && braceDepth === 0) {
        tags.push({ start: match.index, text: code.slice(match.index, i + 1) });
        break;
      }
      i += 1;
    }
  }
  return tags;
}

const ARBITRARY_RADIUS_RE =
  /(?:^|[\s"'`({])((?:[a-z0-9[\]-]+:)*rounded(?:-[trblse]{1,2})?-(?:3xl|\[[0-9.]+(?:px|rem)\]))(?=[\s"'`)}!,]|$)/g;

const MAX_W_CH_RE =
  /(?:^|[\s"'`({])((?:[a-z0-9[\]-]+:)*max-w-\[[0-9.]+ch\])(?=[\s"'`)}!,]|$)/g;

const P_HALF_CLAMP_RE =
  /(?:^|[\s"'`({])((?:[a-z0-9[\]-]+:)*max-w-(?:lg|\[[0-9.]+ch\]))(?=[\s"'`)}!,]|$)/g;

export function checkDesignTokenSync(designText, cssText) {
  const errors = [];
  const fmMatch = designText.match(/^---\n([\s\S]*?)\n---/);
  if (!fmMatch) {
    errors.push("DESIGN.md is missing YAML frontmatter.");
    return errors;
  }
  const roundedBlock = fmMatch[1].match(/^rounded:\n((?:  .+\n?)+)/m);
  if (!roundedBlock) {
    errors.push("DESIGN.md frontmatter is missing `rounded:` token block.");
    return errors;
  }
  for (const line of roundedBlock[1].split("\n")) {
    const m = line.match(/^\s+([a-z0-9-]+):\s*["']?([^"'\s]+)["']?/);
    if (!m) continue;
    const [, key, docVal] = m;
    if (key === "full") continue;
    const cssMatch = cssText.match(new RegExp(`--radius-${key}:\\s*([^;]+);`));
    if (!cssMatch) {
      errors.push(`src/index.css is missing --radius-${key} (declared as ${docVal} in DESIGN.md).`);
      continue;
    }
    const docPx = toPx(docVal);
    const cssPx = toPx(cssMatch[1]);
    if (!Number.isFinite(docPx) || !Number.isFinite(cssPx) || Math.abs(docPx - cssPx) > 0.01) {
      errors.push(
        `Radius drift for --radius-${key}: DESIGN.md=${docVal} (${docPx}px) vs src/index.css=${cssMatch[1].trim()} (${cssPx}px).`,
      );
    }
  }
  return errors;
}

export function checkSourceText(source, relPath) {
  const errors = [];
  const clean = stripCommentsPreserveLines(source);

  // Rule 2: Ban arbitrary pixel/rem radii & rounded-3xl anywhere in src/
  ARBITRARY_RADIUS_RE.lastIndex = 0;
  let m;
  while ((m = ARBITRARY_RADIUS_RE.exec(clean)) !== null) {
    const tokenOffset = m.index + m[0].indexOf(m[1]);
    const line = lineNumberAt(clean, tokenOffset);
    errors.push(
      `${relPath}:${line} uses non-standard radius (${m[1]}). Use semantic tokens (rounded-xs..2xl, rounded-frame, rounded-full).`,
    );
  }

  // Rule 3a: Ban single- or multi-line <p> with max-w-lg or max-w-[*ch]
  const reportedPClamps = new Set();
  for (const tag of findOpeningTags(clean, "p")) {
    P_HALF_CLAMP_RE.lastIndex = 0;
    let pm;
    while ((pm = P_HALF_CLAMP_RE.exec(tag.text)) !== null) {
      const absOffset = tag.start + pm.index + pm[0].indexOf(pm[1]);
      const line = lineNumberAt(clean, absOffset);
      reportedPClamps.add(`${line}:${pm[1]}`);
      errors.push(
        `${relPath}:${line} applies English half-width clamp (${pm[1]}) on <p>. Let short card/header copy flow naturally or constrain outer article containers in px/rem.`,
      );
    }
  }

  // Rule 3b: Ban max-w-[*ch] anywhere else unless on a single-line `truncate` element
  const lines = clean.split("\n");
  MAX_W_CH_RE.lastIndex = 0;
  while ((m = MAX_W_CH_RE.exec(clean)) !== null) {
    const tokenOffset = m.index + m[0].indexOf(m[1]);
    const line = lineNumberAt(clean, tokenOffset);
    if (reportedPClamps.has(`${line}:${m[1]}`)) continue;
    const lineText = lines[line - 1] ?? "";
    if (/\btruncate\b/.test(lineText)) continue;
    errors.push(
      `${relPath}:${line} uses English ch width clamp (${m[1]}) without single-line truncate. Use px/rem for CJK layout widths or let container copy flow naturally.`,
    );
  }

  return errors;
}

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "generated") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (/\.(ts|tsx)$/.test(entry.name)) out.push(full);
  }
  return out;
}

export function runAudit(root = process.cwd()) {
  const designText = fs.readFileSync(path.join(root, "DESIGN.md"), "utf8");
  const cssText = fs.readFileSync(path.join(root, "src/index.css"), "utf8");
  const errors = [...checkDesignTokenSync(designText, cssText)];

  for (const file of walk(path.join(root, "src"))) {
    const rel = path.relative(root, file);
    const source = fs.readFileSync(file, "utf8");
    errors.push(...checkSourceText(source, rel));
  }
  return errors;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const errors = runAudit(process.cwd());
  if (errors.length > 0) {
    console.error(`\n[check-design-tokens] FAILED (${errors.length} issue${errors.length > 1 ? "s" : ""}):\n`);
    for (const err of errors) console.error(`  - ${err}`);
    console.error("");
    process.exit(1);
  }
  console.log(
    "[check-design-tokens] OK: DESIGN.md <-> src/index.css tokens aligned, 0 arbitrary radii, 0 CJK half-clamps.",
  );
}
