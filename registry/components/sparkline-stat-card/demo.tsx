import { useState } from "react";
import { SparklineStatCard, type SparklineDatum } from "./index";

type MetricKey = "throughput" | "latency" | "errors";

const BASE_SERIES: Record<MetricKey, SparklineDatum[]> = {
  throughput: [
    { label: "09:00", value: 84 },
    { label: "09:15", value: 92 },
    { label: "09:30", value: 89 },
    { label: "09:45", value: 104 },
    { label: "10:00", value: 112 },
    { label: "10:15", value: 108 },
    { label: "10:30", value: 121 },
    { label: "10:45", value: 118 },
    { label: "11:00", value: 129 },
    { label: "11:15", value: 136 },
    { label: "11:30", value: 132 },
    { label: "11:45", value: 144 },
    { label: "12:00", value: 148 },
    { label: "12:15", value: 156 },
  ],
  latency: [
    { label: "09:00", value: 142 },
    { label: "09:15", value: 138 },
    { label: "09:30", value: 146 },
    { label: "09:45", value: 129 },
    { label: "10:00", value: 124 },
    { label: "10:15", value: 119 },
    { label: "10:30", value: 122 },
    { label: "10:45", value: 111 },
    { label: "11:00", value: 106 },
    { label: "11:15", value: 99 },
    { label: "11:30", value: 96 },
    { label: "11:45", value: 91 },
    { label: "12:00", value: 88 },
    { label: "12:15", value: 84 },
  ],
  errors: [
    { label: "09:00", value: 0.42 },
    { label: "09:15", value: 0.39 },
    { label: "09:30", value: 0.45 },
    { label: "09:45", value: 0.51 },
    { label: "10:00", value: 0.48 },
    { label: "10:15", value: 0.62 },
    { label: "10:30", value: 0.74 },
    { label: "10:45", value: 0.68 },
    { label: "11:00", value: 0.59 },
    { label: "11:15", value: 0.54 },
    { label: "11:30", value: 0.61 },
    { label: "11:45", value: 0.66 },
    { label: "12:00", value: 0.63 },
    { label: "12:15", value: 0.58 },
  ],
};

const COPY = {
  zh: {
    metrics: {
      throughput: {
        tab: "吞吐速率",
        title: "Token 生成速率",
        unit: "tok/s",
        period: "过去 3 小时",
        invert: false,
      },
      latency: {
        tab: "首字延迟",
        title: "P95 首字延迟",
        unit: "ms",
        period: "过去 3 小时",
        invert: true,
      },
      errors: {
        tab: "错误率",
        title: "工具调用错误率",
        unit: "%",
        period: "过去 3 小时",
        invert: true,
      },
    },
    tick: "追加采样点",
    hint: "悬停拖动或聚焦后按 ← / → 键逐点检视数值",
    controlsLabel: "指标数据集切换",
  },
  en: {
    metrics: {
      throughput: {
        tab: "Throughput",
        title: "Token Throughput",
        unit: "tok/s",
        period: "Last 3 hours",
        invert: false,
      },
      latency: {
        tab: "P95 TTFT",
        title: "P95 Time to First Token",
        unit: "ms",
        period: "Last 3 hours",
        invert: true,
      },
      errors: {
        tab: "Error rate",
        title: "Tool Error Rate",
        unit: "%",
        period: "Last 3 hours",
        invert: true,
      },
    },
    tick: "Append tick",
    hint: "Scrub with pointer or focus and press ← / → to inspect each point",
    controlsLabel: "Metric dataset controls",
  },
} as const;

const controlBtn =
  "h-8 cursor-pointer rounded-full border border-border/80 bg-card px-3.5 text-[13px] text-foreground transition-[background-color,color,transform] duration-150 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.96]";

export default function Demo({
  compact = false,
  locale = "zh",
}: {
  compact?: boolean;
  locale?: "zh" | "en";
}) {
  const t = COPY[locale];
  const [selectedMetric, setSelectedMetric] = useState<MetricKey>("throughput");
  const [seriesMap, setSeriesMap] = useState<Record<MetricKey, SparklineDatum[]>>(BASE_SERIES);
  const [tickCount, setTickCount] = useState(0);

  const activeKey: MetricKey = compact ? "throughput" : selectedMetric;
  const spec = t.metrics[activeKey];
  const data = seriesMap[activeKey];

  const appendTick = () => {
    setTickCount((count) => {
      const nextCount = count + 1;
      const totalMins = 12 * 60 + 15 + nextCount * 15;
      const hh = String(Math.floor(totalMins / 60) % 24).padStart(2, "0");
      const mm = String(totalMins % 60).padStart(2, "0");
      const label = `${hh}:${mm}`;

      setSeriesMap((prev) => {
        const list = prev[selectedMetric];
        const last = list[list.length - 1].value;
        // Deterministic pleasant wave variation without noisy jumps
        const wave = Math.sin(nextCount * 1.35) * 0.5 + Math.cos(nextCount * 0.7) * 0.5;
        let nextVal = last;
        if (selectedMetric === "throughput") {
          nextVal = Math.max(60, Math.round(last + wave * 11 + 2));
        } else if (selectedMetric === "latency") {
          nextVal = Math.max(48, Math.round(last + wave * 8 - 1));
        } else {
          nextVal = Math.max(0.12, Number((last + wave * 0.09).toFixed(2)));
        }
        return {
          ...prev,
          [selectedMetric]: [...list.slice(1), { label, value: nextVal }],
        };
      });

      return nextCount;
    });
  };

  const card = (
    <SparklineStatCard
      title={spec.title}
      data={data}
      periodLabel={spec.period}
      unit={spec.unit}
      invertDelta={spec.invert}
      formatValue={(v) =>
        activeKey === "errors" ? v.toFixed(2) : Math.round(v).toLocaleString()
      }
      className="max-w-[340px]"
    />
  );

  if (compact) {
    return <div className="flex w-full items-center justify-center px-4">{card}</div>;
  }

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-5 text-foreground">
      {card}

      <p className="text-center text-[12.5px] text-muted-foreground">{t.hint}</p>

      <div
        role="group"
        aria-label={t.controlsLabel}
        className="flex flex-wrap items-center justify-center gap-2"
      >
        {(["throughput", "latency", "errors"] as const).map((key) => {
          const active = selectedMetric === key;
          return (
            <button
              key={key}
              type="button"
              aria-pressed={active}
              onClick={() => setSelectedMetric(key)}
              className={`${controlBtn} ${
                active
                  ? "aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background aria-pressed:hover:bg-foreground/90"
                  : ""
              }`}
            >
              {t.metrics[key].tab}
            </button>
          );
        })}
        <button type="button" onClick={appendTick} className={controlBtn}>
          {t.tick}
          {tickCount > 0 ? ` (${tickCount})` : ""}
        </button>
      </div>
    </div>
  );
}
