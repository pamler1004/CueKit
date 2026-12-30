import * as React from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Code2,
  Copy,
  Sparkles,
  Terminal,
} from "lucide-react";
import { CUE_CATEGORIES, type CueCategoryId } from "@registry/schema";
import { COMPONENT_BY_SLUG, REGISTERED_COMPONENTS, SITE_ORIGIN } from "@/generated/registry";
import { useApp } from "@/context/app-context";
import { LazyDemoStage } from "@/components/docs/lazy-demo-stage";
import { SiteLink } from "@/components/shell/site-link";
import { catalogHref } from "@/lib/catalog-location";
import { EXHIBITION_STEPS } from "@/lib/exhibition-workflow";
import { cn } from "@/lib/utils";

const OpticalViewfinderHero = React.lazy(() => import("@/components/landing/optical-viewfinder-hero"));

const GALLERY_FRAMES = [
  {
    slug: "thinking-orb",
    label: { zh: "思考状态", en: "AI Thinking States" },
    summary: { zh: "粒子随思考、聆听和回答状态变化。", en: "Particles morph as the assistant thinks, listens, and responds." },
  },
  {
    slug: "context-meter",
    label: { zh: "上下文用量", en: "Context Budget" },
    summary: { zh: "按来源查看 Token 用量，接近上限时及时提示。", en: "See token use by source and get a cue near the context limit." },
  },
  {
    slug: "spotlight-feature-card",
    label: { zh: "交互光感卡片", en: "Interactive Cards" },
    summary: { zh: "光斑跟随指针，卡片轻倾后平稳复位。", en: "A soft highlight follows the pointer as the card tilts and settles." },
  },
  {
    slug: "prompt-composer",
    label: { zh: "多模态对话输入", en: "Chat Input" },
    summary: { zh: "在一个输入框里选模式、加附件和发指令。", en: "Switch modes, attach files, and send prompts from one composer." },
  },
] as const;

