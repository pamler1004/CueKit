import * as React from "react";
import { ArrowRight, Check, Code2, Copy, Package, Sparkles, Terminal } from "lucide-react";
import { CUE_CATEGORIES, type CueCategoryId } from "@registry/schema";
import { REGISTERED_COMPONENTS, SITE_ORIGIN } from "@/generated/registry";
import { useApp } from "@/context/app-context";
import { LazyDemoStage } from "@/components/docs/lazy-demo-stage";
import { AgentFinderDemo } from "@/components/landing/agent-finder-demo";
import { CueKitMark } from "@/components/shell/site-header";
import { ThinkingPill } from "@registry/components/thinking-pill";
import { StreamingActions } from "@registry/components/streaming-actions";

const SHOWCASE_SLUGS = [
  "effort-galaxy-slider",
  "ai-image-reveal",
  "thinking-particles",
  "image-dust-dissolve",
  "animated-beam-flow",
  "folder-peek-card",
  "card-deck-swipe",
  "radial-action-wheel",
  "prompt-composer",
  "spotlight-feature-card",
];

interface HomePageProps {
  onSelectCategory?: (category: CueCategoryId | null) => void;
}

export function HomePage({ onSelectCategory }: HomePageProps) {
  const { t, locale, navigate } = useApp();
  const [copiedCmd, setCopiedCmd] = React.useState(false);
  const [pillState, setPillState] = React.useState<"thinking" | "searching" | "tool" | "done">(
    "thinking",
  );

  const skillCmd = `npx skills add ${SITE_ORIGIN} --skill cuekit`;

  React.useEffect(() => {
    const seq: Array<"thinking" | "searching" | "tool" | "done"> = [
      "thinking",
      "searching",
      "tool",
      "done",
    ];
    let idx = 0;
    const timer = window.setInterval(() => {
      idx = (idx + 1) % seq.length;
      setPillState(seq[idx]);
    }, 2200);
    return () => window.clearInterval(timer);
  }, []);

  const copySkill = async () => {
    try {
      await navigator.clipboard.writeText(skillCmd);
      setCopiedCmd(true);
      window.setTimeout(() => setCopiedCmd(false), 1500);
    } catch {
      // Ignore clipboard failures
    }
  };

  const featuredEntries = React.useMemo(() => {
    const picked = SHOWCASE_SLUGS.map((slug) =>
      REGISTERED_COMPONENTS.find((c) => c.meta.slug === slug),
    ).filter((entry): entry is NonNullable<typeof entry> => Boolean(entry));
    return picked.slice(0, 6);
  }, []);

  const categoryCounts = React.useMemo(() => {
    const map = new Map<CueCategoryId, number>();
    for (const item of REGISTERED_COMPONENTS) {
      map.set(item.meta.category, (map.get(item.meta.category) ?? 0) + 1);
    }
    return map;
  }, []);

  const openCategory = (id: CueCategoryId) => {
    onSelectCategory?.(id);
    navigate("/components");
  };

  return (
    <main className="mx-auto max-w-5xl px-4 pb-24 pt-14 sm:px-6 sm:pt-22">
      {/* Centered Minimalist Gallery Hero */}
      <section className="flex flex-col items-center text-center">
        <CueKitMark className="size-11 shadow-sm" />

        <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-border/80 bg-muted/40 px-3.5 py-1 font-mono text-[11.5px] tabular-nums text-muted-foreground">
          <span>{REGISTERED_COMPONENTS.length} {t("个组件", "Components")}</span>
          <span className="opacity-40">·</span>
          <span>{CUE_CATEGORIES.length} {t("大分类", "Categories")}</span>
          <span className="opacity-40">·</span>
          <span>MIT</span>
        </div>

        <h1 className="mt-5 max-w-2xl whitespace-pre-line text-4xl font-semibold tracking-[-0.035em] text-foreground sm:text-6xl sm:leading-[1.12]">
          {t("让每一次 AI 响应，\n都有恰到好处的反馈", "Tactile cues\nfor AI interfaces.")}
        </h1>

        <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-[17px]">
          {t(
            "开源的 React 19 + Tailwind v4 微交互组件画廊。1:1 实景试玩、单文件源码复制、兼容 shadcn CLI，也支持装上 Skill 让编程 Agent 自动检索拉取。",
            "Open-source React 19 + Tailwind v4 micro-interaction gallery. Play live at 1:1 scale, copy clean standalone code, install via shadcn CLI, or let your coding agent pull components automatically.",
          )}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              onSelectCategory?.(null);
              navigate("/components");
            }}
            className="inline-flex h-11 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full bg-foreground px-6 text-sm font-medium text-background transition-all hover:opacity-90 active:scale-[0.97]"
          >
            <span className="inline-block">{t(`浏览全部 ${REGISTERED_COMPONENTS.length} 个组件`, `Browse ${REGISTERED_COMPONENTS.length} Components`)}</span>
            <ArrowRight className="size-4 shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => navigate("/docs/ai")}
            className="inline-flex h-11 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border border-border bg-card px-5 text-sm font-medium text-foreground transition-colors hover:bg-muted active:scale-[0.97]"
          >
            <Sparkles className="size-4 shrink-0" />
            <span className="inline-block">{t("AI Skill 接入", "AI Skill Setup")}</span>
          </button>
        </div>

        {/* One-line AI Skill install command bar */}
        <button
          type="button"
          onClick={copySkill}
          className="mt-5 inline-flex max-w-full cursor-pointer items-center gap-2.5 rounded-full border border-border/80 bg-muted/40 px-4 py-1.5 font-mono text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <Terminal className="size-3.5 shrink-0" />
          <span className="truncate">{skillCmd}</span>
          {copiedCmd ? (
            <Check className="size-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
          ) : (
            <Copy className="size-3.5 shrink-0 opacity-70" />
          )}
        </button>
      </section>

      {/* Flagship Gallery Showcase Frame */}
      <section className="mt-16 overflow-hidden rounded-3xl border border-border/80 bg-card shadow-[0_12px_48px_rgba(0,0,0,0.05)] dark:shadow-[0_12px_48px_rgba(0,0,0,0.4)]">
        <div className="flex items-center justify-between border-b border-border/70 px-5 py-3">
          <div className="flex items-center gap-2">
            <span className="size-2.5 rounded-full bg-border" />
            <span className="size-2.5 rounded-full bg-border" />
            <span className="size-2.5 rounded-full bg-border" />
            <span className="ml-2 font-mono text-xs tabular-nums text-muted-foreground">
              cuekit · {REGISTERED_COMPONENTS.length} components · MIT
            </span>
          </div>
          <div className="hidden items-center gap-2 sm:flex">
            <ThinkingPill
              state={pillState}
              elapsedSeconds={1.2}
              labels={
                locale === "en"
                  ? {
                      thinking: "Understanding context",
                      searching: "Searching gallery index",
                      tool: "Verifying source hash",
                      done: "Ready to paste",
                    }
                  : undefined
              }
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 p-5 md:grid-cols-2">
          {featuredEntries.map((entry) => {
            const { meta } = entry;
            return (
              <div
                key={meta.slug}
                className="group flex flex-col overflow-hidden rounded-2xl border border-border/80 bg-background transition-colors hover:border-foreground/25"
              >
                <div
                  onClick={() => navigate(`/components/${meta.slug}`)}
                  role="link"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      navigate(`/components/${meta.slug}`);
                    }
                  }}
                  className="cuekit-stage-grid relative flex h-[300px] cursor-pointer items-center justify-center overflow-hidden bg-stage p-6"
                >
                  <div
                    className="pointer-events-none flex w-full items-center justify-center"
                    aria-hidden="true"
                  >
                    <LazyDemoStage entry={entry} compact locale={locale} eager />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => navigate(`/components/${meta.slug}`)}
                  className="flex flex-1 cursor-pointer flex-col items-start justify-between p-4 text-left"
                >
                  <div>
                    <h2 className="text-[15.5px] font-medium tracking-tight text-foreground">
                      {meta.name[locale]}
                    </h2>
                    <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-muted-foreground">
                      {meta.description[locale]}
                    </p>
                  </div>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors group-hover:text-foreground">
                    {t("试玩并查看源码", "Inspect & Copy")}
                    <ArrowRight className="size-3.5" />
                  </span>
                </button>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border/70 bg-muted/25 px-6 py-4">
          <div className="flex items-center gap-3">
            <StreamingActions
              streaming={false}
              content="CueKit AI-Native Registry"
              labels={
                locale === "en"
                  ? {
                      copy: "Copy",
                      copied: "Copied",
                      regenerate: "Regenerate",
                      helpful: "Helpful",
                      notHelpful: "Not helpful",
                      streaming: "Generating...",
                    }
                  : undefined
              }
            />
            <span className="hidden text-xs text-muted-foreground sm:inline">
              {t(
                `共收录 ${REGISTERED_COMPONENTS.length} 个组件 · 一套源码同步分发展示站 / shadcn / AI Skill`,
                `${REGISTERED_COMPONENTS.length} components · One source for Gallery, shadcn CLI & AI Skill`,
              )}
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              onSelectCategory?.(null);
              navigate("/components");
            }}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-foreground px-4 text-xs font-medium text-background transition-opacity hover:opacity-90 active:scale-95"
          >
            <span>
              {t(
                `浏览全部 ${REGISTERED_COMPONENTS.length} 个组件`,
                `View all ${REGISTERED_COMPONENTS.length} components`,
              )}
            </span>
            <ArrowRight className="size-3.5" />
          </button>
        </div>
      </section>

      {/* Interactive Live AI Agent Finder */}
      <AgentFinderDemo />

      {/* 8-Category Explorer Grid */}
      <section className="mt-20">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              {t("覆盖 8 大高频交互场景", "8 focused interaction categories")}
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              {t(
                "从 AI Agent 思维反馈、工具轨迹，到物理微交互、导航定位与高质感日常控件。",
                "From AI agent reasoning traces and workflows to kinetic physics, wayfinding, and everyday tactile controls.",
              )}
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {CUE_CATEGORIES.map((cat) => {
            const count = categoryCounts.get(cat.id) ?? 0;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => openCategory(cat.id)}
                className="group flex cursor-pointer flex-col justify-between rounded-2xl border border-border/80 bg-card p-4 text-left transition-colors hover:border-foreground/30 hover:bg-muted/30"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-foreground">
                      {cat.label[locale]}
                    </span>
                    <span className="rounded-full border border-border/80 bg-muted/50 px-2 py-0.5 font-mono text-[11px] tabular-nums text-muted-foreground">
                      {count}
                    </span>
                  </div>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                    {cat.description[locale]}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors group-hover:text-foreground">
                  {t("进入分类", "Explore")}
                  <ArrowRight className="size-3 transition-transform group-hover:translate-x-0.5" />
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3-Way Distribution Strip */}
      <section className="mt-20 grid grid-cols-1 gap-4 md:grid-cols-3">
        {[
          {
            icon: Code2,
            title: t("单文件复制，零绑定", "Standalone Copy-Paste"),
            desc: t(
              "每个组件都是独立单文件，直接使用项目语义色板与 Tailwind v4，拷走即融入现有设计系统。",
              "Every component is a clean standalone file using semantic Tailwind tokens—paste straight into your repo with zero lock-in.",
            ),
          },
          {
            icon: Package,
            title: t("兼容 shadcn CLI", "shadcn Registry Native"),
            desc: t(
              "每个组件自动生成标准 /r/<slug>.json，支持 npx shadcn@latest add 一行命令拉取代码与依赖。",
              "Standard /r/<slug>.json endpoints auto-generated for every component—install via npx shadcn@latest add in one command.",
            ),
          },
          {
            icon: Sparkles,
            title: t("AI Skill 分层索引", "AI Skill Ready"),
            desc: t(
              "自带零依赖 CLI 与 SHA-256 冲突保护，Codex / Claude / Cursor 自动按意图选型并落盘源码。",
              "Ships with a zero-dependency Skill CLI and SHA-256 conflict checks so coding agents recommend and pull safely.",
            ),
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              className="rounded-2xl border border-border/80 bg-card p-5"
            >
              <div className="inline-flex size-9 items-center justify-center rounded-xl border border-border/80 bg-muted/50 text-foreground">
                <Icon className="size-4" />
              </div>
              <h3 className="mt-4 text-[15px] font-medium tracking-tight text-foreground">
                {card.title}
              </h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
                {card.desc}
              </p>
            </div>
          );
        })}
      </section>
    </main>
  );
}
