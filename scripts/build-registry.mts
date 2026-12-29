import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createHash } from "node:crypto";
import { codeToHtml, type ThemeRegistration } from "shiki";
import type { ComponentMeta } from "../registry/schema.ts";

function monochromeTheme(
  name: string,
  colors: { base: string; strong: string; muted: string; faint: string; bg: string },
): ThemeRegistration {
  const { base, strong, muted, faint, bg } = colors;
  return {
    name,
    type: name.endsWith("dark") ? "dark" : "light",
    colors: { "editor.background": bg, "editor.foreground": base },
    settings: [
      { settings: { foreground: base } },
      { scope: ["comment", "punctuation.definition.comment"], settings: { foreground: faint } },
      {
        scope: ["string", "string.template", "punctuation.definition.string", "constant.numeric", "constant.language", "constant.character"],
        settings: { foreground: muted },
      },
      {
        scope: ["keyword", "storage.type", "storage.modifier", "keyword.control", "keyword.operator.new", "keyword.operator.expression"],
        settings: { foreground: strong },
      },
      {
        scope: ["entity.name.function", "entity.name.type", "entity.name.class", "entity.name.tag", "support.function", "support.class", "support.type"],
        settings: { foreground: strong },
      },
      { scope: ["punctuation", "meta.brace", "keyword.operator", "punctuation.definition.tag"], settings: { foreground: muted } },
      { scope: ["variable", "variable.parameter", "entity.other.attribute-name", "support.variable"], settings: { foreground: base } },
    ],
  };
}

const monoLight = monochromeTheme("cuekit-mono-light", {
  base: "#404040",
  strong: "#0a0a0a",
  muted: "#737373",
  faint: "#a3a3a3",
  bg: "transparent",
});

const monoDark = monochromeTheme("cuekit-mono-dark", {
  base: "#b3b3b3",
  strong: "#fafafa",
  muted: "#8a8a8a",
  faint: "#595959",
  bg: "transparent",
});

async function highlightTsx(source: string): Promise<string> {
  return codeToHtml(source, {
    lang: "tsx",
    themes: { light: monoLight, dark: monoDark },
    defaultColor: false,
  });
}

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const COMPONENTS_DIR = path.join(ROOT, "registry", "components");
const GENERATED_DIR = path.join(ROOT, "src", "generated");
const PUBLIC_R_DIR = path.join(ROOT, "public", "r");
const PUBLIC_AI_DIR = path.join(ROOT, "public", "ai");
const SKILL_SRC_DIR = path.join(ROOT, "integrations", "skills", "cuekit");

const SITE_URL = (process.env.VITE_SITE_URL ?? "https://cuekit.dev").replace(/\/+$/, "");

function sha256(content: string): string {
  return createHash("sha256").update(content, "utf8").digest("hex");
}

function sortedCounts(values: string[]): Record<string, number> {
  const counts = new Map<string, number>();
  for (const value of values) {
    counts.set(value, (counts.get(value) ?? 0) + 1);
  }
  return Object.fromEntries([...counts.entries()].sort(([a], [b]) => a.localeCompare(b)));
}

async function ensureCleanDir(dir: string) {
  await fs.rm(dir, { recursive: true, force: true });
  await fs.mkdir(dir, { recursive: true });
}

async function discoverComponentSlugs(): Promise<string[]> {
  try {
    const entries = await fs.readdir(COMPONENTS_DIR, { withFileTypes: true });
    return entries
      .filter((entry) => entry.isDirectory() && !entry.name.startsWith("_"))
      .map((entry) => entry.name)
      .sort((a, b) => a.localeCompare(b));
  } catch {
    return [];
  }
}

