import * as React from "react";
import { ArrowRight, Check, Copy, Sparkles, Terminal } from "lucide-react";
import { REGISTERED_COMPONENTS, SITE_ORIGIN } from "@/generated/registry";
import { useApp } from "@/context/app-context";
import { CueKitMark } from "@/components/shell/site-header";
import { ThinkingPill } from "@registry/components/thinking-pill";
import { StreamingActions } from "@registry/components/streaming-actions";

export function HomePage() {
  const { t, locale, navigate } = useApp();
  const [copiedCmd, setCopiedCmd] = React.useState(false);
  const [pillState, setPillState] = React.useState<"thinking" | "searching" | "tool" | "done">("thinking");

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

  return (
    <main className="mx-auto max-w-5xl px-4 pb-24 pt-16 sm:px-6 sm:pt-24">
      {/* Centered minimalist gallery hero (LeiBox aesthetic) */}
      <section className="flex flex-col items-center text-center">
        <CueKitMark className="size-11 shadow-sm" />

        <h1 className="mt-7 max-w-2xl whitespace-pre-line text-4xl font-semibold tracking-[-0.035em] text-foreground sm:text-6xl sm:leading-[1.12]">
          {t("让每一次 AI 响应，\n都有恰到好处的反馈", "Tactile cues\nfor AI interfaces.")}
        </h1>

        <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-[17px]">
          {t(
            "开源的 React + Tailwind v4 组件画廊。在线试玩、按需复制源码、兼容 shadcn CLI，也支持装上 Skill 让 AI 自动搜组件接入项目。",
            "Open-source React + Tailwind v4 micro-interaction gallery. Play live, copy clean code, install via shadcn CLI, or let your coding agent pull components automatically.",
          )}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => navigate("/components")}
            className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-foreground px-6 text-sm font-medium text-background transition-all hover:opacity-90 active:scale-[0.97]"
          >
            <span>{t("浏览组件", "Browse Components")}</span>
            <ArrowRight className="size-4" />
          </button>

          <button
            type="button"
            onClick={() => navigate("/docs/ai")}
            className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-border bg-card px-5 text-sm font-medium text-foreground transition-colors hover:bg-muted active:scale-[0.97]"
          >
            <Sparkles className="size-4" />
            <span>{t("AI Skill 接入", "AI Skill Setup")}</span>
          </button>
        </div>

        {/* One-line AI Skill install command bar */}
        <button
          type="button"
          onClick={copySkill}
          className="mt-5 inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-border/80 bg-muted/40 px-4 py-1.5 font-mono text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <Terminal className="size-3.5" />
          <span>{skillCmd}</span>
          {copiedCmd ? (
            <Check className="size-3.5 text-emerald-500" />
          ) : (
            <Copy className="size-3.5 opacity-70" />
          )}
        </button>
      </section>

      {/* Gallery Showcase Preview Frame */}
      <section className="mt-16 overflow-hidden rounded-3xl border border-border/80 bg-card shadow-[0_12px_48px_rgba(0,0,0,0.05)] dark:shadow-[0_12px_48px_rgba(0,0,0,0.4)]">
        <div className="flex items-center justify-between border-b border-border/70 px-5 py-3">
          <div className="flex items-center gap-2">
            <span className="size-2.5 rounded-full bg-border" />
            <span className="size-2.5 rounded-full bg-border" />
            <span className="size-2.5 rounded-full bg-border" />
            <span className="ml-2 font-mono text-xs text-muted-foreground">
              cuekit · {REGISTERED_COMPONENTS.length} components · MIT
            </span>
          </div>
          <div className="hidden items-center gap-2 sm:flex">
            <ThinkingPill state={pillState} elapsedSeconds={1.2} />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 p-5 md:grid-cols-2">
          {[
            "thinking-orb",
            "ai-image-reveal",
            "magnetic-command-dock",
            "attachment-dissolve",
            "spotlight-feature-card",
            "prompt-composer",
          ]
            .map((slug) => REGISTERED_COMPONENTS.find((c) => c.meta.slug === slug))
            .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry))
            .map(({ meta, Demo }) => (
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
                  className="cuekit-stage-grid relative flex min-h-[280px] cursor-pointer items-center justify-center overflow-hidden bg-stage p-6"
                >
                  <div className="pointer-events-none flex w-full items-center justify-center" aria-hidden="true">
                    <Demo compact />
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
            ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border/70 bg-muted/25 px-6 py-4">
          <div className="flex items-center gap-3">
            <StreamingActions streaming={false} content="CueKit AI-Native Registry" />
            <span className="hidden text-xs text-muted-foreground sm:inline">
              {t(
                `共收录 ${REGISTERED_COMPONENTS.length} 个组件 · 一套源码同步分发展示站 / shadcn / AI Skill`,
                `${REGISTERED_COMPONENTS.length} components · One source for Gallery, shadcn CLI & AI Skill`,
              )}
            </span>
          </div>
          <button
            type="button"
            onClick={() => navigate("/components")}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-foreground px-4 text-xs font-medium text-background transition-opacity hover:opacity-90 active:scale-95"
          >
            <span>{t(`浏览全部 ${REGISTERED_COMPONENTS.length} 个组件`, `View all ${REGISTERED_COMPONENTS.length} components`)}</span>
            <ArrowRight className="size-3.5" />
          </button>
        </div>
      </section>
    </main>
  );
}
