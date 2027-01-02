import * as React from "react";
import { CircleDot, Snowflake } from "lucide-react";
import type { CueDemoProps } from "../../schema";
import { FrostedRevealSurface } from "./index";

const copy = {
  zh: {
    ariaLabel: "冰霜光学融化画布",
    alt: "薄雾中的极简建筑独石实景",
    clearLabel: "一键除霜",
    refrostLabel: "重新结霜",
    refreezeOn: "自动回霜：开",
    refreezeOff: "自动回霜：关",
    brushes: [
      { radius: 36, label: "细笔触" },
      { radius: 54, label: "中笔触" },
      { radius: 76, label: "宽笔触" },
    ],
    hint: "划过玻璃表面融化冰霜，移开后凝霜会缓缓回聚；聚焦后可按空格键一键切换",
  },
  en: {
    ariaLabel: "Interactive frosted optical glass surface",
    alt: "Minimalist architectural monolith emerging through frost",
    clearLabel: "Clear frost",
    refrostLabel: "Re-frost",
    refreezeOn: "Refreeze: On",
    refreezeOff: "Refreeze: Off",
    brushes: [
      { radius: 36, label: "Fine Brush" },
      { radius: 54, label: "Medium" },
      { radius: 76, label: "Broad" },
    ],
    hint: "Glide across the glass to melt a clear trail; frost gradually re-condenses after you pause.",
  },
} as const;

const controlBtn =
  "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-[13px] font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.96]";
const activeBtn =
  "aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background aria-pressed:hover:bg-foreground";

export default function FrostedRevealSurfaceDemo({ compact = false, locale = "zh" }: CueDemoProps) {
  const t = copy[locale];
  const [refreeze, setRefreeze] = React.useState(true);
  const [brushRadius, setBrushRadius] = React.useState(54);
  const [cleared, setCleared] = React.useState(false);

  const surface = (
    <FrostedRevealSurface
      src="/demo-art/reveal-monolith.webp"
      alt={t.alt}
      ariaLabel={t.ariaLabel}
      brushRadius={brushRadius}
      refreezeRate={refreeze ? 0.3 : 0}
      cleared={cleared}
      onClearedChange={setCleared}
      showClearButton={!compact}
      clearLabel={t.clearLabel}
      refrostLabel={t.refrostLabel}
      className={compact ? "h-[248px] w-full max-w-[440px]" : "h-[304px] w-full max-w-[540px]"}
    />
  );

  if (compact) {
    return <div className="flex w-full min-w-0 items-center justify-center px-2">{surface}</div>;
  }

  return (
    <div className="flex w-full min-w-0 flex-col items-center gap-4">
      {surface}
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          aria-pressed={refreeze}
          className={`${controlBtn} ${activeBtn}`}
          onClick={() => setRefreeze((prev) => !prev)}
        >
          <Snowflake className="size-3.5" aria-hidden="true" />
          {refreeze ? t.refreezeOn : t.refreezeOff}
        </button>
        <span className="mx-0.5 h-4 w-px bg-border" aria-hidden="true" />
        {t.brushes.map((b) => (
          <button
            key={b.radius}
            type="button"
            aria-pressed={brushRadius === b.radius}
            className={`${controlBtn} ${activeBtn}`}
            onClick={() => setBrushRadius(b.radius)}
          >
            <CircleDot className="size-3.5" aria-hidden="true" />
            {b.label}
          </button>
        ))}
      </div>
      <p className="text-center text-[12px] text-muted-foreground">{t.hint}</p>
    </div>
  );
}
