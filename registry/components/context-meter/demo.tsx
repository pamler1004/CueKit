import * as React from "react";
import { ContextMeter, type ContextMeterSegment } from "./index";

const PRESETS: Array<{ key: string; values: [number, number, number, number] }> = [
  { key: "low", values: [8120, 21400, 9800, 3200] },
  { key: "normal", values: [9140, 41208, 12640, 5412] },
  { key: "warn", values: [11600, 72340, 18900, 7260] },
  { key: "critical", values: [12400, 84960, 21300, 4700] },
];

const CAPACITIES = [128_000, 256_000] as const;
const SEGMENT_KEYS = ["system", "conversation", "files", "tools"];

const COPY = {
  zh: {
    title: "上下文窗口",
    unit: "tokens",
    labels: ["系统", "对话", "文件", "工具"],
    presets: ["宽裕", "常态", "告警", "危险"],
    capacityLabel: "窗口容量",
    hint: "悬停分段或图例查看明细，方向键也可逐段查看",
  },
  en: {
    title: "Context window",
    unit: "tokens",
    labels: ["System", "Conversation", "Files", "Tools"],
    presets: ["Low", "Normal", "Warning", "Critical"],
    capacityLabel: "Window capacity",
    hint: "Hover a segment or legend item for the breakdown, or step through with arrow keys",
  },
} as const;

const BUTTON =
  "h-8 cursor-pointer rounded-full border px-3.5 text-[13px] transition-[background-color,border-color,color,transform] duration-150 motion-safe:active:scale-[0.96] focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none";

export default function ContextMeterDemo({
  compact = false,
  locale = "zh",
}: {
  compact?: boolean;
  locale?: "zh" | "en";
}) {
  const t = COPY[locale];
  const [preset, setPreset] = React.useState("normal");
  const [capacity, setCapacity] = React.useState<number>(CAPACITIES[0]);

  const values = PRESETS.find((item) => item.key === preset)?.values ?? PRESETS[0].values;
  const segments: ContextMeterSegment[] = t.labels.map((label, index) => ({
    key: SEGMENT_KEYS[index],
    label,
    tokens: values[index],
  }));
  const total = values.reduce((sum, value) => sum + value, 0);

  if (compact) {
    return (
      <div className="w-full max-w-[420px]">
        <ContextMeter title={t.title} unit={t.unit} capacity={128_000} segments={segments} />
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col items-center gap-5 text-foreground">
      <div className="w-full max-w-[420px]">
        <ContextMeter title={t.title} unit={t.unit} capacity={capacity} segments={segments} />
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        {PRESETS.map((item, index) => {
          const sum = item.values.reduce((acc, value) => acc + value, 0);
          const active = preset === item.key;
          return (
            <button
              key={item.key}
              type="button"
              aria-pressed={active}
              onClick={() => setPreset(item.key)}
              className={[
                BUTTON,
                active
                  ? "border-foreground bg-foreground font-medium text-background"
                  : "border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground",
              ].join(" ")}
            >
              {t.presets[index]}
              <span className="ml-1.5 font-mono text-[12px] tabular-nums opacity-70">
                {Math.round((sum / capacity) * 100)}%
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <div className="inline-flex rounded-full border border-border bg-card p-0.5" role="group" aria-label={t.capacityLabel}>
          {CAPACITIES.map((item) => {
            const active = capacity === item;
            return (
              <button
                key={item}
                type="button"
                aria-pressed={active}
                onClick={() => setCapacity(item)}
                className={[
                  "h-8 cursor-pointer rounded-full px-3.5 font-mono text-[13px] tabular-nums transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                  active ? "bg-muted text-foreground ring-1 ring-inset ring-border/70" : "text-muted-foreground hover:text-foreground",
                ].join(" ")}
              >
                {item / 1000}k
              </button>
            );
          })}
        </div>
        <span className="text-[13px] text-muted-foreground">{total.toLocaleString("en-US")} / {capacity.toLocaleString("en-US")} {t.unit}</span>
      </div>

      <p className="text-center text-[13px] text-muted-foreground">{t.hint}</p>
    </div>
  );
}
