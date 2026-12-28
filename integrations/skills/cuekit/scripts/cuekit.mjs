#!/usr/bin/env node
import fs from "node:fs/promises";
import path from "node:path";
import { createHash } from "node:crypto";
import { pathToFileURL } from "node:url";

const DEFAULT_ORIGIN = "https://cuekit.dev";
const normalized = (value) => String(value ?? "").normalize("NFKC").toLocaleLowerCase("en-US").trim();

const searchText = (item) =>
  normalized(
    [
      item.slug,
      item.name?.en,
      item.name?.zh,
      item.description?.en,
      item.description?.zh,
      item.summary,
      ...(item.frameworks ?? []),
      item.discovery?.category,
      ...(item.discovery?.useCases ?? []),
      ...(item.discovery?.searchTerms ?? []),
      ...(item.discovery?.visualTags ?? []),
      ...(item.discovery?.interactions ?? []),
    ]
      .filter(Boolean)
      .join(" "),
  );

function matchesFilters(item, options) {
  return (
    (!options.category || item.discovery?.category === options.category) &&
    !(options.excludeTag ?? "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .some((tag) => (item.discovery?.visualTags ?? []).includes(tag))
  );
}

export function searchItems(items, query) {
  const text = normalized(query);
  const words = text.split(/\s+/).filter(Boolean);
  const score = (item) => {
    const names = [item.slug, item.name?.en, item.name?.zh].map(normalized);
    if (names.includes(text)) return 3;
    if (names.some((name) => name.startsWith(text))) return 2;
    if (names.some((name) => name.includes(text))) return 1;
    return 0;
  };
  return items
    .filter((item) => {
      const haystack = searchText(item);
      return words.length > 0 && words.every((word) => haystack.includes(word));
    })
    .sort((a, b) => score(b) - score(a) || a.slug.localeCompare(b.slug));
}

// Deterministic bilingual task-term matching (adapted from LeiBox's transparent scoring design)
export function recommendItems(items, query, options = {}) {
  const text = normalized(query).replace(/[^\p{L}\p{N}-]+/gu, " ");
  const singular = (word) => (word.endsWith("s") && !word.endsWith("ss") ? word.slice(0, -1) : word);
  const words = new Set(text.split(" ").filter(Boolean).map(singular));
  const hasTerm = (term) => {
    if (/^[a-z0-9-]+$/.test(term)) return words.has(singular(term));
    if (/^[a-z0-9 -]+$/.test(term)) return ` ${text} `.includes(` ${term} `);
    return text.includes(term);
  };

  return items
    .filter((item) => matchesFilters(item, options))
    .map((item) => {
      const terms = [
        ...new Set(
          [
            item.slug,
            ...item.slug.split("-"),
            item.name?.en,
            item.name?.zh,
            ...(item.discovery?.searchTerms ?? []),
            ...(item.discovery?.useCases ?? []),
            ...(item.discovery?.visualTags ?? []),
          ]
            .filter(Boolean)
            .map(normalized),
        ),
      ].filter((term) => term.length >= 2 && hasTerm(term));

      const exact = [item.slug, item.name?.en, item.name?.zh].map(normalized).includes(normalized(query));
      const score = (exact ? 100 : 0) + terms.reduce((sum, term) => sum + Math.min(term.length, 8), 0);
      return {
        ...item,
        score,
        matchedTerms: terms,
        reasons: [
          `匹配需求词：${terms.join("、")}`,
          ...(options.category ? [`匹配用途类别：${options.category}`] : []),
        ],
      };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || a.slug.localeCompare(b.slug))
    .slice(0, options.limit ?? 3);
}

class SkillError extends Error {
  constructor(code, message, status = 1) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

async function readJsonFromSource(relPath, options) {
  if (options.local) {
    const cleanRel = relPath.replace(/^\/+/, "");
    const resolved = path.resolve(options.local, cleanRel);
    const root = path.resolve(options.local);
    if (!resolved.startsWith(root + path.sep) && resolved !== root) {
      throw new SkillError("INVALID_SOURCE", "Path escapes local public directory.");
    }
    try {
      const raw = await fs.readFile(resolved, "utf8");
      return JSON.parse(raw);
    } catch {
      throw new SkillError("SOURCE_UNAVAILABLE", `Local file unavailable: ${resolved}`);
    }
  }
  const url = new URL(relPath, options.origin);
  if (!["http:", "https:"].includes(url.protocol) || url.origin !== new URL(options.origin).origin) {
    throw new SkillError("INVALID_SOURCE", "Source must be served by the configured CueKit origin.");
  }
  const response = await fetch(url, { signal: AbortSignal.timeout(30000), redirect: "error" });
  if (!response.ok) throw new SkillError("SOURCE_UNAVAILABLE", `${response.status}: ${url}`);
  return response.json();
}

export async function run(args, { cwd = process.cwd() } = {}) {
  const [command = "help", ...rest] = args;
  if (["help", "--help", "-h"].includes(command)) {
    return {
      name: "cuekit",
      commands: [
        "recommend <需求> [--limit 3] [--category <cat>] [--exclude-tag <tags>]",
        "list [--category <cat>]",
        "search <关键词>",
        "show <slug>",
        "pull <slug> [--out <folder>]",
      ],
      options: ["--origin <url>", "--local <public-dir>", "--category <cat>", "--exclude-tag <t1,t2>", "--limit 1..10", "--out <dir>"],
      origin: DEFAULT_ORIGIN,
      safety: "只有 pull 会写入文件；严格校验 SHA-256，绝不覆盖内容不同的已有文件，也不执行安装命令。",
    };
  }

  if (!["recommend", "list", "search", "show", "pull"].includes(command)) {
    throw new SkillError("INVALID_ARGUMENTS", `未知命令：${command}`, 2);
  }

  const options = { origin: DEFAULT_ORIGIN, limit: 3 };
  const values = [];
  for (let i = 0; i < rest.length; i++) {
    if (rest[i].startsWith("--")) {
      const key = rest[i].slice(2);
      if (!["origin", "local", "category", "exclude-tag", "limit", "out"].includes(key) || !rest[i + 1] || rest[i + 1].startsWith("--")) {
        throw new SkillError("INVALID_ARGUMENTS", `无效选项：${rest[i]}`, 2);
      }
      options[key] = rest[++i];
    } else {
      values.push(rest[i]);
    }
  }
  options.excludeTag = options["exclude-tag"];
  if (!/^\d+$/.test(String(options.limit)) || Number(options.limit) < 1 || Number(options.limit) > 10) {
    throw new SkillError("INVALID_ARGUMENTS", "--limit 必须是 1 到 10 的整数。", 2);
  }
  options.limit = Number(options.limit);

  if (command === "recommend") {
    const query = values.join(" ").trim();
    if (!query) throw new SkillError("INVALID_ARGUMENTS", "请提供界面需求描述。", 2);
    const index = await readJsonFromSource("/ai/search-index.json", options);
    if (index?.schemaVersion !== 1 || !Array.isArray(index.items)) {
      throw new SkillError("INVALID_CATALOG", "推荐索引格式无效。");
    }
    const items = recommendItems(index.items, query, options);
    return {
      schemaVersion: 1,
      revision: index.revision,
      query,
      count: items.length,
      items,
      next: items.length
        ? "调用 show <slug> 查看依赖与用法，确认后调用 pull <slug> --out <目录> 写入源码。"
        : "未找到合适组件，可缩短关键词重试或常规实现。",
    };
  }

  const catalog = await readJsonFromSource("/ai/catalog.json", options);
  if (!Array.isArray(catalog?.items)) throw new SkillError("INVALID_CATALOG", "目录数据无效。");
  const candidates = catalog.items.filter((item) => matchesFilters(item, options));

  if (command === "list") return { count: candidates.length, items: candidates };

  if (command === "search") {
    const query = values.join(" ").trim();
    if (!query) throw new SkillError("INVALID_ARGUMENTS", "请提供搜索关键词。", 2);
    const items = searchItems(candidates, query);
    if (!items.length) throw new SkillError("NO_RESULTS", "未找到匹配组件，请减少关键词重试。", 3);
    return { count: items.length, items };
  }

  const slug = values[0];
  if (values.length !== 1 || !/^[a-z]+(?:-[a-z]+)*$/.test(slug)) {
    throw new SkillError("INVALID_ARGUMENTS", "请提供一个合法组件 slug。", 2);
  }
  const entry = catalog.items.find((item) => item.slug === slug);
  if (!entry) throw new SkillError("UNKNOWN_SLUG", `未找到组件：${slug}`, 3);

  const detail = await readJsonFromSource(entry.detailPath, options);
  if (command === "show") return detail;

  const pkgRef = detail.packages?.react;
  if (!pkgRef?.url) throw new SkillError("SOURCE_UNAVAILABLE", `组件 ${slug} 暂无可下载源码包。`);
  const pkg = await readJsonFromSource(pkgRef.url, options);
  if (!Array.isArray(pkg.files) || !pkg.files.length) {
    throw new SkillError("INVALID_PACKAGE", "源码包内没有文件。");
  }

  const files = pkg.files.map((file) => {
    const name = file.path;
    if (typeof name !== "string" || !/^[a-zA-Z0-9_][a-zA-Z0-9._-]*$/.test(name) || typeof file.content !== "string") {
      throw new SkillError("INVALID_PACKAGE", "源码文件名或内容非法。");
    }
    const digest = createHash("sha256").update(file.content, "utf8").digest("hex");
    if (file.sha256 !== digest) {
      throw new SkillError("INVALID_PACKAGE", `文件校验失败（SHA-256 不匹配）：${name}`);
    }
    return { name, content: file.content, sha256: digest };
  });

  const destination = path.resolve(cwd, options.out ?? `src/components/cuekit/${slug}`);
  const plans = [];
  for (const file of files) {
    const target = path.join(destination, file.name);
    let existing = null;
    try {
      existing = await fs.readFile(target, "utf8");
    } catch (err) {
      if (err?.code !== "ENOENT") throw err;
    }
    if (existing !== null && existing !== file.content) {
      throw new SkillError("FILE_CONFLICT", `目标文件已存在且内容不同，已中止写入：${target}`, 2);
    }
    plans.push({ target, file, reused: existing === file.content });
  }

  await fs.mkdir(destination, { recursive: true });
  for (const plan of plans) {
    if (!plan.reused) await fs.writeFile(plan.target, plan.file.content, "utf8");
  }

  return {
    slug,
    component: pkg.component,
    destination,
    dependencies: pkg.dependencies,
    install: pkg.install,
    usage: pkg.usage,
    written: plans.map((p) => ({ file: p.file.name, target: p.target, status: p.reused ? "reused" : "written", sha256: p.file.sha256 })),
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  run(process.argv.slice(2))
    .then((result) => console.log(JSON.stringify(result, null, 2)))
    .catch((err) => {
      const code = err instanceof SkillError ? err.code : "UNEXPECTED_ERROR";
      const status = err instanceof SkillError ? err.status : 1;
      console.error(JSON.stringify({ error: { code, message: err.message } }, null, 2));
      process.exit(status);
    });
}
