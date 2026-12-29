import * as React from "react";
import { Shuffle } from "lucide-react";
import { NumberTicker } from "./index";

const presets = [
  { zh: "收入", en: "Revenue", value: 12849.36, prefix: "$", suffix: "", decimalPlaces: 2 },
  { zh: "延迟", en: "Latency", value: 286, prefix: "", suffix: " ms", decimalPlaces: 0 },
  { zh: "增长率", en: "Growth", value: 18.4, prefix: "+", suffix: "%", decimalPlaces: 1 },
  { zh: "访问量", en: "Visits", value: 931, prefix: "", suffix: "k", decimalPlaces: 0 },
];
const button = "inline-flex h-8 items-center justify-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-[13px] text-foreground cursor-pointer transition duration-150 hover:bg-muted aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.96]";

export default function Demo({ compact = false, locale = "zh" }: { compact?: boolean; locale?: "zh" | "en" }) {
  const [metric, setMetric] = React.useState(presets[0]);
  const [value, setValue] = React.useState(metric.value);
  const ticker = (
    <NumberTicker
      value={value}
      prefix={value < 0 && metric.prefix === "+" ? "" : metric.prefix}
      suffix={metric.suffix}
      decimalPlaces={metric.decimalPlaces}
      className="text-[clamp(1.25rem,13cqi,2.75rem)] font-medium tracking-tight"
    />
  );
  return (
    <div className="@container flex w-full flex-col items-center gap-6">
      {!compact && (
        <div className="flex flex-wrap justify-center gap-2">
          {presets.map((preset) => (
            <button
              key={preset.en} type="button" className={button} aria-pressed={metric === preset}
              onClick={() => { setMetric(preset); setValue(preset.value); }}
            >
              {preset[locale]}
            </button>
          ))}
        </div>
      )}
      {ticker}
      {!compact && (
        <div className="flex flex-wrap justify-center gap-2">
          {[-250, -1, 1, 250].map((delta) => (
            <button key={delta} type="button" className={`${button} font-mono tabular-nums`} onClick={() => setValue((n) => n + delta)}>
              {delta > 0 ? "+" : "−"}{Math.abs(delta)}
            </button>
          ))}
          <button type="button" className={button} onClick={() => setValue(Math.random() * metric.value * 2)}>
            <Shuffle aria-hidden className="size-3.5" />{locale === "zh" ? "随机数值" : "Randomize"}
          </button>
        </div>
      )}
    </div>
  );
}