export function HomePage() {
  const { t, locale } = useApp();
  const [copiedId, setCopiedId] = React.useState<string | null>(null);
  const [copyFailed, setCopyFailed] = React.useState(false);

  React.useEffect(() => {
    if (!copiedId && !copyFailed) return;
    const timer = window.setTimeout(() => { setCopiedId(null); setCopyFailed(false); }, 1600);
    return () => window.clearTimeout(timer);
  }, [copiedId, copyFailed]);

  const totalCount = REGISTERED_COMPONENTS.length;
  const skillCmdFull = `npx skills add ${SITE_ORIGIN} --skill cuekit`;
  const shadcnCmdFull = `npx shadcn@latest add ${SITE_ORIGIN}/r/thinking-pill.json`;
  const tsxImportCmd = `import { ThinkingPill } from './cuekit/thinking-pill';`;

  const copyCommand = async (id: string, text: string) => {
    setCopyFailed(false);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
    } catch {
      setCopyFailed(true);
    }
  };

  const categoryCounts = React.useMemo(() => {
    const map = new Map<CueCategoryId, number>();
    for (const item of REGISTERED_COMPONENTS) {
      map.set(item.meta.category, (map.get(item.meta.category) ?? 0) + 1);
    }
    return map;
  }, []);

  const workflowActions = [
    t("开始试玩", "Start"),
    t("回答补问", "Clarify"),
    t("核对引用", "Verify claims"),
    t("对比与导出", "Compare & export"),
  ];

  const distributionWays = [
    {
      id: "tsx",
      icon: Code2,
      title: t("单文件 TSX 源码", "Standalone TSX"),
      subtitle: t(
        "直接复制单文件进项目，零外部框架锁定。",
        "Directly import components into your project.",
      ),
      bullets: [
        t("无需构建插件或专有运行时", "No build step or runtime lock-in"),
        t("完整 TypeScript 类型与受控 API", "Full TypeScript support"),
        t("天然支持按需 Tree-shaking", "Tree-shakable by default"),
      ],
      displayCmd: tsxImportCmd,
      copyCmd: tsxImportCmd,
    },
    {
      id: "shadcn",
      icon: Terminal,
      title: t("shadcn CLI 拉取", "shadcn CLI"),
      subtitle: t(
        "兼容标准 Registry 协议，一行命令自动安装。",
        "Configure with shadcn/ui CLI for your stack.",
      ),
      bullets: [
        t("每个组件自动生成 /r/<slug>.json", "One command setup"),
        t("自动解析并安装所需 peer 依赖", "Automatic dependency resolution"),
        t("源码直落本地，随心定制样式", "Customizable components"),
      ],
      displayCmd: shadcnCmdFull,
      copyCmd: shadcnCmdFull,
    },
    {
      id: "skill",
      icon: Sparkles,
      title: t("AI Skill 代理接入", "AI Skill"),
      subtitle: t(
        "为 Codex、Claude Code 与 Cursor 装上组件检索能力。",
        "Install as an AI Skill for your agent workflow.",
      ),
      bullets: [
        t("按自然语言意图自动推荐组件", "Natural language discovery"),
        t("校验源码，避免覆盖冲突", "Source verification and conflict protection"),
        t("零依赖 CLI，可接入支持 Skill 的 Agent", "Dependency-free CLI for agents that support skills"),
      ],
      displayCmd: skillCmdFull,
      copyCmd: skillCmdFull,
    },
  ];

  return (
    <main id="main-content" tabIndex={-1} className="mx-auto max-w-[1360px] px-4 pb-24 pt-7 sm:px-8 sm:pt-8">
      {/* 1. Centered Monumental Optical Hero */}
      <section className="mx-auto flex max-w-3xl flex-col items-center text-center">
        <p className="cuekit-telemetry text-[11.5px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
          {t("开源组件库  /  REACT & TAILWIND", "OPEN SOURCE  /  REACT & TAILWIND")}
        </p>

        <h1
          className={cn(
            "mt-4 font-semibold text-foreground",
            locale === "zh"
              ? "text-[clamp(1.95rem,4.75vw,4.35rem)] leading-[1.12] tracking-[-0.045em] whitespace-pre-line"
              : "text-balance text-[clamp(2.5rem,6vw,4.75rem)] leading-[1.04] tracking-[-0.055em] whitespace-pre-line",
          )}
        >
          {t("让每一次 AI 响应，\n都有恰到好处的反馈", "Tactile cues for\nAI interfaces.")}
        </h1>

        <p className="mt-4 max-w-[36rem] text-balance text-[15.5px] leading-relaxed text-muted-foreground sm:text-[17px]">
          {t(
            "为 AI 界面设计的开源 React + Tailwind 组件库，支持在线试玩和按需安装。",
            "An open-source React & Tailwind component library for building tactile AI interfaces.",
          )}
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <SiteLink
            href="/components"
            className="inline-flex h-11 items-center gap-2 rounded-full bg-foreground px-6 text-[13.5px] font-medium text-background transition-transform active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none"
          >
            <span className="cuekit-optical-label inline-block">
              {t(`浏览 ${totalCount} 个组件`, `Browse ${totalCount} Components`)}
            </span>
            <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
          </SiteLink>

          <button
            type="button"
            onClick={() => copyCommand("hero-skill", skillCmdFull)}
            aria-label={
              copiedId === "hero-skill"
                ? t("已复制 AI Skill 安装命令", "Copied AI Skill install command")
                : t("复制 AI Skill 安装命令", "Copy AI Skill install command")
            }
            title={skillCmdFull}
            className="inline-flex h-11 max-w-full min-w-0 cursor-pointer items-center gap-2.5 rounded-full border border-border/85 bg-card/80 px-4 font-mono text-[12.5px] text-foreground/85 transition-colors hover:border-foreground/30 hover:bg-card hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <Code2 aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
            <span className="max-w-[22ch] truncate sm:max-w-[28ch]">{skillCmdFull}</span>
            {copiedId === "hero-skill" ? (
              <Check aria-hidden="true" className="size-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <Copy aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground/70" />
            )}
          </button>
        </div>
      </section>

      {/* Full-Width Panoramic Machined Aluminum Optical Viewfinder */}
      <React.Suspense fallback={
        <div role="status" className="cuekit-vf-chassis mt-8 grid min-h-[730px] place-items-center rounded-[22px] lg:min-h-[340px]">
          <span className="text-sm text-muted-foreground">{t("正在加载取景器…", "Loading the viewfinder…")}</span>
        </div>
      }>
        <OpticalViewfinderHero />
      </React.Suspense>

      {/* 2. Component Gallery — FRAME 01/80 -> 04/80 */}
      <section className="mt-14 sm:mt-16">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div className="flex flex-wrap items-baseline gap-3">
            <h2 className="text-[24px] font-semibold tracking-[-0.03em] text-foreground sm:text-[28px]">
              {t("组件画廊", "Component Gallery")}
            </h2>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden cuekit-telemetry text-[11.5px] font-semibold tracking-[0.13em] text-muted-foreground sm:inline">
              {t(`展品 01/${totalCount}  →  04/${totalCount}`, `FRAME 01/${totalCount}  →  04/${totalCount}`)}
            </span>
            <SiteLink
              href="/components"
              className="inline-flex min-h-8 items-center gap-1 rounded-full px-2 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
            >
              <span className="inline-block">{t("查看全部", "View all")}</span>
              <ArrowRight aria-hidden="true" className="size-3.5" />
            </SiteLink>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
          {GALLERY_FRAMES.map(({ slug, label, summary }, index) => {
            const entry = COMPONENT_BY_SLUG.get(slug);
            if (!entry) return null;
            const frameNumber = String(index + 1).padStart(2, "0");
            return (
              <article
                key={slug}
                className="cuekit-exhibit-frame relative grid min-w-0 items-stretch gap-4 rounded-[28px] p-2.5 sm:grid-cols-[minmax(0,0.84fr)_minmax(0,1.16fr)]"
              >
                <div className="flex min-w-0 flex-col justify-between gap-4 p-2.5 sm:p-3">
                  <div>
                    <div className="cuekit-telemetry text-[11.5px] font-semibold tracking-[0.14em] text-muted-foreground">
                      {t(`展品 ${frameNumber}/${totalCount}`, `FRAME ${frameNumber}/${totalCount}`)}
                    </div>
                    <h3 className="mt-2.5 text-[18px] font-semibold tracking-[-0.02em] text-foreground">
                      {label[locale]}
                    </h3>
                    <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">{summary[locale]}</p>
                  </div>

                  <SiteLink
                    href={`/components/${slug}`}
                    className="cuekit-exhibit-control inline-flex h-8 w-fit items-center gap-1.5 rounded-full px-3 text-[12px] font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-safe:active:scale-[0.97] motion-reduce:transition-none"
                  >
                    <span className="cuekit-optical-label inline-block">
                      {t("查看组件", "View component")}
                    </span>
                    <ArrowUpRight aria-hidden="true" className="size-3.5 shrink-0" />
                  </SiteLink>
                </div>

                <div className="cuekit-exhibit-stage cuekit-stage-grid flex min-h-[244px] min-w-0 items-center justify-center rounded-[18px] p-4 sm:p-5 text-foreground">
                  <LazyDemoStage entry={entry} compact eager locale={locale} />
                </div>
              </article>
            );
          })}
        </div>

        {/* Quiet 8-Category Jump Bar */}
        <div className="mt-5 flex flex-wrap items-center gap-2">
          {CUE_CATEGORIES.map((cat) => {
            const count = categoryCounts.get(cat.id) ?? 0;
            return (
              <SiteLink
                key={cat.id}
                href={catalogHref({ category: cat.id })}
                className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-full border border-border/65 bg-card/50 px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:border-foreground/25 hover:bg-card hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
              >
                <span className="cuekit-optical-label">{cat.label[locale]}</span>
                <span className="cuekit-telemetry text-[10.5px] opacity-65">{count}</span>
              </SiteLink>
            );
          })}
        </div>
      </section>

      {/* 3. Exhibition Brief AI Workflow — 4-Stage Interactive Rail */}
      <section className="mt-20 sm:mt-24">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div className="flex flex-wrap items-baseline gap-3">
            <h2 className="text-[24px] font-semibold tracking-[-0.03em] text-foreground sm:text-[28px]">
              {t("摄影展简报 AI 工作流", "Exhibition Brief AI Workflow")}
            </h2>
          </div>

          <span className="hidden cuekit-telemetry text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground lg:inline">
            {t("待处理 → 补齐信息 → 校对引用 → 交付", "INBOX  →  CLARIFY  →  VERIFY  →  DELIVER")}
          </span>
        </div>

        <div className="cuekit-exhibit-frame mt-6 grid grid-cols-1 gap-6 rounded-[33px] p-4 sm:grid-cols-2 sm:rounded-[37px] sm:p-5 lg:grid-cols-4">
          {EXHIBITION_STEPS.map((step, index) => {
            const Icon = step.icon;
            return (
              <div
                key={step.id}
                className="flex flex-col justify-between"
              >
                <div>
                  {/* Number badge + Icon badge + Horizontal Rail Connector */}
                  <div className="cuekit-exhibit-slot flex items-center gap-2 rounded-[16px] p-1.5">
                    <span aria-hidden="true" className={cn(
                      "inline-flex size-8 shrink-0 items-center justify-center rounded-lg cuekit-telemetry text-[12px] font-semibold",
                      index === 0 ? "bg-foreground text-background" : "cuekit-exhibit-control text-muted-foreground",
                    )}>{String(index + 1).padStart(2, "0")}</span>
                    <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-foreground/80">
                      <Icon aria-hidden="true" className="size-4" />
                    </span>
                    <span aria-hidden="true" className="cuekit-exhibit-rail mr-1 h-1.5 flex-1 rounded-full" />
                  </div>

                  <h3 className="mt-5 text-[17px] font-semibold tracking-[-0.02em] text-foreground">
                    {step.label[locale]} · {step.title[locale]}
                  </h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
                    {step.summary[locale]}
                  </p>
                </div>

                <div className="mt-5">
                  <SiteLink
                    href={`/workflows?step=${step.id}`}
                    className={cn(
                      "inline-flex h-9 items-center gap-2 rounded-full px-4 text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-safe:active:scale-[0.97] motion-reduce:transition-none",
                      index === 0
                        ? "bg-foreground text-background"
                        : "cuekit-exhibit-control text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <span className="cuekit-optical-label inline-block">{workflowActions[index]}</span>
                    <ArrowRight aria-hidden="true" className="size-3.5 shrink-0" />
                  </SiteLink>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Open Source Distribution — Three Ways to Get Started */}
      <section className="mt-20 border-t border-border/65 pt-14 sm:mt-24 sm:pt-16">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div className="flex flex-wrap items-baseline gap-3">
            <h2 className="text-[24px] font-semibold tracking-[-0.03em] text-foreground sm:text-[28px]">
              {t("开源三路分发", "Open Source Distribution")}
            </h2>
          </div>


        </div>

        <div className="mt-9 grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-0 md:divide-x md:divide-border/60">
          {distributionWays.map((item, idx) => {
            const Icon = item.icon;
            const copied = copiedId === item.id;
            return (
              <div
                key={item.id}
                className={cn(
                  "flex flex-col justify-between",
                  idx === 0 && "md:pr-8",
                  idx === 1 && "md:px-8",
                  idx === 2 && "md:pl-8",
                )}
              >
                <div>
                  <div className="flex items-start gap-3.5">
                    <span className="cuekit-exhibit-control inline-flex size-10 shrink-0 items-center justify-center rounded-xl text-foreground/85">
                      <Icon aria-hidden="true" className="size-4" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-[16px] font-semibold tracking-[-0.015em] text-foreground">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-[12.5px] leading-relaxed text-muted-foreground">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>

                  <ul className="mt-5 space-y-2 pl-13 text-[12.5px] text-muted-foreground">
                    {item.bullets.map((bullet) => (
                      <li key={bullet} className="flex items-start gap-2">
                        <span
                          aria-hidden="true"
                          className="mt-1.5 size-1 shrink-0 rounded-full bg-foreground/45"
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => copyCommand(item.id, item.copyCmd)}
                  title={item.displayCmd}
                  aria-label={
                    copied
                      ? t(`已复制 ${item.title} 命令`, `Copied ${item.title} command`)
                      : t(`复制 ${item.title} 命令`, `Copy ${item.title} command`)
                  }
                  className="cuekit-exhibit-slot mt-6 flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-left font-mono text-[11.5px] text-foreground/85 transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-safe:active:scale-[0.97] motion-reduce:transition-none"
                >
                  <span className="truncate">{item.displayCmd}</span>
                  {copied ? (
                    <Check
                      aria-hidden="true"
                      className="size-3.5 shrink-0 text-emerald-600 dark:text-emerald-400"
                    />
                  ) : (
                    <Copy
                      aria-hidden="true"
                      className="size-3.5 shrink-0 text-muted-foreground/75"
                    />
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </section>
      <p role="status" className="sr-only">
        {copyFailed ? t("复制失败，请选中文字后手动复制。", "Copy failed. Select the command and copy it manually.") : copiedId ? t("已复制", "Copied") : ""}
      </p>
    </main>
  );
}
