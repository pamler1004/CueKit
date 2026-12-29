import * as React from "react";
import { ArrowRight, CheckCircle2, Search, Sparkles, Terminal } from "lucide-react";
import { REGISTERED_COMPONENTS, type RegisteredComponent } from "@/generated/registry";
import { useApp } from "@/context/app-context";
import { cn } from "@/lib/utils";

const PRESET_QUERIES = [
  { zh: "AI 推理深度与思考粒子", en: "AI reasoning effort & thinking particles" },
  { zh: "图像粒子消散与显影", en: "image dust dissolve & reveal" },
  { zh: "长按防误删确认按钮", en: "hold to confirm destructive action" },
  { zh: "引用溯源与工具调用", en: "AI citations & tool execution" },
  { zh: "卡片叠层与文件夹交互", en: "swipeable deck & folder peek" },
];

function scoreEntry(entry: RegisteredComponent, query: string): number {
  const tokens = query
    .toLowerCase()
    .split(/[\s,，、/+]+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 1);
  if (!tokens.length) return 0;

  const { meta } = entry;
  const titleText = `${meta.slug} ${meta.name.zh} ${meta.name.en}`.toLowerCase();
  const termsText = [
    ...meta.discovery.searchTerms,
    ...meta.discovery.useCases,
    ...meta.discovery.visualTags,
    ...meta.discovery.interactions,
  ]
    .join(" ")
    .toLowerCase();
  const descText = `${meta.description.zh} ${meta.description.en}`.toLowerCase();

  let score = 0;
  for (const token of tokens) {
    if (titleText.includes(token)) score += 6;
    if (termsText.includes(token)) score += 4;
    if (descText.includes(token)) score += 2;
    // Also match individual CJK bigrams for natural Chinese phrasing
    if (/[\u4e00-\u9fff]{2,}/.test(token)) {
      for (let i = 0; i < token.length - 1; i++) {
        const bg = token.slice(i, i + 2);
        if (titleText.includes(bg)) score += 2.5;
        else if (termsText.includes(bg)) score += 1.5;
        else if (descText.includes(bg)) score += 0.8;
      }
    }
  }
  return score;
}

export function AgentFinderDemo() {
  const { t, locale, navigate } = useApp();
  const [query, setQuery] = React.useState(() => PRESET_QUERIES[0][locale]);

  React.useEffect(() => {
    const matchedPreset = PRESET_QUERIES.find((p) => p.zh === query || p.en === query);
    if (matchedPreset) {
      setQuery(matchedPreset[locale]);
    }
  }, [locale, query]);

  const matches = React.useMemo(() => {
    const trimmed = query.trim();
    if (!trimmed) return REGISTERED_COMPONENTS.slice(0, 3);
    const ranked = REGISTERED_COMPONENTS.map((entry) => ({
      entry,
      score: scoreEntry(entry, trimmed),
    }))
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map((item) => item.entry);

    return ranked.length > 0 ? ranked : REGISTERED_COMPONENTS.slice(0, 3);
  }, [query]);

  return (
    <section className="mt-20">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-muted/40 px-3 py-1 font-mono text-[11px] text-muted-foreground">
            <Sparkles className="size-3" />
            <span>AI-NATIVE DISCOVERY</span>
          </span>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            {t("装上 Skill，让你的编程 Agent 自己找组件", "Let your coding agent pick & pull components")}
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            {t(
              "无需把整套文档塞进上下文。CueKit 暴露三层静态索引，Agent 先查轻量意图索引，再按需拉取单组件源码并校验 SHA-256。",
              "No context bloat. CueKit serves a layered static index so your agent searches intent metadata first, then fetches verified source files on demand.",
            )}
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate("/docs/ai")}
          className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card px-4 text-xs font-medium text-foreground transition-colors hover:bg-muted"
        >
          <span>{t("查看 AI 接入文档", "Read AI Integration")}</span>
          <ArrowRight className="size-3.5" />
        </button>
      </div>

      <div className="mt-6 overflow-hidden rounded-3xl border border-border/80 bg-card shadow-[0_10px_36px_rgba(0,0,0,0.04)] dark:shadow-[0_10px_36px_rgba(0,0,0,0.35)]">
        {/* Interactive Query Input Bar */}
        <div className="border-b border-border/70 p-4 sm:p-5">
          <div className="flex items-center gap-2.5 rounded-2xl border border-border/80 bg-background px-3.5 py-2.5 focus-within:border-foreground/35">
            <Search className="size-4 shrink-0 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("输入你想做的交互场景...", "Describe the interaction you need...")}
              className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground/75 focus:outline-none"
            />
            <span className="hidden shrink-0 rounded-md border border-border/70 bg-muted/50 px-2 py-0.5 font-mono text-[11px] tabular-nums text-muted-foreground sm:inline">
              {matches.length} / {REGISTERED_COMPONENTS.length}
            </span>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-xs text-muted-foreground">
              {t("试试意图：", "Try:")}
            </span>
            {PRESET_QUERIES.map((preset) => {
              const label = preset[locale];
              const active = query === label;
              return (
                <button
                  key={preset.en}
                  type="button"
                  onClick={() => setQuery(label)}
                  className={cn(
                    "h-8 cursor-pointer rounded-full border px-3 text-xs transition-colors",
                    active
                      ? "border-foreground bg-foreground font-medium text-background"
                      : "border-border/80 bg-muted/35 text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Simulated CLI Output + Live Matched Cards */}
        <div className="grid grid-cols-1 divide-y divide-border/70 lg:grid-cols-12 lg:divide-x lg:divide-y-0">
          <div className="bg-muted/25 p-5 font-mono text-xs leading-relaxed lg:col-span-5">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Terminal className="size-3.5" />
              <span>cuekit.mjs recommend</span>
            </div>
            <div className="mt-3 rounded-xl border border-border/70 bg-background/85 p-3.5 text-[11.5px] text-foreground/90">
              <div className="text-muted-foreground">
                $ node cuekit.mjs recommend {JSON.stringify(query.trim() || "AI")} --limit 3
              </div>
              <div className="mt-2.5 space-y-1.5 text-muted-foreground">
                <div className="flex items-center gap-1.5 text-foreground">
                  <CheckCircle2 className="size-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <span>
                    GET /ai/search-index.json ({REGISTERED_COMPONENTS.length} items)
                  </span>
                </div>
                {matches.map((entry, idx) => (
                  <div key={entry.meta.slug} className="pl-5 tabular-nums">
                    <span className="text-foreground">{idx + 1}.</span> {entry.meta.slug}{" "}
                    <span className="opacity-65">[{entry.meta.category}]</span>
                  </div>
                ))}
              </div>
              {matches[0] && (
                <div className="mt-3 border-t border-border/60 pt-2.5 text-muted-foreground">
                  $ node cuekit.mjs pull {matches[0].meta.slug} --out src/components/cuekit
                </div>
              )}
            </div>
          </div>

          <div className="divide-y divide-border/60 lg:col-span-7">
            {matches.map((entry) => (
              <button
                key={entry.meta.slug}
                type="button"
                onClick={() => navigate(`/components/${entry.meta.slug}`)}
                className="group flex w-full cursor-pointer items-center justify-between gap-4 p-4 text-left transition-colors hover:bg-muted/45 sm:px-5"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-medium text-foreground group-hover:underline">
                      {entry.meta.name[locale]}
                    </span>
                    <span className="rounded-full border border-border/80 bg-muted/50 px-2 py-0.5 font-mono text-[10.5px] text-muted-foreground">
                      {entry.meta.slug}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">
                    {entry.meta.description[locale]}
                  </p>
                </div>
                <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
