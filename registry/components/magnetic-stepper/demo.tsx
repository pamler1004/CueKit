import * as React from "react";
import { RotateCcw } from "lucide-react";
import { MagneticStepper } from "./index";

interface StepperPreset {
  id: "blur" | "latency" | "context";
  min: number;
  max: number;
  step: number;
  shiftStep: number;
  fineStep?: number;
  defaultValue: number;
  unit: string;
}

const PRESETS: readonly StepperPreset[] = [
  { id: "blur", min: 0, max: 120, step: 1, shiftStep: 10, fineStep: 0.5, defaultValue: 24, unit: "px" },
  { id: "latency", min: 50, max: 1000, step: 10, shiftStep: 100, defaultValue: 180, unit: "ms" },
  { id: "context", min: 4, max: 200, step: 4, shiftStep: 32, defaultValue: 64, unit: "K" },
] as const;

const COPY = {
  zh: {
    compactLabel: "光学模糊半径",
    presets: {
      blur: "模糊半径",
      latency: "延迟预算",
      context: "上下文窗口",
    },
    reset: "复位默认值",
    hint: "在中央数值槽左右拖动微调，越界触发对数阻尼回弹；按住 Shift 步进 ×10，支持方向键",
    rangeLabel: "范围",
    shiftLabel: "Shift 步进",
  },
  en: {
    compactLabel: "Optical blur radius",
    presets: {
      blur: "Blur radius",
      latency: "Latency budget",
      context: "Context window",
    },
    reset: "Reset",
    hint: "Drag horizontally on the readout well to scrub with elastic bounds; hold Shift for coarse steps or use arrow keys",
    rangeLabel: "Range",
    shiftLabel: "Shift step",
  },
} as const;

export default function MagneticStepperDemo({
  compact = false,
  locale = "zh",
}: {
  compact?: boolean;
  locale?: "zh" | "en";
}) {
  const t = COPY[locale];
  const [presetId, setPresetId] = React.useState<StepperPreset["id"]>("blur");
  const preset = PRESETS.find((p) => p.id === presetId) ?? PRESETS[0];
  const [val, setVal] = React.useState<number>(preset.defaultValue);

  if (compact) {
    return (
      <div className="flex items-center justify-center px-4">
        <MagneticStepper
          defaultValue={24}
          min={0}
          max={120}
          step={1}
          shiftStep={10}
          unit="px"
          label={t.compactLabel}
        />
      </div>
    );
  }

  const selectPreset = (next: StepperPreset) => {
    setPresetId(next.id);
    setVal(next.defaultValue);
  };

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-6 px-4">
      <div className="flex min-h-[112px] w-full flex-col items-center justify-center gap-3">
        <MagneticStepper
          key={preset.id}
          value={val}
          onValueChange={setVal}
          min={preset.min}
          max={preset.max}
          step={preset.step}
          shiftStep={preset.shiftStep}
          fineStep={preset.fineStep}
          unit={preset.unit}
          label={t.presets[preset.id]}
        />

        <div className="flex items-center gap-2 font-mono text-[12px] tabular-nums text-muted-foreground">
          <span>
            {t.rangeLabel} {preset.min}..{preset.max}
            {preset.unit}
          </span>
          <span>·</span>
          <span>
            {t.shiftLabel} ±{preset.shiftStep}
          </span>
        </div>
      </div>

      <p className="text-center text-[12.5px] text-muted-foreground">{t.hint}</p>

      <div className="flex flex-wrap items-center justify-center gap-2">
        {PRESETS.map((item) => {
          const active = item.id === preset.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => selectPreset(item)}
              className={[
                "h-8 cursor-pointer rounded-full px-3.5 text-[13px] transition-colors active:scale-[0.96]",
                active
                  ? "bg-foreground text-background"
                  : "bg-card text-foreground ring-1 ring-inset ring-border hover:bg-muted",
              ].join(" ")}
            >
              {t.presets[item.id]}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setVal(preset.defaultValue)}
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-card px-3.5 text-[13px] text-foreground ring-1 ring-inset ring-border transition-colors hover:bg-muted active:scale-[0.96]"
        >
          <RotateCcw className="size-3.5" />
          <span>{t.reset}</span>
        </button>
      </div>
    </div>
  );
}
