import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { checkDesignTokenSync, checkSourceText, runAudit } from "./check-design-tokens.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("catches arbitrary pixel/rem radii and rounded-3xl including responsive and pseudo prefixes", () => {
  const cases = [
    `<div className="rounded-[39px] p-2" />`,
    `<div className="sm:rounded-[26px] before:rounded-[35px]" />`,
    `<div className="rounded-t-[24px] rounded-[1.5rem]" />`,
    `<div className="rounded-3xl bg-muted" />`,
  ];
  for (const sample of cases) {
    const errs = checkSourceText(sample, "sample.tsx");
    assert.ok(errs.length > 0, `Expected failure for: ${sample}`);
  }
});

test("catches max-w-[*ch] and single/multi-line <p> max-w-lg half-clamps", () => {
  const cases = [
    `<p className="mt-2 max-w-[64ch] text-sm">中文</p>`,
    `<div className="max-w-[64ch]">中文</div>`,
    `<p\n  id="desc"\n  className="mt-2 max-w-lg text-sm"\n>中文</p>`,
    `<p\n  onClick={() => foo()}\n  className={cn("mt-2", "max-w-[68ch]")}\n>中文</p>`,
  ];
  for (const sample of cases) {
    const errs = checkSourceText(sample, "sample.tsx");
    assert.ok(errs.length > 0, `Expected failure for:\n${sample}`);
  }
});

test("catches hardcoded hex colors, non-semantic neutrals, half-pixel fonts, and arbitrary shadows in site TSX", () => {
  const cases = [
    `<svg><stop stopColor="#f8f7f3" /></svg>`,
    `<div className="bg-white text-gray-500 border-zinc-200" />`,
    `<p className="text-[13.5px] leading-relaxed">半像素字号</p>`,
    `<div className="shadow-[0_12px_36px_rgba(0,0,0,0.12)]" />`,
    `<img className="drop-shadow-[0_1px_2px_rgba(0,0,0,0.2)]" />`,
  ];
  for (const sample of cases) {
    const errs = checkSourceText(sample, "site.tsx", { scope: "site" });
    assert.ok(errs.length > 0, `Expected failure for: ${sample}`);
  }
});

test("catches non-semantic neutrals and arbitrary radii in registry components while allowing standalone light shadows", () => {
  assert.ok(checkSourceText(`<button className="text-white bg-rose-600" />`, "comp.tsx", { scope: "component" }).length > 0);
  assert.ok(checkSourceText(`<div className="rounded-[5px]" />`, "comp.tsx", { scope: "component" }).length > 0);
  assert.deepEqual(
    checkSourceText(`<div className="rounded-2xl bg-card text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)]" />`, "comp.tsx", { scope: "component" }),
    [],
  );
});

test("allows standard semantic tokens, single-line truncate command spans, anchors, and comments", () => {
  const valid = `
    // rounded-[39px] max-w-[64ch] #ffffff text-[13.5px] shadow-[0_1px_2px_rgba(0,0,0,0.1)]
    /* <p className="max-w-lg">comment</p> */
    export function Ok() {
      return (
        <div className="rounded-frame bg-card p-2 text-foreground shadow-floating">
          <a href="#preview" className="rounded-xl text-sm">Preview</a>
          <span className="max-w-[22ch] truncate sm:max-w-[28ch]">npx skills add cuekit</span>
          <p className="mt-2 text-sm leading-relaxed">自然铺展的中文副标题</p>
        </div>
      );
    }
  `;
  const errs = checkSourceText(valid, "ok.tsx");
  assert.deepEqual(errs, []);
});

test("detects DESIGN.md <-> src/index.css radius drift on first and subsequent keys", () => {
  const doc = "---\nrounded:\n  xs: \"4px\"\n  xl: \"12px\"\n  frame: \"20px\"\n---\n";
  const goodCss = "--radius-xs: 0.25rem;\n--radius-xl: 0.75rem;\n--radius-frame: 1.25rem;";
  const badFirstCss = "--radius-xs: 0.5rem;\n--radius-xl: 0.75rem;\n--radius-frame: 1.25rem;";
  const badLastCss = "--radius-xs: 0.25rem;\n--radius-xl: 0.75rem;\n--radius-frame: 1.5rem;";
  assert.deepEqual(checkDesignTokenSync(doc, goodCss), []);
  assert.equal(checkDesignTokenSync(doc, badFirstCss).length, 1);
  assert.equal(checkDesignTokenSync(doc, badLastCss).length, 1);
});

test("passes on the real CueKit repository", () => {
  assert.deepEqual(runAudit(root), []);
});
