import * as React from "react";
import { Droplets, SplitSquareHorizontal } from "lucide-react";
import { InkRevealSlider, type InkRevealMode } from "./index";

type Locale = "zh" | "en";

const copy = {
  zh: {
    ariaLabel: "晨光海岸馆与暮色蓝调对比滑块",
    beforeLabel: "晨光海馆",
    afterLabel: "暮色蓝调",
    beforeAlt: "清晨柔和日光下的极简悬挑海岸建筑",
    afterAlt: "蓝调暮色与暖色建筑内景灯光的同一海岸建筑",
    modes: {
      ink: "墨韵羽化",
      curtain: "利落分幕",
    },
    hint: "拖动滑块、点击画面或使用 ← / → 方向键对比昼夜光影",
    position: "幕布位置",
  },
  en: {
    ariaLabel: "Daylight Pavilion vs Blue-Hour Twilight comparison slider",
    beforeLabel: "Morning Light",
    afterLabel: "Blue Hour",
    beforeAlt: "Minimalist cantilevered coastal pavilion in soft morning daylight",
    afterAlt: "Same cantilevered coastal pavilion glowing at blue-hour twilight",
    modes: {
      ink: "Ink Wave",
      curtain: "Crisp Curtain",
    },
    hint: "Drag the handle, click anywhere on the canvas, or press Left / Right keys.",
    position: "Split",
  },
} satisfies Record<Locale, unknown>;

const controlBtn =
  "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-[13px] text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.96]";
const activeBtn =
  "aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background aria-pressed:hover:bg-foreground";

export default function InkRevealSliderDemo({
  compact = false,
  locale = "zh",
}: {
  compact?: boolean;
  locale?: Locale;
}) {
  const t = copy[locale];
  const [value, setValue] = React.useState(52);
  const [mode, setMode] = React.useState<InkRevealMode>("ink");

  const slider = (
    <InkRevealSlider
      value={value}
      onValueChange={setValue}
      mode={mode}
      before={
        <img
          src="/demo-art/compare-day.webp"
          alt={t.beforeAlt}
          draggable={false}
          className="size-full select-none object-cover"
        />
      }
      after={
        <img
          src="/demo-art/compare-night.webp"
          alt={t.afterAlt}
          draggable={false}
          className="size-full select-none object-cover"
        />
      }
      beforeLabel={t.beforeLabel}
      afterLabel={t.afterLabel}
      ariaLabel={t.ariaLabel}
      className={compact ? "h-[248px] w-full max-w-[440px]" : "h-[300px] w-full max-w-[540px]"}
    />
  );

  if (compact) {
    return <div className="flex w-full items-center justify-center px-2">{slider}</div>;
  }

  return (
    <div className="flex w-full flex-col items-center gap-5">
      {slider}
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          aria-pressed={mode === "ink"}
          className={`${controlBtn} ${activeBtn}`}
          onClick={() => setMode("ink")}
        >
          <Droplets className="size-3.5" aria-hidden />
          {t.modes.ink}
        </button>
        <button
          type="button"
          aria-pressed={mode === "curtain"}
          className={`${controlBtn} ${activeBtn}`}
          onClick={() => setMode("curtain")}
        >
          <SplitSquareHorizontal className="size-3.5" aria-hidden />
          {t.modes.curtain}
        </button>
        <span className="mx-1 h-4 w-px bg-border" aria-hidden />
        {[20, 50, 80].map((preset) => (
          <button
            key={preset}
            type="button"
            aria-pressed={Math.round(value) === preset}
            className={`${controlBtn} ${activeBtn} font-mono tabular-nums`}
            onClick={() => setValue(preset)}
          >
            {preset}%
          </button>
        ))}
      </div>
      <p className="text-center text-[12px] text-muted-foreground">
        <span className="font-mono font-medium tabular-nums text-foreground">
          {t.position} {Math.round(value)}%
        </span>
        <span aria-hidden> · </span>
        {t.hint}
      </p>
    </div>
  );
}
