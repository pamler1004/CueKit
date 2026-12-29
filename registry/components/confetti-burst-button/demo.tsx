import * as React from "react";
import { RotateCcw } from "lucide-react";
import { ConfettiBurstButton, type ConfettiPalette } from "./index";

const COPY = {
  zh: {
    compactLabel: "发布版本",
    playLabel: "喝彩发布",
    hint: "点击或连点按钮，体验带空气阻力、重力与 3D 翻滚的克制微粒礼花",
    palettes: {
      monochrome: "单色 Monochrome",
      subtle: "香槟翡翠 Subtle",
    },
    densities: [
      { label: "轻盈 20", count: 20 },
      { label: "标准 34", count: 34 },
      { label: "丰盈 56", count: 56 },
    ],
    reset: "归零",
  },
  en: {
    compactLabel: "Ship release",
    playLabel: "Celebrate launch",
    hint: "Click or tap rapidly to launch particles with drag, gravity, and 3D tumble",
    palettes: {
      monochrome: "Monochrome",
      subtle: "Subtle sparks",
    },
    densities: [
      { label: "Light 20", count: 20 },
      { label: "Balanced 34", count: 34 },
      { label: "Rich 56", count: 56 },
    ],
    reset: "Reset",
  },
} as const;

export default function ConfettiBurstButtonDemo({
  compact = false,
  locale = "zh",
}: {
  compact?: boolean;
  locale?: "zh" | "en";
}) {
  const t = COPY[locale];
  const [palette, setPalette] = React.useState<ConfettiPalette>("subtle");
  const [density, setDensity] = React.useState<number>(34);
  const [count, setCount] = React.useState<number>(12);

  if (compact) {
    return (
      <div className="flex items-center justify-center">
        <ConfettiBurstButton
          label={t.compactLabel}
          palette="subtle"
          defaultCount={12}
        />
      </div>
    );
  }

  return (
    <div className="flex w-full max-w-lg flex-col items-center gap-6 px-4">
      <div className="flex min-h-[124px] w-full items-center justify-center">
        <ConfettiBurstButton
          label={t.playLabel}
          palette={palette}
          particleCount={density}
          count={count}
          onCountChange={setCount}
        />
      </div>

      <p className="text-center text-[12.5px] text-muted-foreground">{t.hint}</p>

      <div className="flex flex-wrap items-center justify-center gap-2">
        {(["monochrome", "subtle"] as const).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setPalette(item)}
            className={[
              "h-8 cursor-pointer rounded-full border px-3.5 text-[13px] transition-colors",
              palette === item
                ? "border-foreground bg-foreground text-background"
                : "border-border bg-card text-foreground hover:bg-muted",
            ].join(" ")}
          >
            {t.palettes[item]}
          </button>
        ))}

        {t.densities.map((item) => (
          <button
            key={item.count}
            type="button"
            onClick={() => setDensity(item.count)}
            className={[
              "h-8 cursor-pointer rounded-full border px-3.5 font-mono text-[13px] tabular-nums transition-colors",
              density === item.count
                ? "border-border bg-muted text-foreground ring-1 ring-inset ring-border/70"
                : "border-border/70 bg-card text-muted-foreground hover:bg-muted/60 hover:text-foreground",
            ].join(" ")}
          >
            {item.label}
          </button>
        ))}

        <button
          type="button"
          onClick={() => setCount(0)}
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-[13px] text-foreground transition-colors hover:bg-muted"
        >
          <RotateCcw className="size-3.5" />
          <span>{t.reset}</span>
        </button>
      </div>
    </div>
  );
}