async function main() {
  const slugs = await discoverComponentSlugs();

  await ensureCleanDir(GENERATED_DIR);
  await ensureCleanDir(PUBLIC_R_DIR);
  await ensureCleanDir(PUBLIC_AI_DIR);
  await fs.mkdir(path.join(PUBLIC_AI_DIR, "components"), { recursive: true });
  await fs.mkdir(path.join(PUBLIC_AI_DIR, "packages"), { recursive: true });
  await fs.mkdir(path.join(PUBLIC_AI_DIR, "code"), { recursive: true });

  const registryItems: Array<{
    meta: ComponentMeta;
    files: Array<{ fileName: string; content: string; sha256: string; highlightedHtml: string }>;
    usageHighlightedHtml: string;
    demoSource: string;
  }> = [];

  for (const slug of slugs) {
    const dir = path.join(COMPONENTS_DIR, slug);
    const metaPath = path.join(dir, "meta.ts");
    const mod = await import(`${pathToFileURL(metaPath).href}?t=${Date.now()}`);
    const meta: ComponentMeta = mod.meta ?? mod.default;
    if (!meta || meta.slug !== slug) {
      throw new Error(`Invalid meta.ts in registry/components/${slug}: meta.slug must match folder name.`);
    }

    const fileNames = meta.files?.length ? meta.files : ["index.tsx"];
    const files: Array<{ fileName: string; content: string; sha256: string; highlightedHtml: string }> = [];
    for (const fileName of fileNames) {
      const content = await fs.readFile(path.join(dir, fileName), "utf8");
      files.push({
        fileName: fileName === "index.tsx" ? `${slug}.tsx` : fileName,
        content,
        sha256: sha256(content),
        highlightedHtml: await highlightTsx(content),
      });
    }
    const usageHighlightedHtml = await highlightTsx(meta.usage);
    const demoSource = await fs.readFile(path.join(dir, "demo.tsx"), "utf8");

    // Emit per-component highlighted code JSON for lazy loading on detail pages
    await fs.writeFile(
      path.join(PUBLIC_AI_DIR, "code", `${meta.slug}.json`),
      JSON.stringify({
        slug: meta.slug,
        files,
        usageHighlightedHtml,
        docs: {
          usage: meta.usage,
          recreationPrompt: meta.recreationPrompt,
          props: meta.props,
          caveat: meta.discovery.caveat,
        },
      }),
    );

    registryItems.push({ meta, files, usageHighlightedHtml, demoSource });
  }

  // 1. Build shadcn-compatible Registry (/public/r/registry.json & /public/r/<slug>.json)
  const shadcnIndexItems: Array<Record<string, unknown>> = [];
  for (const { meta, files } of registryItems) {
    const item = {
      $schema: "https://ui.shadcn.com/schema/registry-item.json",
      name: meta.slug,
      type: "registry:ui",
      title: `${meta.name.en} / ${meta.name.zh}`,
      description: meta.description.en,
      author: "CueKit (MIT)",
      dependencies: meta.dependencies,
      registryDependencies: meta.registryDependencies ?? [],
      files: files.map((file) => ({
        path: `registry/components/${meta.slug}/${file.fileName}`,
        type: "registry:ui",
        target: `components/cuekit/${file.fileName}`,
        content: file.content,
      })),
    };
    await fs.writeFile(path.join(PUBLIC_R_DIR, `${meta.slug}.json`), JSON.stringify(item, null, 2));
    shadcnIndexItems.push({
      name: item.name,
      type: item.type,
      title: item.title,
      description: item.description,
      dependencies: item.dependencies,
      files: item.files.map(({ path: p, type: t, target }) => ({ path: p, type: t, target })),
    });
  }

  await fs.writeFile(
    path.join(PUBLIC_R_DIR, "registry.json"),
    JSON.stringify(
      {
        $schema: "https://ui.shadcn.com/schema/registry.json",
        name: "cuekit",
        homepage: SITE_URL,
        items: shadcnIndexItems,
      },
      null,
      2,
    ),
  );

  // 2. Build LeiBox-style layered AI discovery catalog (/public/ai/*)
  const catalogItems: Array<Record<string, unknown>> = [];
  const searchItems: Array<Record<string, unknown>> = [];

  for (const { meta, files } of registryItems) {
    const docsPath = `/components/${meta.slug}`;
    const detailPath = `/ai/components/${meta.slug}.json`;
    const markdownPath = `/ai/components/${meta.slug}.md`;
    const registryPath = `/r/${meta.slug}.json`;
    const packageUrl = `/ai/packages/${meta.slug}/react.json`;

    const pkgDir = path.join(PUBLIC_AI_DIR, "packages", meta.slug);
    await fs.mkdir(pkgDir, { recursive: true });
    const packagePayload = {
      schemaVersion: 1,
      slug: meta.slug,
      framework: "react",
      component: meta.componentName,
      dependencies: meta.dependencies,
      install: {
        npm: meta.dependencies.length ? `npm install ${meta.dependencies.join(" ")}` : null,
        shadcn: `npx shadcn@latest add ${SITE_URL}${registryPath}`,
      },
      usage: meta.usage,
      source: {
        kind: "project-source",
        provider: "CueKit",
        license: "MIT",
      },
      files: files.map((file) => ({
        path: file.fileName,
        content: file.content,
        sha256: file.sha256,
      })),
    };
    await fs.writeFile(path.join(pkgDir, "react.json"), JSON.stringify(packagePayload));

    const catalogEntry = {
      slug: meta.slug,
      componentName: meta.componentName,
      category: meta.category,
      name: meta.name,
      description: meta.description,
      docsPath,
      detailPath,
      markdownPath,
      registryPath,
      frameworks: ["react"],
      dependencies: meta.dependencies,
      source: {
        kind: "project-source",
        provider: "CueKit",
        license: "MIT",
      },
      distribution: {
        canRedistributeSource: true,
        installFromThisSite: true,
        installProvider: "cuekit",
      },
      discovery: meta.discovery,
    };

    const detailPayload = {
      ...catalogEntry,
      usage: meta.usage,
      recreationPrompt: meta.recreationPrompt,
      props: meta.props,
      packages: {
        react: {
          url: packageUrl,
          component: meta.componentName,
          dependencies: meta.dependencies,
          usage: meta.usage,
          files: files.map((f) => f.fileName),
        },
      },
    };

    await fs.writeFile(
      path.join(PUBLIC_AI_DIR, "components", `${meta.slug}.json`),
      JSON.stringify(detailPayload, null, 2),
    );

    const md = [
      `# ${meta.name.en} / ${meta.name.zh}`,
      "",
      meta.description.zh,
      "",
      meta.description.en,
      "",
      `- Docs: ${SITE_URL}${docsPath}`,
      `- Detail JSON: ${SITE_URL}${detailPath}`,
      `- shadcn Registry: ${SITE_URL}${registryPath}`,
      `- React Package: ${SITE_URL}${packageUrl}`,
      `- License: MIT`,
      "",
      "## Dependencies",
      meta.dependencies.length ? `\`npm install ${meta.dependencies.join(" ")}\`` : "No extra dependencies.",
      "",
      "## Usage",
      "```tsx",
      meta.usage,
      "```",
      "",
      "## Caveat",
      meta.discovery.caveat,
      "",
    ].join("\n");
    await fs.writeFile(path.join(PUBLIC_AI_DIR, "components", `${meta.slug}.md`), md);

    catalogItems.push(catalogEntry);
    searchItems.push({
      slug: meta.slug,
      name: meta.name,
      summary: meta.description.zh,
      frameworks: ["react"],
      docsPath,
      detailPath,
      registryPath,
      sourceProvider: "cuekit",
      discovery: meta.discovery,
    });
  }

  const indexCore = {
    $schema: "/ai/search-index.schema.json",
    schemaVersion: 1,
    total: searchItems.length,
    links: {
      catalog: "/ai/catalog.json",
      guide: "/ai/README.md",
      skill: "/ai/SKILL.md",
      registry: "/r/registry.json",
    },
    facets: {
      categories: sortedCounts(registryItems.map((i) => i.meta.discovery.category)),
      frameworks: { react: searchItems.length },
      visualTags: sortedCounts(registryItems.flatMap((i) => i.meta.discovery.visualTags)),
    },
    items: searchItems,
  };
  const revision = sha256(JSON.stringify(indexCore));
  const searchIndex = { ...indexCore, revision };

  await fs.writeFile(path.join(PUBLIC_AI_DIR, "search-index.json"), JSON.stringify(searchIndex));
  await fs.copyFile(
    path.join(ROOT, "scripts", "ai-search-index.schema.json"),
    path.join(PUBLIC_AI_DIR, "search-index.schema.json"),
  );
  await fs.writeFile(
    path.join(PUBLIC_AI_DIR, "catalog.json"),
    JSON.stringify({ schemaVersion: 1, revision, total: catalogItems.length, items: catalogItems }, null, 2),
  );

  // 3. Copy AI Skill & publish .well-known discovery endpoints (rewriting DEFAULT_ORIGIN to live SITE_URL)
  const skillFiles = ["SKILL.md", "scripts/cuekit.mjs", "agents/openai.yaml"];
  const readSkillFile = async (rel: string) => {
    const content = await fs.readFile(path.join(SKILL_SRC_DIR, rel), "utf8");
    if (rel === "scripts/cuekit.mjs") {
      return content.replace(
        /const DEFAULT_ORIGIN = "[^"]+";/,
        `const DEFAULT_ORIGIN = ${JSON.stringify(SITE_URL)};`,
      );
    }
    return content;
  };
  for (const rel of skillFiles) {
    const dst = path.join(PUBLIC_AI_DIR, rel);
    await fs.mkdir(path.dirname(dst), { recursive: true });
    await fs.writeFile(dst, await readSkillFile(rel), "utf8");
  }

  const skillMarkdown = await readSkillFile("SKILL.md");
  const descMatch = skillMarkdown.match(/^description:\s*(.+)$/m);
  const skillDescription = descMatch ? descMatch[1].trim() : "CueKit AI component library discovery and pull tool.";

  for (const wellKnown of ["skills", "agent-skills"]) {
    const base = path.join(ROOT, "public", ".well-known", wellKnown);
    await ensureCleanDir(base);
    for (const rel of skillFiles) {
      const dst = path.join(base, "cuekit", rel);
      await fs.mkdir(path.dirname(dst), { recursive: true });
      await fs.writeFile(dst, await readSkillFile(rel), "utf8");
    }
    await fs.writeFile(
      path.join(base, "index.json"),
      JSON.stringify(
        {
          skills: [
            {
              name: "cuekit",
              description: skillDescription,
              files: skillFiles,
            },
          ],
        },
        null,
        2,
      ),
    );
  }

  // 4. Write /ai/README.md and /llms.txt
  const aiReadme = [
    "# CueKit Agent 组件检索入口",
    "",
    `当前可检索 ${searchItems.length} 个组件（全部提供 MIT React + Tailwind CSS v4 源码包）。内容 revision：\`${revision}\`。`,
    "",
    "## 分层读取（最小化上下文占用）",
    "",
    "1. `GET /ai/search-index.json` — 轻量任务索引（不含源码），按 `useCases`、`searchTerms`、`visualTags`、`caveat` 筛选 1–3 个候选。",
    "2. `GET /ai/components/{slug}.json` — 读取选中组件详情、依赖、Props 与使用方式。",
    "3. `GET /ai/packages/{slug}/react.json` 或 `GET /r/{slug}.json` — 拉取完整源码文件并校验 SHA-256。",
    "",
    "## Skill CLI 用法",
    "",
    "```sh",
    'node "<skill-dir>/scripts/cuekit.mjs" recommend "AI 思考状态反馈" --limit 3',
    'node "<skill-dir>/scripts/cuekit.mjs" show thinking-pill',
    'node "<skill-dir>/scripts/cuekit.mjs" pull thinking-pill --out src/components/cuekit',
    "```",
    "",
  ].join("\n");
  await fs.writeFile(path.join(PUBLIC_AI_DIR, "README.md"), aiReadme);

  const llmsTxt = [
    "# CueKit",
    "",
    "> AI-first micro-interaction component library for React + Tailwind CSS v4 (MIT).",
    "",
    "## AI Discovery Endpoints",
    `- Search Index (compact, no source): ${SITE_URL}/ai/search-index.json`,
    `- Full Catalog: ${SITE_URL}/ai/catalog.json`,
    `- Agent Guide: ${SITE_URL}/ai/README.md`,
    `- Skill Definition: ${SITE_URL}/ai/SKILL.md`,
    `- shadcn Registry: ${SITE_URL}/r/registry.json`,
    "",
    "## Components",
    ...registryItems.map(
      ({ meta }) =>
        `- [${meta.name.en} / ${meta.name.zh}](${SITE_URL}/components/${meta.slug}): ${meta.description.zh} (detail: ${SITE_URL}/ai/components/${meta.slug}.json)`,
    ),
    "",
  ].join("\n");
  await fs.writeFile(path.join(ROOT, "public", "llms.txt"), llmsTxt);

  // 5. Generate lightweight typed app module src/generated/registry.ts (lazy demos + on-demand code)
  const entries = registryItems.map(({ meta, files }) => {
    const summary = {
      slug: meta.slug,
      category: meta.category,
      name: meta.name,
      description: meta.description,
      dependencies: meta.dependencies,
      stageHeight: meta.stageHeight,
      discovery: {
        searchTerms: meta.discovery.searchTerms,
        useCases: meta.discovery.useCases,
        visualTags: meta.discovery.visualTags,
        interactions: meta.discovery.interactions,
      },
    };
    return `  {
    meta: ${JSON.stringify(summary)},
    loadDemo: () => import("../../registry/components/${meta.slug}/demo"),
    fileNames: ${JSON.stringify(files.map((f) => f.fileName))},
  }`;
  });

  const generatedTs = `// Auto-generated by scripts/build-registry.mts. Do not edit manually.
import type { ComponentType } from "react";
import type { ComponentMeta, CueDemoProps } from "../../registry/schema";

export interface RegisteredComponentFile {
  fileName: string;
  content: string;
  sha256: string;
  highlightedHtml: string;
}

export interface ComponentCodePayload {
  slug: string;
  files: RegisteredComponentFile[];
  usageHighlightedHtml: string;
  docs: Pick<ComponentMeta, "usage" | "recreationPrompt" | "props"> & { caveat: string };
}

export interface RegisteredComponent {
  meta: Pick<ComponentMeta, "slug" | "category" | "name" | "description" | "dependencies" | "stageHeight"> & {
    discovery: Pick<ComponentMeta["discovery"], "searchTerms" | "useCases" | "visualTags" | "interactions">;
  };
  loadDemo: () => Promise<{ default: ComponentType<CueDemoProps> }>;
  fileNames: string[];
}

export const REGISTRY_REVISION = ${JSON.stringify(revision)};
export const SITE_ORIGIN = ${JSON.stringify(SITE_URL)};

export const REGISTERED_COMPONENTS: RegisteredComponent[] = [
${entries.join(",\n")}
];

export const COMPONENT_BY_SLUG = new Map<string, RegisteredComponent>(
  REGISTERED_COMPONENTS.map((entry) => [entry.meta.slug, entry]),
);
`;
  await fs.writeFile(path.join(GENERATED_DIR, "registry.ts"), generatedTs);

  console.log(
    `[CueKit] Built registry for ${registryItems.length} component(s) (revision ${revision.slice(0, 12)}).`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
