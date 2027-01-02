import * as React from "react";
import { Moon, SlidersHorizontal, Sun } from "lucide-react";
import type { CueDemoProps } from "../../schema";
import { OpticalShadeToggle } from "./index";

const copy = {
  zh: {
    ariaLabel: "光学遮光帘明暗开关",
    dayAlt: "晨光海岸建筑展馆实景",
    nightAlt: "暮色暗房海岸建筑展馆实景",
    dayStatus: {
      badge: "日光模式",
      title: "开放画廊采光",
      subtitle: "自然光线通透展示",
    },
    nightStatus: {
      badge: "暗房专注",
      title: "静谧低眩光模式",
      subtitle: "遮光帘已落下 · 减少干扰",
    },
    presets: [
      { value: 0, label: "全开日光", icon: "sun" as const },
      { value: 0.5, label: "半遮调光", icon: "mid" as const },
      { value: 1, label: "暗房专注", icon: "moon" as const },
    ],
    hint: "上下拖动遮光手柄，或聚焦后按 ↑ / ↓ / 空格 键切换日光与暗房",
    shutter: "遮光行程",
  },
  en: {
    ariaLabel: "Optical window shade daylight and darkroom toggle",
    dayAlt: "Minimalist coastal pavilion bathed in daylight",
    nightAlt: "Same architectural pavilion glowing in twilight darkroom mood",
    dayStatus: {
      badge: "DAYLIGHT",
      title: "Open Gallery Light",
      subtitle: "Full ambient exposure",
    },
    nightStatus: {
      badge: "DARKROOM",
      title: "Focus Shutter Mode",
      subtitle: "Glare damped · Quiet framing",
    },
    presets: [
      { value: 0, label: "Open Daylight", icon: "sun" as const },
      { value: 0.5, label: "Half Shade", icon: "mid" as const },
      { value: 1, label: "Darkroom Focus", icon: "moon" as const },
    ],
    hint: "Drag the shutter handle vertically or press Up / Down / Space when focused.",
    shutter: "Shutter",
  },
} as const;

const controlBtn =
  "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-[13px] font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.96]";
const activeBtn =
  "aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background aria-pressed:hover:bg-foreground";

export default function OpticalShadeToggleDemo({ compact = false, locale = "zh" }: CueDemoProps) {
  const t = copy[locale];
  const [value, setValue] = React.useState(0.28);

  const stage = (
    <OpticalShadeToggle
      value={value}
      onValueChange={setValue}
      dayStatus={t.dayStatus}
      nightStatus={t.nightStatus}
      ariaLabel={t.ariaLabel}
      dayScene={
        <img
          src="/demo-art/compare-day.webp"
          alt={t.dayAlt}
          draggable={false}
          className="size-full select-none object-cover"
        />
      }
      nightScene={
        <img
          src="/demo-art/compare-night.webp"
          alt={t.nightAlt}
          draggable={false}
          className="size-full select-none object-cover"
        />
      }
      className={compact ? "h-[252px] w-full max-w-[440px]" : "h-[304px] w-full max-w-[520px]"}
    />
  );

  if (compact) {
    return <div className="flex w-full min-w-0 items-center justify-center px-2">{stage}</div>;
  }

  return (
    <div className="flex w-full min-w-0 flex-col items-center gap-4">
      {stage}
      <div className="flex flex-wrap items-center justify-center gap-2">
        {t.presets.map((preset) => {
          const isSelected = Math.abs(value - preset.value) < 0.06;
          return (
            <button
              key={preset.value}
              type="button"
              aria-pressed={isSelected}
              className={`${controlBtn} ${activeBtn}`}
              onClick={() => setValue(preset.value)}
            >
              {preset.icon === "sun" ? (
                <Sun className="size-3.5" aria-hidden="true" />
              ) : preset.icon === "moon" ? (
                <Moon className="size-3.5" aria-hidden="true" />
              ) : (
                <SlidersHorizontal className="size-3.5" aria-hidden="true" />
              )}
              {preset.label}
            </button>
          );
        })}
      </div>
      <p className="text-center text-[12px] text-muted-foreground">
        <span className="font-mono font-medium tabular-nums text-foreground">
          {t.shutter} {Math.round(value * 100)}%
        </span>
        <span aria-hidden="true"> · </span>
        {t.hint}
      </p>
    </div>
  );
}
