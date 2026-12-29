import * as React from "react";
import { RotateCcw } from "lucide-react";
import { EffortGalaxySlider, type EffortLevel, type EffortLevelDisplay } from "./index";

const LEVELS_ZH: Record<EffortLevel, EffortLevelDisplay> = {
  low: { label: "轻量", hint: "快速直出 · 约 2k tokens" },
  medium: { label: "均衡", hint: "多步推演 · 约 8k tokens" },
  high: { label: "深度", hint: "严谨验证 · 约 24k tokens" },
  max: { label: "极限", hint: "全局综合 · 约 64k tokens" },
};

const LEVELS_EN: Record<EffortLevel, EffortLevelDisplay> = {
  low: { label: "Low", hint: "Fast direct · ~2k tokens" },
  medium: { label: "Medium", hint: "Balanced steps · ~8k tokens" },
  high: { label: "High", hint: "Deep verification · ~24k tokens" },
  max: { label: "Max", hint: "Full synthesis · ~64k tokens" },
};

const ORDER: EffortLevel[] = ["low", "medium", "high", "max"];

export default function EffortGalaxySliderDemo({
  compact = false,
  locale = "zh",
}: {
  compact?: boolean;
  locale?: "zh" | "en";
}) {
  const [effort, setEffort] = React.useState<EffortLevel>("high");
  const isZh = locale === "zh";
  const levelMap = isZh ? LEVELS_ZH : LEVELS_EN;

  if (compact) {
    return (
      <div className="flex w-full items-center justify-center px-4">
        <EffortGalaxySlider
          value={effort}
          onValueChange={setEffort}
          label={isZh ? "推理强度" : "Reasoning Effort"}
          levels={levelMap}
        />
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col items-center gap-5 px-4">
      <EffortGalaxySlider
        value={effort}
        onValueChange={setEffort}
        label={isZh ? "推理强度" : "Reasoning Effort"}
        levels={levelMap}
      />

      <p className="text-center text-xs text-muted-foreground">
        {isZh
          ? "拖拽轨道滑块、点击档位，或聚焦后使用方向键感受星轨粒子物理联动"
          : "Drag the track, tap a detent, or focus and use arrow keys to drive the orbital galaxy"}
      </p>

      <div className="flex flex-wrap items-center justify-center gap-2">
        {ORDER.map((lvl) => {
          const active = effort === lvl;
          return (
            <button
              key={lvl}
              type="button"
              onClick={() => setEffort(lvl)}
              className={[
                "h-8 cursor-pointer rounded-full border px-3.5 text-[13px] transition-colors active:scale-[0.96]",
                active
                  ? "border-foreground bg-foreground font-medium text-background"
                  : "border-border bg-card text-muted-foreground hover:text-foreground",
              ].join(" ")}
            >
              {levelMap[lvl].label}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setEffort("medium")}
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-[13px] text-muted-foreground transition-colors hover:text-foreground active:scale-[0.96]"
        >
          <RotateCcw className="size-3.5" />
          {isZh ? "重置" : "Reset"}
        </button>
      </div>
    </div>
  );
}
