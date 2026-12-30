import * as React from "react";
import { flushSync } from "react-dom";
import {
  ArrowUpRight,
  CheckCircle2,
  ChevronLeft,
  Circle,
  Code2,
  FileText,
  Globe,
  Mail,
  XCircle,
} from "lucide-react";
import { EffortGalaxySlider, type EffortLevel } from "@registry/components/effort-galaxy-slider";
import { InkRevealSlider } from "@registry/components/ink-reveal-slider";
import { ToolApprovalBar, type ToolApprovalDecision } from "@registry/components/tool-approval-bar";
import { REGISTERED_COMPONENTS } from "@/generated/registry";
import { useApp } from "@/context/app-context";
import { SiteLink } from "@/components/shell/site-link";
import { cn } from "@/lib/utils";
import { runScopedCueIrisTransition, warmCueIrisTheme } from "@/lib/motion/theme-transitions";

type ViewfinderTone = "darkroom" | "daylight";
const TOOL_ROWS = [
  { id: "read", labelZh: "读取文件", labelEn: "Read files", icon: FileText, initial: "allowed_once" },
  { id: "search", labelZh: "检索网页", labelEn: "Search web", icon: Globe, initial: "allowed_once" },
  { id: "write", labelZh: "写入仓库", labelEn: "Write to repository", icon: Code2, initial: "pending" },
  { id: "email", labelZh: "发送邮件", labelEn: "Send email", icon: Mail, initial: "pending" },
] as const;

function MachinedScrew({ rotation = 14, className }: { rotation?: number; className?: string }) {
  const uid = React.useId();
  const lightGradId = `${uid}-light`;
  const darkGradId = `${uid}-dark`;

  return (
    <svg
      viewBox="0 0 20 20"
      aria-hidden="true"
      className={cn("size-4 shrink-0 select-none sm:size-[18px]", className)}
    >
      <defs>
        <radialGradient id={lightGradId} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#f8f7f3" />
          <stop offset="55%" stopColor="#b8b6ae" />
          <stop offset="100%" stopColor="#6c6a64" />
        </radialGradient>
        <radialGradient id={darkGradId} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#52525b" />
          <stop offset="60%" stopColor="#27272c" />
          <stop offset="100%" stopColor="#0e0e11" />
        </radialGradient>
      </defs>
      <circle cx="10" cy="10" r="8.8" className="fill-black/15 dark:fill-black/60" />
      <circle
        cx="10"
        cy="10"
        r="7.4"
        style={{ fill: `url(#${lightGradId})` }}
        className="stroke-black/25 dark:hidden"
        strokeWidth="0.7"
      />
      <circle
        cx="10"
        cy="10"
        r="7.4"
        style={{ fill: `url(#${darkGradId})` }}
        className="hidden stroke-white/15 dark:block"
        strokeWidth="0.7"
      />
      <g
        transform={`rotate(${rotation} 10 10)`}
        className="stroke-black/55 dark:stroke-black/85"
        strokeWidth="1.5"
        strokeLinecap="round"
      >
        <line x1="6.3" y1="10" x2="13.7" y2="10" />
        <line x1="10" y1="6.3" x2="10" y2="13.7" />
      </g>
    </svg>
  );
}

function MillimeterRuler({ side }: { side: "left" | "right" }) {
  const isLeft = side === "left";
  const majors = [-30, -20, -10, 0, 10, 20, 30];
  const totalUnits = 60; // -30 to +30
  const topY = 26;
  const spanY = 212;

  return (
    <div
      aria-hidden="true"
      className="hidden w-10 shrink-0 select-none flex-col items-center justify-center md:flex lg:w-12"
    >
      <svg
        viewBox="0 0 46 286"
        className="h-[268px] w-full text-foreground/55 dark:text-foreground/45"
        fill="none"
      >
        {/* Top optical registration crosshair */}
        <g stroke="currentColor" strokeWidth="1" opacity="0.65">
          <line x1="23" y1="4" x2="23" y2="14" />
          <line x1="18" y1="9" x2="28" y2="9" />
        </g>

        {/* Sub-millimeter calibration ticks */}
        {Array.from({ length: totalUnits + 1 }, (_, i) => {
          const mm = i - 30;
          if (mm % 2 !== 0) return null;
          const y = topY + (i / totalUnits) * spanY;
          const isMajor = mm % 10 === 0;
          const isZero = mm === 0;
          const len = isZero ? 11 : isMajor ? 8.5 : 4.5;
          const x1 = isLeft ? 4 : 42 - len;
          const x2 = isLeft ? 4 + len : 42;
          return (
            <line
              key={mm}
              x1={x1}
              y1={y}
              x2={x2}
              y2={y}
              stroke="currentColor"
              strokeWidth={isZero ? "1.1" : isMajor ? "0.9" : "0.65"}
              opacity={isMajor ? 0.72 : 0.42}
            />
          );
        })}

        {/* Numeric millimeter callouts */}
        {majors.map((mm) => {
          const y = topY + ((mm + 30) / totalUnits) * spanY;
          const label = mm > 0 ? `+${mm}` : `${mm}`;
          return (
            <text
              key={mm}
              x={isLeft ? 18 : 28}
              y={y + 3}
              textAnchor={isLeft ? "start" : "end"}
              fill="currentColor"
              fontSize="7.5"
              className="cuekit-telemetry"
              opacity={mm === 0 ? 0.9 : 0.65}
            >
              {label}
            </text>
          );
        })}

        <text
          x="23"
          y="264"
          textAnchor="middle"
          fill="currentColor"
          fontSize="7.5"
          className="cuekit-telemetry"
          opacity="0.6"
        >
          mm
        </text>
      </svg>
    </div>
  );
}

