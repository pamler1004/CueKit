import * as React from "react";
import { ArrowRight, Check, Code2, Copy, Package, Play, Sparkles, Terminal } from "lucide-react";
import { CUE_CATEGORIES, type CueCategoryId } from "@registry/schema";
import { REGISTERED_COMPONENTS, SITE_ORIGIN } from "@/generated/registry";
import { useApp } from "@/context/app-context";
import { GalleryTile } from "@/components/docs/gallery-tile";
import { SiteLink } from "@/components/shell/site-link";
import { catalogHref } from "@/lib/catalog-location";
import { AgentFinderDemo } from "@/components/landing/agent-finder-demo";
import { WorkflowShowcase } from "@/components/landing/workflow-showcase";

const SHOWCASE_SLUGS = [
  "ai-image-reveal",
  "run-recovery-card",
  "citation-review-strip",
  "artifact-version-compare",
];

export function HomePage() {
  const { t, locale, navigate } = useApp();
  const [copiedCmd, setCopiedCmd] = React.useState(false);
  React.useEffect(() => {
    if (!copiedCmd) return;
    const timer = window.setTimeout(() => setCopiedCmd(false), 1500);
    return () => window.clearTimeout(timer);
  }, [copiedCmd]);
  const skillCmd = `npx skills add ${SITE_ORIGIN} --skill cuekit`;

  const copySkill = async () => {
    try {
      await navigator.clipboard.writeText(skillCmd);
      setCopiedCmd(true);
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
    <main className="mx-auto max-w-[1320px] px-4 pb-24 pt-7 sm:px-8 sm:pt-12">
      <section className="grid items-center gap-8 lg:grid-cols-[0.88fr_1.12fr] lg:gap-10 xl:gap-14">
        <div className="min-w-0 lg:py-6">
          <h1 className={locale === "zh"
            ? "text-[clamp(2rem,4.05vw,3.7rem)] leading-[1.13] font-semibold tracking-[-0.045em] whitespace-pre-line text-foreground"
            : "max-w-[12em] text-balance text-[clamp(2.2rem,5.3vw,4.6rem)] leading-[1.08] font-semibold tracking-[-0.055em] text-foreground"}
          >
            {t("让每一次 AI 响应，\n都有恰到好处的反馈", "Tactile cues for AI interfaces.")}
          </h1>
          <p className="mt-5 max-w-[31rem] text-pretty text-base leading-relaxed text-muted-foreground sm:text-[17px]">
            {t(
              "从第一次补问到最后一次撤销。用开源 React 组件，搭出用户能看懂、也能接手的 AI 工作流。",
              "From the first clarification to the last undo. Open-source React components for AI workflows people can understand and take over.",
            )}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-2.5 sm:mt-8">
            <SiteLink
              href="/components"
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-foreground px-5 py-2.5 text-sm font-medium text-background transition-transform active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
            >
              {t(`浏览 ${REGISTERED_COMPONENTS.length} 个组件`, `Browse ${REGISTERED_COMPONENTS.length} components`)}
              <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
            </SiteLink>
            <SiteLink
              href="/workflows"
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-muted/70 px-4 py-2.5 text-sm font-medium hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Play aria-hidden="true" className="size-3.5 shrink-0" />
              {t("试玩工作流", "Try a workflow")}
            </SiteLink>
          </div>

          <button
            type="button"
            onClick={copySkill}
            aria-label={copiedCmd ? t("已复制安装命令", "Install command copied") : t("复制 AI Skill 安装命令", "Copy AI Skill install command")}
            className="mt-4 inline-flex min-h-8 max-w-full items-center gap-2 rounded-full bg-muted/45 px-3 py-1 font-mono text-[11px] text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Terminal aria-hidden="true" className="size-3.5 shrink-0" />
            <span className="truncate">{skillCmd}</span>
            {copiedCmd
              ? <Check aria-hidden="true" className="size-3.5 shrink-0 text-emerald-700 dark:text-emerald-400" />
              : <Copy aria-hidden="true" className="size-3.5 shrink-0 opacity-70" />}
          </button>
        </div>
        <WorkflowShowcase />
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
