import * as React from "react";
import { ArrowRight, Check, Code2, Copy, Package, Sparkles, Terminal } from "lucide-react";
import { CUE_CATEGORIES, type CueCategoryId } from "@registry/schema";
import { REGISTERED_COMPONENTS, SITE_ORIGIN } from "@/generated/registry";
import { useApp } from "@/context/app-context";
import { GalleryTile } from "@/components/docs/gallery-tile";
import { SiteLink } from "@/components/shell/site-link";
import { catalogHref } from "@/lib/catalog-location";
import { AgentFinderDemo } from "@/components/landing/agent-finder-demo";
import { CueKitMark } from "@/components/shell/site-header";

const SHOWCASE_SLUGS = [
  "ai-image-reveal",
  "run-recovery-card",
  "artifact-tray",
  "image-dust-dissolve",
];

export function HomePage() {
  const { t, locale, navigate } = useApp();
  const [copiedCmd, setCopiedCmd] = React.useState(false);
  const skillCmd = `npx skills add ${SITE_ORIGIN} --skill cuekit`;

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
    return picked;
  }, []);

  const categoryCounts = React.useMemo(() => {
    const map = new Map<CueCategoryId, number>();
    for (const item of REGISTERED_COMPONENTS) {
      map.set(item.meta.category, (map.get(item.meta.category) ?? 0) + 1);
    }
    return map;
  }, []);

  return (
    <main className="mx-auto max-w-5xl px-4 pb-24 pt-10 sm:px-6 sm:pt-14">
      {/* Centered Minimalist Gallery Hero */}
      <section className="flex flex-col items-center text-center">
        <CueKitMark className="size-11 shadow-sm" />

        <h1 className="mt-7 max-w-2xl whitespace-pre-line text-4xl font-semibold tracking-[-0.035em] text-foreground sm:text-6xl sm:leading-[1.12]">
          {t("让每一次 AI 响应，\n都有恰到好处的反馈", "Tactile cues\nfor AI interfaces.")}
        </h1>

        <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-[17px]">
          {t(
            "为 AI 界面设计的开源 React 组件。从输入、运行到结果交付，每个组件都能直接试玩和安装。",
            "Open-source React components for AI interfaces. Try and install the pieces you need, from composing a prompt to delivering the result.",
          )}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <SiteLink
            href="/components"
            className="inline-flex h-11 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full bg-foreground px-6 text-sm font-medium text-background transition-all hover:opacity-90 active:scale-[0.97]"
          >
            <span className="inline-block">{t(`浏览全部 ${REGISTERED_COMPONENTS.length} 个组件`, `Browse ${REGISTERED_COMPONENTS.length} Components`)}</span>
            <ArrowRight className="size-4 shrink-0" />
          </SiteLink>

          <button
            type="button"
            onClick={() => navigate("/docs/ai")}
            className="inline-flex h-11 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full bg-muted/75 px-5 text-sm font-medium text-foreground transition-colors hover:bg-muted active:scale-[0.97]"
          >
            <Sparkles className="size-4 shrink-0" />
            <span className="inline-block">{t("AI Skill 接入", "AI Skill Setup")}</span>
          </button>
        </div>

        {/* One-line AI Skill install command bar */}
        <button
          type="button"
          onClick={copySkill}
          className="mt-5 inline-flex max-w-full cursor-pointer items-center gap-2.5 rounded-full bg-muted/55 px-4 py-1.5 font-mono text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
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

      <section className="mt-14 sm:mt-16">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
            {t("精选组件", "Featured components")}
          </h2>
          <SiteLink
            href={catalogHref({ view: "feed" })}
            className="inline-flex min-h-8 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
          >
            {t("直接试玩", "Try in Feed")}
            <ArrowRight aria-hidden="true" className="size-3.5" />
          </SiteLink>
        </div>
        <div className="grid grid-cols-1 gap-x-6 gap-y-9 md:grid-cols-2">
          {featuredEntries.map((entry) => (
            <GalleryTile key={entry.meta.slug} entry={entry} href={`/components/${entry.meta.slug}`} />
          ))}
        </div>
      </section>

      {/* Interactive Live AI Agent Finder */}
      <AgentFinderDemo />

      {/* 8-Category Explorer Grid */}
      <section className="mt-24">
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
                onClick={() => navigate(catalogHref({ category: cat.id }))}
                className="group flex cursor-pointer flex-col justify-between rounded-2xl bg-muted/40 p-4 text-left transition-colors hover:bg-muted/75"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-foreground">
                      {cat.label[locale]}
                    </span>
                    <span className="font-mono text-xs tabular-nums text-muted-foreground">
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

      {/* 3-Way Distribution Strip — pure editorial layout without boxes */}
      <section className="mt-24 grid grid-cols-1 gap-8 md:grid-cols-3">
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
            <div key={card.title} className="px-1">
              <div className="inline-flex size-9 items-center justify-center rounded-xl bg-muted/65 text-foreground">
                <Icon className="size-4" />
              </div>
              <h3 className="mt-4 text-[15px] font-medium tracking-tight text-foreground">
                {card.title}
              </h3>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted-foreground">
                {card.desc}
              </p>
            </div>
          );
        })}
      </section>
    </main>
  );
}
