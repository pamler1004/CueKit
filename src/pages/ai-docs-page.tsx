import { REGISTRY_REVISION, REGISTERED_COMPONENTS, SITE_ORIGIN } from "@/generated/registry";
import { useApp } from "@/context/app-context";
import { CodeBlock } from "@/components/docs/code-block";

export function AiDocsPage() {
  const { t } = useApp();

  const endpoints = [
    { path: "/ai/search-index.json", linkable: true, desc: t("轻量任务索引（不含源码，按用途词快速推荐 1–3 个候选）", "Compact task index (no source code, fast intent matching)") },
    { path: "/ai/catalog.json", linkable: true, desc: t("完整组件目录与元信息", "Full component catalog metadata") },
    { path: "/ai/components/{slug}.json", linkable: false, desc: t("单组件详情、Props、注意事项与源码包地址", "Per-component details, props, caveat, and package ref") },
    { path: "/ai/packages/{slug}/react.json", linkable: false, desc: t("单组件完整 React 源码 + SHA-256 校验值", "Complete React source bundle with SHA-256 checksums") },
    { path: "/.well-known/skills/index.json", linkable: true, desc: t("AI 编程工具 Skill 自动发现入口", "Standard Agent Skill discovery endpoint") },
    { path: "/llms.txt", linkable: true, desc: t("面向大模型的纯文本站内索引", "Plain-text index for LLM crawlers and agents") },
  ];

  const cliCode = t(
    `# 按用途推荐 1–3 个候选
node integrations/skills/cuekit/scripts/cuekit.mjs recommend "AI 思考状态反馈" --limit 3

# 查看依赖与接入注意事项
node integrations/skills/cuekit/scripts/cuekit.mjs show thinking-pill

# 校验 SHA-256 并写入目标项目
node integrations/skills/cuekit/scripts/cuekit.mjs pull thinking-pill --out src/components/cuekit`,
    `# Recommend 1–3 candidates by intent
node integrations/skills/cuekit/scripts/cuekit.mjs recommend "AI thinking feedback" --limit 3

# Inspect dependencies and integration caveats
node integrations/skills/cuekit/scripts/cuekit.mjs show thinking-pill

# Verify SHA-256 and pull into your project
node integrations/skills/cuekit/scripts/cuekit.mjs pull thinking-pill --out src/components/cuekit`,
  );

  return (
    <article className="mx-auto max-w-3xl pb-24">
      <header className="cuekit-exhibit-frame rounded-2xl p-4 sm:p-5">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          {t("AI Skill 与静态检索接入", "AI Skill & Static Discovery")}
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
          {t(
            "纯静态零后端目录设计：不需要部署数据库、不需要 MCP Server、不需要 API Key。部署静态站后，所有安装了 CueKit Skill 的 AI 编程工具都会实时读取最新组件目录。",
            "Zero-backend static discovery: no database, no MCP server, no API keys. Any agent with the CueKit Skill reads the live static index and pulls verified source files directly into your project.",
          )}
        </p>
      </header>

      <section className="mt-8 border-t border-border/70 pt-5">
        <h2 className="text-lg font-semibold tracking-tight">{t("1. 安装 Skill", "1. Install Skill")}</h2>
        <CodeBlock
          className="mt-3"
          label="sh"
          code={`npx skills add ${SITE_ORIGIN} --skill cuekit`}
        />
      </section>

      <section className="mt-8 border-t border-border/70 pt-5">
        <h2 className="text-lg font-semibold tracking-tight">{t("2. CLI 检索与安全拉取", "2. CLI Commands")}</h2>
        <p className="mt-1.5 text-sm text-muted-foreground">
          {t(
            "Skill 自带零依赖 Node 18+ 脚本 cuekit.mjs：查询全只读，pull 严格核对 SHA-256 且绝不覆盖内容不同的本地文件。",
            "Zero-dependency Node 18+ script cuekit.mjs: read-only search/recommend; pull verifies SHA-256 and never overwrites modified local files.",
          )}
        </p>
        <CodeBlock
          className="mt-3"
          label="sh"
          code={cliCode}
        />
      </section>

      <section className="mt-8 border-t border-border/70 pt-5">
        <h2 className="text-lg font-semibold tracking-tight">
          {t("3. 实时静态端点", "3. Static Endpoints")}
        </h2>
        <p className="cuekit-telemetry mt-1.5 text-xs text-muted-foreground">
          {t(
            `共 ${REGISTERED_COMPONENTS.length} 个组件 · 修订版：`,
            `Total: ${REGISTERED_COMPONENTS.length} · Revision: `,
          )}
          <code>{REGISTRY_REVISION.slice(0, 16)}</code>
        </p>
        <div className="cuekit-exhibit-slot mt-4 overflow-x-auto rounded-xl px-3 sm:px-4">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border/50 text-muted-foreground">
              <tr>
                <th className="py-2.5 pr-4 font-medium">{t("端点", "Endpoint")}</th>
                <th className="py-2.5 pl-4 font-medium">{t("用途", "Purpose")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/35">
              {endpoints.map((ep) => (
                <tr key={ep.path}>
                  <td className="py-3 pr-4 font-mono text-foreground">
                    {ep.linkable ? (
                      <a
                        href={ep.path}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-sm underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground focus-visible:outline-2 focus-visible:outline-ring"
                      >
                        {ep.path}
                      </a>
                    ) : (
                      ep.path
                    )}
                  </td>
                  <td className="py-3 pl-4 text-muted-foreground">{ep.desc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </article>
  );
}
