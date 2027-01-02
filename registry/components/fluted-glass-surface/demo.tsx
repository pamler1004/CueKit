import * as React from "react";
import { Pause, Play, Sparkles } from "lucide-react";
import type { CueDemoProps } from "../../schema";
import { FlutedGlassSurface, type FlutedGlassPalette } from "./index";

const copy = {
  zh: {
    eyebrow: "光学材质 · 05",
    title: "棱纹光学玻璃",
    subtitle: "竖向圆柱棱条折射缓动光波",
    palettes: {
      twilight: "暮蓝",
      alabaster: "雪花石",
      obsidian: "黑曜石",
    },
    ribs: "棱数",
    pause: "暂停",
    play: "流动",
  },
  en: {
    eyebrow: "OPTICAL MATERIAL · 05",
    title: "Fluted Glass",
    subtitle: "Vertical optical ribs refracting tonal waves",
    palettes: {
      twilight: "Twilight",
      alabaster: "Alabaster",
      obsidian: "Obsidian",
    },
    ribs: "Flutes",
    pause: "Pause",
    play: "Play",
  },
} as const;

const controlBtn =
  "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-[13px] font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.96]";
const activeBtn =
  "aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background aria-pressed:hover:bg-foreground";

export default function FlutedGlassSurfaceDemo({ compact = false, locale = "zh" }: CueDemoProps) {
  const t = copy[locale];
  const [palette, setPalette] = React.useState<FlutedGlassPalette>("twilight");
  const [fluteCount, setFluteCount] = React.useState(28);
  const [paused, setPaused] = React.useState(false);

  const surface = (
    <FlutedGlassSurface
      palette={palette}
      fluteCount={fluteCount}
      paused={paused}
      className={compact ? "h-[248px] w-full max-w-[440px]" : "h-[292px] w-full max-w-[540px]"}
    >
      <div className="flex max-w-[260px] flex-col items-center rounded-2xl border border-border/85 bg-card/88 px-5 py-4 text-center shadow-[0_8px_28px_rgba(0,0,0,0.14)] backdrop-blur-md">
        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
          <Sparkles className="size-3" aria-hidden="true" />
          {t.eyebrow}
        </span>
        <p className="mt-1.5 text-base font-semibold tracking-tight text-foreground">{t.title}</p>
        <p className="mt-1 text-xs text-muted-foreground">{t.subtitle}</p>
      </div>
    </FlutedGlassSurface>
  );

  if (compact) {
    return <div className="flex w-full min-w-0 items-center justify-center px-2">{surface}</div>;
  }

  return (
    <div className="flex w-full min-w-0 flex-col items-center gap-4">
      {surface}
      <div className="flex flex-wrap items-center justify-center gap-2">
        {(["twilight", "alabaster", "obsidian"] as const).map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={palette === option}
            className={`${controlBtn} ${activeBtn}`}
            onClick={() => setPalette(option)}
          >
            {t.palettes[option]}
          </button>
        ))}
        <span className="mx-0.5 h-4 w-px bg-border" aria-hidden="true" />
        {[18, 28, 42].map((count) => (
          <button
            key={count}
            type="button"
            aria-pressed={fluteCount === count}
            className={`${controlBtn} ${activeBtn} font-mono tabular-nums`}
            onClick={() => setFluteCount(count)}
          >
            {t.ribs} {count}
          </button>
        ))}
        <button
          type="button"
          aria-pressed={paused}
          className={`${controlBtn} ${activeBtn}`}
          onClick={() => setPaused((prev) => !prev)}
        >
          {paused ? (
            <Play className="size-3.5" aria-hidden="true" />
          ) : (
            <Pause className="size-3.5" aria-hidden="true" />
          )}
          {paused ? t.play : t.pause}
        </button>
      </div>
    </div>
  );
}
