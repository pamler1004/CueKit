import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { run } from "../integrations/skills/cuekit/scripts/cuekit.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PUBLIC_DIR = path.join(ROOT, "public");

test("recommend matches Chinese and English AI intent queries", async () => {
  const result = await run(["recommend", "AI 思考状态反馈", "--local", PUBLIC_DIR]);
  assert.equal(result.schemaVersion, 1);
  assert.ok(result.count >= 1);
  assert.equal(result.items[0].slug, "thinking-pill");
});

test("recommend respects --exclude-tag", async () => {
  const result = await run(["recommend", "思考", "--exclude-tag", "shimmer", "--local", PUBLIC_DIR]);
  assert.ok(result.items.every((item) => !item.discovery.visualTags.includes("shimmer")));
});

test("pull writes verified files, reuses identical files, and blocks conflicts", async () => {
  const tmp = await fs.mkdtemp(path.join(os.tmpdir(), "cuekit-skill-test-"));
  try {
    const outDir = path.join(tmp, "cuekit-out");
    const first = await run(["pull", "thinking-pill", "--out", outDir, "--local", PUBLIC_DIR]);
    assert.equal(first.slug, "thinking-pill");
    assert.equal(first.written[0].status, "written");

    const second = await run(["pull", "thinking-pill", "--out", outDir, "--local", PUBLIC_DIR]);
    assert.equal(second.written[0].status, "reused");

    await fs.writeFile(first.written[0].target, "// modified by user\n", "utf8");
    await assert.rejects(
      () => run(["pull", "thinking-pill", "--out", outDir, "--local", PUBLIC_DIR]),
      (err) => err.code === "FILE_CONFLICT" && err.status === 2,
    );
  } finally {
    await fs.rm(tmp, { recursive: true, force: true });
  }
});