function Exhibit({
  slug, title, description, children,
}: {
  slug: string;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  const { t } = useApp();
  return (
    <article className="flex min-w-0 flex-col rounded-[14px] border border-border/75 bg-card p-3.5 text-card-foreground shadow-[0_12px_26px_-17px_rgb(0_0_0/0.35)] sm:p-4">
      <div className="mb-3 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-[13.5px] font-semibold tracking-tight">{title}</h3>
          <p className="mt-0.5 text-[11px] leading-snug text-muted-foreground">{description}</p>
        </div>
        <SiteLink
          href={`/components/${slug}`}
          aria-label={t(`查看${title}组件`, `Inspect ${title}`)}
          className="grid size-8 -mr-1.5 -mt-1.5 shrink-0 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
        >
          <ArrowUpRight aria-hidden="true" className="size-3.5" />
        </SiteLink>
      </div>
      {children}
    </article>
  );
}

function EffortGalaxyExhibit() {
  const { t } = useApp();
  const [effort, setEffort] = React.useState<EffortLevel>("high");
  return (
    <Exhibit
      slug="effort-galaxy-slider"
      title={t("推理深度星系滑块", "Effort Galaxy Slider")}
      description={t("拨动滑块，改变推理深度。", "Dial in how deeply the agent reasons.")}
    >
      <EffortGalaxySlider
        value={effort}
        onValueChange={setEffort}
        label={t("推理深度", "Reasoning effort")}
        levels={{
          low: { label: t("轻量", "Low"), hint: t("快速回答", "Fast answers") },
          medium: { label: t("均衡", "Medium"), hint: t("平衡速度和深度", "Balance speed and depth") },
          high: { label: t("深度", "High"), hint: t("深入分析", "Deeper analysis") },
          max: { label: t("极限", "Max"), hint: t("全面综合", "Full synthesis") },
        }}
        className="cuekit-vf-galaxy max-w-none! border-0! bg-transparent! p-0! shadow-none!"
      />
    </Exhibit>
  );
}

function PhotoDiffusionExhibit() {
  const { t } = useApp();
  const src = "/demo-art/reveal-monolith.webp";
  return (
    <Exhibit
      slug="ink-reveal-slider"
      title={t("建筑摄影显影", "Architectural Photo Reveal")}
      description={t("拖动中线，比较虚焦与清晰影像。", "Drag the split to bring the architecture into focus.")}
    >
      <InkRevealSlider
        before={<img src={src} alt="" draggable={false} className="size-full scale-105 object-cover blur-[7px]" />}
        after={<img src={src} alt={t("阳光照进混凝土展馆", "Sunlight entering a concrete gallery")} draggable={false} className="size-full object-cover" />}
        mode="curtain"
        ariaLabel={t("比较虚焦和清晰建筑影像", "Compare soft and sharp architectural images")}
        defaultValue={52}
        className="my-auto h-36 w-full rounded-xl!"
      />
      <div className="mt-2 flex justify-between text-[11px] text-muted-foreground">
        <span>{t("虚焦", "Soft focus")}</span>
        <span>{t("显影", "Revealed")}</span>
      </div>
    </Exhibit>
  );
}

function ToolApprovalExhibit() {
  const { t } = useApp();
  const [decisions, setDecisions] = React.useState<Partial<Record<string, ToolApprovalDecision>>>({});
  const [selected, setSelected] = React.useState<(typeof TOOL_ROWS)[number]>();
  const backButton = React.useRef<HTMLButtonElement>(null);
  const rowButtons = React.useRef<Record<string, HTMLButtonElement | null>>({});
  const focusRow = React.useRef<string | null>(null);

  React.useLayoutEffect(() => {
    if (selected) {
      backButton.current?.focus({ preventScroll: true });
    } else if (focusRow.current) {
      rowButtons.current[focusRow.current]?.focus({ preventScroll: true });
      focusRow.current = null;
    }
  }, [selected]);

  return (
    <Exhibit
      slug="tool-approval-bar"
      title={t("智能体工具审批条", "Agent Tool Approval Bar")}
      description={t("点开工具，在演示中允许或拒绝。", "Open a tool to allow or deny its demo request.")}
    >
      {selected ? (
        <div className="grid min-w-0 gap-2">
          <button
            ref={backButton}
            type="button"
            onClick={() => { focusRow.current = selected.id; setSelected(undefined); }}
            className="inline-flex min-h-8 w-fit items-center gap-1 rounded-lg px-2 text-xs text-muted-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
          >
            <ChevronLeft aria-hidden="true" className="size-4" />
            {t("返回任务", "Back to requests")}
          </button>
          <ToolApprovalBar
            name={t(selected.labelZh, selected.labelEn)}
            risk={selected.initial === "pending" ? "medium" : "low"}
            decision={decisions[selected.id] ?? selected.initial}
            onDecisionChange={(value) => setDecisions((previous) => ({ ...previous, [selected.id]: value }))}
            onReset={() => setDecisions((previous) => ({ ...previous, [selected.id]: "pending" }))}
            labels={{
              request: t("演示工具请求", "Demo request"),
              risk: { low: t("低风险", "Low"), medium: t("中风险", "Medium"), high: t("高风险", "High") },
              deny: t("拒绝", "Deny"),
              allowOnce: t("允许一次", "Allow once"),
              alwaysAllow: t("始终允许", "Always"),
              denied: t("已拒绝", "Denied"),
              allowedOnce: t("已允许一次", "Allowed once"),
              allowedAlways: t("已始终允许", "Always allowed"),
              reset: t("重置", "Reset"),
            }}
          />
        </div>
      ) : (
        <ul className="grid gap-1.5">
          {TOOL_ROWS.map((row) => {
            const Icon = row.icon;
            const decision = decisions[row.id] ?? row.initial;
            const pending = decision === "pending";
            const denied = decision === "denied";
            const StatusIcon = pending ? Circle : denied ? XCircle : CheckCircle2;
            return (
              <li key={row.id}>
                <button
                  ref={(element) => { rowButtons.current[row.id] = element; }}
                  type="button"
                  onClick={() => setSelected(row)}
                  className={cn(
                    "flex min-h-8 w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring",
                    pending && row.id === "write" ? "bg-sky-500/10 ring-1 ring-inset ring-sky-500/30" : "bg-muted/55",
                  )}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <Icon aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
                    <span>{t(row.labelZh, row.labelEn)}</span>
                  </span>
                  <span className={cn(
                    "inline-flex shrink-0 items-center gap-1 text-[11px]",
                    pending ? "text-muted-foreground" : denied ? "text-rose-700 dark:text-rose-400" : "text-emerald-700 dark:text-emerald-400",
                  )}>
                    <StatusIcon aria-hidden="true" className="size-3.5" />
                    {pending ? t("待审批", "Pending") : denied ? t("已拒绝", "Denied") : t("已批准", "Approved")}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </Exhibit>
  );
}

export default function OpticalViewfinderHero() {
  const { t } = useApp();
  const [tone, setTone] = React.useState<ViewfinderTone>("darkroom");
  const isDarkroom = tone === "darkroom";
  const cavityRef = React.useRef<HTMLDivElement>(null);
  const requestedTone = React.useRef(tone);
  const cancelIris = React.useRef<(() => void) | undefined>(undefined);

  React.useLayoutEffect(() => () => cancelIris.current?.(), []);

  function toggleTone(event: React.MouseEvent<HTMLButtonElement>) {
    const next = requestedTone.current === "darkroom" ? "daylight" : "darkroom";
    requestedTone.current = next;
    const cavity = cavityRef.current;
    if (!cavity) {
      setTone(next);
      return;
    }
    cancelIris.current = runScopedCueIrisTransition(
      next === "darkroom" ? "dark" : "light",
      cavity,
      event.currentTarget,
      () => flushSync(() => setTone(next)),
    );
  }

  return (
    <section
      aria-label={t("全宽全景光学取景器互动剧场", "Panoramic optical viewfinder interactive stage")}
      className="mt-8"
    >
      <div className="cuekit-vf-chassis relative overflow-hidden rounded-[22px] px-3 py-3.5 sm:rounded-[26px] sm:px-5 sm:py-4">
        {/* 4 Machined Corner Screws */}
        <MachinedScrew rotation={16} className="pointer-events-none absolute left-3 top-3 sm:left-3.5 sm:top-3.5" />
        <MachinedScrew rotation={-22} className="pointer-events-none absolute right-3 top-3 sm:right-3.5 sm:top-3.5" />
        <MachinedScrew rotation={34} className="pointer-events-none absolute bottom-3 left-3 sm:bottom-3.5 sm:left-3.5" />
        <MachinedScrew rotation={-12} className="pointer-events-none absolute bottom-3 right-3 sm:bottom-3.5 sm:right-3.5" />

        {/* Top Bezel Bar: Physical Daylight | Darkroom Rocker Switch */}
        <button
          type="button"
          role="switch"
          aria-checked={isDarkroom}
          aria-label={t("取景器暗房模式", "Viewfinder darkroom mode")}
          onClick={toggleTone}
          onPointerEnter={warmCueIrisTheme}
          onFocus={warmCueIrisTheme}
          className="mx-auto mb-2 flex h-9 cursor-pointer items-center justify-center gap-3 rounded-lg px-2 text-[11.5px] font-medium tracking-tight focus-visible:outline-2 focus-visible:outline-ring"
        >
          <span className={!isDarkroom ? "text-foreground" : "text-muted-foreground"}>{t("日光", "Daylight")}</span>
          <span className="cuekit-vf-switch-track inline-flex h-6 w-12 items-center rounded-full p-0.5">
            <span className={cn(
              "cuekit-vf-switch-thumb flex h-5 w-6 items-center justify-center gap-0.5 rounded-full transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
              isDarkroom && "translate-x-5",
            )}>
              <span aria-hidden="true" className="h-2.5 w-px rounded-full bg-foreground/25" />
              <span aria-hidden="true" className="h-2.5 w-px rounded-full bg-foreground/25" />
            </span>
          </span>
          <span className={isDarkroom ? "text-foreground" : "text-muted-foreground"}>{t("暗房", "Darkroom")}</span>
        </button>

        {/* Main Row: Left Millimeter Rail + Recessed Inner Glass Cavity + Right Millimeter Rail */}
        <div className="flex items-center gap-1 sm:gap-2">
          <MillimeterRuler side="left" />

          <div className="cuekit-vf-bezel-lip min-w-0 flex-1 rounded-[18px] p-[4px] sm:p-[5px]">
            <div
              ref={cavityRef}
              className={cn(
                "relative overflow-hidden rounded-[14px] p-3.5 transition-colors duration-300 motion-reduce:transition-none sm:p-4",
                isDarkroom ? "cuekit-vf-cavity-darkroom" : "cuekit-vf-cavity-daylight",
              )}
            >
              {/* Subtle Optical Hairline Crosshair Registration Frame */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-3 hidden rounded-[12px] border border-foreground/[0.08] lg:block"
              />

              {/* 3 Live Interactive 1:1 Exhibits */}
              <div
                className={cn("relative z-[1] grid grid-cols-1 gap-3.5 lg:grid-cols-3 lg:gap-4", isDarkroom && "dark")}
                data-theme={isDarkroom ? "dark" : "light"}
                data-stage-light={isDarkroom ? undefined : ""}
              >
                <EffortGalaxyExhibit />
                <PhotoDiffusionExhibit />
                <ToolApprovalExhibit />
              </div>
            </div>
          </div>

          <MillimeterRuler side="right" />
        </div>

        {/* Bottom Bezel Engraved Telemetry */}
        <div className="mt-3 flex items-center justify-center">
          <p className="cuekit-telemetry text-[11px] font-semibold tracking-[0.18em] text-foreground/60 sm:text-[11.5px]">
            {t(`3 个可玩展品 · ${REGISTERED_COMPONENTS.length} 个组件`, `3 LIVE EXHIBITS · ${REGISTERED_COMPONENTS.length} COMPONENTS`)}
          </p>
        </div>
      </div>
    </section>
  );
}
