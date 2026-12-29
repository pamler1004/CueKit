import * as React from "react";
import { ArrowUpRight } from "lucide-react";
import { useApp } from "@/context/app-context";
import { SiteLink } from "@/components/shell/site-link";
import { EXHIBITION_STEPS } from "@/lib/exhibition-workflow";
import { cn } from "@/lib/utils";

export function WorkflowShowcase() {
  const { t, locale } = useApp();
  const [active, setActive] = React.useState(0);
  const [motionPreference] = React.useState(() => window.matchMedia("(prefers-reduced-motion: reduce)"));
  const step = EXHIBITION_STEPS[active];
  const Icon = step.icon;

  function illuminate(event: React.PointerEvent<HTMLElement>) {
    if (event.pointerType !== "mouse" || motionPreference.matches) return;
    const { left, top } = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--spot-x", `${event.clientX - left}px`);
    event.currentTarget.style.setProperty("--spot-y", `${event.clientY - top}px`);
  }

  return (
    <section
      aria-label={t("摄影展简报工作流预览", "Exhibition brief workflow preview")}
      onPointerMove={illuminate}
      className="cuekit-hero-preview relative isolate flex min-h-[360px] min-w-0 flex-col overflow-hidden rounded-[28px] bg-stage sm:min-h-[416px] lg:min-h-[476px]"
    >
      <div aria-hidden="true" className="absolute inset-0">
        <img
          key={step.image}
          src={step.image}
          alt=""
          width="960"
          height="720"
          fetchPriority={active === 0 ? "high" : "auto"}
          className="cuekit-hero-photo size-full object-cover"
        />
      </div>
      <div className="cuekit-hero-scrim pointer-events-none absolute inset-0" aria-hidden="true" />

      <div className="relative flex flex-1 flex-col justify-between p-4 sm:p-6">
        <div className="flex items-center justify-between gap-3 text-white">
          <span className="flex items-center gap-2 text-xs font-medium">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-white/85 shadow-[0_0_12px_var(--color-white)]" />
            {t("摄影展简报", "Exhibition brief")}
          </span>
          <span className="font-mono text-xs tabular-nums text-white/80">
            {String(active + 1).padStart(2, "0")} / {String(EXHIBITION_STEPS.length).padStart(2, "0")}
          </span>
        </div>

        <div className="cuekit-hero-screen pointer-events-none absolute inset-x-[13%] inset-y-[24%] rounded-2xl" aria-hidden="true" />

        <div className="relative flex max-w-full flex-col gap-3 self-end rounded-2xl bg-background/95 p-3.5 text-foreground shadow-[0_10px_36px_rgb(0_0_0/0.24)] backdrop-blur-md sm:min-w-[260px] sm:p-4">
          <div aria-live="polite" className="min-w-0">
            <div key={step.id} className="cuekit-hero-state flex min-w-0 items-start gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-muted">
                <Icon aria-hidden="true" className="size-4 text-muted-foreground" />
              </span>
              <div className="min-w-0">
                <p className="break-words text-sm font-semibold">{step.title[locale]}</p>
                <p className="mt-1 max-w-56 break-words text-xs leading-snug text-muted-foreground">{step.detail[locale]}</p>
              </div>
            </div>
          </div>
          <SiteLink
            href="/workflows"
            className="inline-flex min-h-8 items-center justify-between gap-3 rounded-xl bg-muted/65 px-2.5 text-xs font-medium hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
          >
            {t("打开试玩", "Open walkthrough")}
            <ArrowUpRight aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
          </SiteLink>
        </div>
      </div>

      <div role="group" aria-label={t("预览任务阶段", "Preview a workflow stage")} className="relative grid grid-cols-4 gap-1 bg-background/95 p-1.5 text-foreground backdrop-blur-xl sm:gap-2 sm:p-2">
        {EXHIBITION_STEPS.map(({ id, label, icon: StageIcon }, index) => (
          <button
            key={id}
            type="button"
            aria-pressed={active === index}
            onClick={() => setActive(index)}
            className={cn(
              "flex min-h-10 min-w-0 flex-col items-center justify-center gap-0.5 rounded-[16px] px-0.5 py-1.5 text-center text-[11px] font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none sm:flex-row sm:gap-1.5 sm:text-xs",
              active === index ? "bg-foreground text-background" : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <StageIcon aria-hidden="true" className="size-3.5 shrink-0" />
            {label[locale]}
          </button>
        ))}
      </div>
    </section>
  );
}
