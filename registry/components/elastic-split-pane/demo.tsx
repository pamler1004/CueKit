import * as React from "react";
import { RotateCcw } from "lucide-react";
import { ElasticSplitPane } from "./index";

type Locale = "zh" | "en";
type BoundPreset = "standard" | "tight";

const copy = {
  zh: {
    ariaLabel: "弹性双栏分割线",
    leftHeader: "提示词草稿",
    rightHeader: "实时渲染",
    leftMeta: "128 tokens",
    rightMeta: "60fps",
    promptLines: [
      "角色：极简设计系统架构师",
      "风格：纯中性灰阶 + 精密快阻尼",
      "约束：支持受控与非受控 React API",
    ],
    previewTitle: "组件契约已就绪",
    previewBody: "拖动中线越过限位边界，可感受真实橡皮筋阻尼与松手回弹；双击中线平滑复位。",
    previewTags: ["无障碍", "零色偏", "弹性限位"],
    bounds: {
      standard: "限位 25%–75%",
      tight: "紧凑 35%–65%",
    },
    reset: "复位",
    hint: "拖过限位感受橡皮筋阻力 · 双击中线复位 · 支持 ← / → 方向键",
  },
  en: {
    ariaLabel: "Elastic split pane divider",
    leftHeader: "Prompt Spec",
    rightHeader: "Live Output",
    leftMeta: "128 tokens",
    rightMeta: "60fps",
    promptLines: [
      "Role: Minimalist design system architect",
      "Tone: Neutral grayscale + crisp damping",
      "Rule: Controlled & uncontrolled React API",
    ],
    previewTitle: "Contract verified",
    previewBody: "Drag past the bounds to feel rubber-band resistance and spring snap-back. Double-click to reset.",
    previewTags: ["Accessible", "Neutral", "Elastic"],
    bounds: {
      standard: "Bounds 25–75%",
      tight: "Tight 35–65%",
    },
    reset: "Reset",
    hint: "Drag past bounds for rubber-band tension · Double-click handle to reset · Arrow keys supported",
  },
} satisfies Record<Locale, unknown>;

const controlBtn =
  "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-[13px] text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.96]";
const activeBtn =
  "aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background aria-pressed:hover:bg-foreground";

export default function ElasticSplitPaneDemo({
  compact = false,
  locale = "zh",
}: {
  compact?: boolean;
  locale?: Locale;
}) {
  const t = copy[locale];
  const [ratio, setRatio] = React.useState(0.5);
  const [bounds, setBounds] = React.useState<BoundPreset>("standard");

  const minRatio = bounds === "standard" ? 0.25 : 0.35;
  const maxRatio = bounds === "standard" ? 0.75 : 0.65;

  const leftPane = (
    <div className="flex h-full flex-col justify-between bg-muted/35 p-4">
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-[12px] font-medium text-foreground">{t.leftHeader}</span>
          <span className="shrink-0 rounded-md border border-border bg-card px-1.5 py-0.5 font-mono text-[10px] tabular-nums text-muted-foreground">
            {t.leftMeta}
          </span>
        </div>
        <div className="space-y-2">
          {t.promptLines.map((line, index) => (
            <div
              key={line}
              className="flex items-start gap-2 rounded-lg border border-border/70 bg-card/85 px-2.5 py-1.5 text-[12px] leading-snug text-muted-foreground"
            >
              <span className="shrink-0 font-mono text-[10px] tabular-nums text-muted-foreground/70">
                0{index + 1}
              </span>
              <span className="truncate">{line}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="flex items-center justify-between pt-2 font-mono text-[11px] tabular-nums text-muted-foreground">
        <span>MIN {Math.round(minRatio * 100)}%</span>
        <span>{Math.round(ratio * 100)}%</span>
      </div>
    </div>
  );

  const rightPane = (
    <div className="flex h-full flex-col justify-between bg-card p-4">
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-[12px] font-medium text-foreground">{t.rightHeader}</span>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border bg-muted/60 px-2 py-0.5 font-mono text-[10px] tabular-nums text-muted-foreground">
            <span className="size-1.5 rounded-full bg-emerald-500" aria-hidden />
            {t.rightMeta}
          </span>
        </div>
        <div className="rounded-xl border border-border/80 bg-muted/30 p-3">
          <p className="truncate text-[13px] font-medium text-foreground">{t.previewTitle}</p>
          <p className="mt-1 line-clamp-3 text-[12px] leading-relaxed text-muted-foreground">
            {t.previewBody}
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {t.previewTags.map((tag) => (
            <span
              key={tag}
              className="rounded-md border border-border bg-muted/45 px-2 py-0.5 text-[11px] text-muted-foreground"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
      <div className="flex items-center justify-between pt-2 font-mono text-[11px] tabular-nums text-muted-foreground">
        <span>{100 - Math.round(ratio * 100)}%</span>
        <span>MAX {Math.round(maxRatio * 100)}%</span>
      </div>
    </div>
  );

  const pane = (
    <ElasticSplitPane
      ratio={ratio}
      defaultRatio={0.5}
      onRatioChange={setRatio}
      minRatio={minRatio}
      maxRatio={maxRatio}
      ariaLabel={t.ariaLabel}
      left={leftPane}
      right={rightPane}
      className={compact ? "h-[244px] w-full max-w-[460px]" : "h-[272px] w-full max-w-[580px]"}
    />
  );

  if (compact) {
    return <div className="flex w-full items-center justify-center px-2">{pane}</div>;
  }

  return (
    <div className="flex w-full flex-col items-center gap-5">
      {pane}
      <div className="flex flex-wrap items-center justify-center gap-2">
        {(["standard", "tight"] as const).map((preset) => (
          <button
            key={preset}
            type="button"
            aria-pressed={bounds === preset}
            className={`${controlBtn} ${activeBtn}`}
            onClick={() => {
              setBounds(preset);
              const nextMin = preset === "standard" ? 0.25 : 0.35;
              const nextMax = preset === "standard" ? 0.75 : 0.65;
              setRatio((prev) => Math.min(nextMax, Math.max(nextMin, prev)));
            }}
          >
            {t.bounds[preset]}
          </button>
        ))}
        <span className="mx-1 h-4 w-px bg-border" aria-hidden />
        {[0.35, 0.5, 0.65].map((preset) => (
          <button
            key={preset}
            type="button"
            aria-pressed={Math.abs(ratio - preset) < 0.015}
            className={`${controlBtn} ${activeBtn} font-mono tabular-nums`}
            onClick={() => setRatio(preset)}
          >
            {Math.round(preset * 100)}/{100 - Math.round(preset * 100)}
          </button>
        ))}
        <button
          type="button"
          className={controlBtn}
          onClick={() => setRatio(0.5)}
        >
          <RotateCcw className="size-3.5" aria-hidden />
          {t.reset}
        </button>
      </div>
      <p className="text-center text-[12px] text-muted-foreground">{t.hint}</p>
    </div>
  );
}
