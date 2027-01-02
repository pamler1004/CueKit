#!/usr/bin/env node
/**
 * CueKit Design System v2.0 — Static Token & Layout Drift Guard
 * Zero-dependency build-time check:
 *   1. Verifies DESIGN.md frontmatter `rounded` tokens match `src/index.css`.
 *   2. Bans arbitrary pixel/rem radii (`rounded-[*px]`, `rounded-3xl`) in `src/`.
 *   3. Bans English `ch` / `max-w-lg` half-width clamps on `<p>` elements in `src/`.
 */
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const designPath = path.join(root, "DESIGN.md");
const cssPath = path.join(root, "src/index.css");
const srcDir = path.join(root, "src");

const errors = [];

function toPx(value) {
  const trimmed = value.trim().replace(/^["']|["']$/g, "");
  if (trimmed.endsWith("px")) return Number.parseFloat(trimmed);
  if (trimmed.endsWith("rem")) return Number.parseFloat(trimmed) * 16;
  return Number.NaN;
}

// 1. Verify DESIGN.md frontmatter rounded tokens match src/index.css
const designText = fs.readFileSync(designPath, "utf8");
const fmMatch = designText.match(/^---\n([\s\S]*?)\n---/);
if (!fmMatch) {
  errors.push("DESIGN.md is missing YAML frontmatter.");
} else {
  const roundedBlock = fmMatch[1].match(/^rounded:\n((?:  .+\n?)+)/m);
  const cssText = fs.readFileSync(cssPath, "utf8");
  if (!roundedBlock) {
    errors.push("DESIGN.md frontmatter is missing `rounded:` token block.");
  } else {
    for (const line of roundedBlock[1].trim().split("\n")) {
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
        errors.push(`Radius drift for --radius-${key}: DESIGN.md=${docVal} (${docPx}px) vs src/index.css=${cssMatch[1].trim()} (${cssPx}px).`);
      }
    }
  }
}

// 2 & 3. Scan src/**/*.{ts,tsx} for arbitrary radii and CJK paragraph half-clamps
function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "generated") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (/\.(ts|tsx)$/.test(entry.name)) out.push(full);
  }
  return out;
}

const ARBITRARY_RADIUS_RE = /\b(?:[a-z0-9-]+:)*rounded-(?:3xl|\[[0-9.]+(?:px|rem)\])\b/g;
const PARAGRAPH_CLAMP_RE = /<p\b[^>]*\b(?:max-w-\[\d+ch\]|max-w-lg)\b/;

for (const file of walk(srcDir)) {
  const rel = path.relative(root, file);
  const lines = fs.readFileSync(file, "utf8").split("\n");
  lines.forEach((line, idx) => {
    const trimmed = line.trim();
    if (trimmed.startsWith("//") || trimmed.startsWith("*")) return;

    const badRadii = line.match(ARBITRARY_RADIUS_RE);
    if (badRadii) {
      errors.push(`${rel}:${idx + 1} uses non-standard radius (${badRadii.join(", ")}). Use semantic tokens (rounded-xs..2xl, rounded-frame, rounded-full).`);
    }

    if (PARAGRAPH_CLAMP_RE.test(line)) {
      errors.push(`${rel}:${idx + 1} applies English half-width clamp (max-w-lg / max-w-[*ch]) on <p>. Let short card/header copy flow naturally or constrain outer article containers in px/rem.`);
    }
  });
}

if (errors.length > 0) {
  console.error(`\n[check-design-tokens] FAILED (${errors.length} issue${errors.length > 1 ? "s" : ""}):\n`);
  for (const err of errors) console.error(`  - ${err}`);
  console.error("");
  process.exit(1);
}

console.log("[check-design-tokens] OK: DESIGN.md <-> src/index.css tokens aligned, 0 arbitrary radii, 0 CJK <p> half-clamps.");
