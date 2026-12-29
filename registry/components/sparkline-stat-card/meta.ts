import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "sparkline-stat-card",
  componentName: "SparklineStatCard",
  category: "feedback",
  name: { zh: "交互微折线指标卡", en: "Sparkline Stat Card" },
  description: {
    zh: "极简遥测指标卡片。采用单调三次贝塞尔平滑微折线与单色柔光渐变填充，指针划过或键盘方向键检视时，垂直准星与光晕圆点沿曲线精确吸附，同步刷新等宽主指标与语义涨跌徽标。",
    en: "Minimalist telemetry metric card with a smooth monotone cubic Bezier sparkline, subtle monochrome area gradient, pointer-snapping vertical crosshair and glowing dot, live tabular-nums headline & delta updates, and Left/Right keyboard scrubbing.",
  },
  dependencies: ["motion"],
  usage: `import { SparklineStatCard } from "@/components/cuekit/sparkline-stat-card";

const points = [
  { label: "09:00", value: 84 },
  { label: "09:30", value: 104 },
  { label: "10:00", value: 121 },
  { label: "10:30", value: 156 },
];

export function Example() {
  return (
    <SparklineStatCard
      title="Token Throughput"
      unit="tok/s"
      periodLabel="Last 3 hours"
      data={points}
    />
  );
}`,
  recreationPrompt: `构建独立的 React + Motion 极简微折线遥测指标卡（SparklineStatCard），使用中性明暗语义令牌。使用 Fritsch-Carlson 单调三次贝塞尔算法绘制平滑 SVG 折线与顶部单色渐变填充，通过 ResizeObserver 自适应画布宽度以保证圆点与 1px 准星绝不变形。指针悬停/拖动或键盘 ← / → / Home / End / Escape 聚焦检视时，垂直虚线准星与带光晕圆点以 460/34 弹簧沿曲线精确吸附，主指标（font-mono tabular-nums）与语义涨跌徽标（支持 invertDelta 反转延迟类指标）实时更新。支持受控/非受控 activeIndex 与 prefers-reduced-motion。
Build a standalone React + Motion minimalist telemetry sparkline card (SparklineStatCard) using neutral Tailwind tokens. Plot a Fritsch-Carlson monotone cubic Bezier SVG curve with a soft monochrome vertical gradient and ResizeObserver-measured pixel coordinates so dots stay circular. Scrubbing with pointer or Left/Right/Home/End/Escape keys snaps a vertical crosshair and glowing dot along the exact curve with a 460/34 spring while updating the tabular-nums headline metric and semantic delta badge (with invertDelta support for latency/error metrics). Support controlled/uncontrolled activeIndex and prefers-reduced-motion.`,
  props: [
    {
      name: "title",
      type: "string",
      description: {
        zh: "卡片顶部的指标名称。",
        en: "Metric heading displayed at the top of the card.",
      },
    },
    {
      name: "data",
      type: "readonly SparklineDatum[]",
      description: {
        zh: "按时间排序的数据点数组，每项包含 label 与 numeric value。",
        en: "Ordered array of data points with label and numeric value.",
      },
    },
    {
      name: "periodLabel",
      type: "string",
      description: {
        zh: "未检视时显示的统计时间窗口文案（如 过去 3 小时）。",
        en: "Summary period label displayed when not scrubbing.",
      },
    },
    {
      name: "formatValue",
      type: "(value: number) => string",
      description: {
        zh: "自定义主数值格式化函数。",
        en: "Custom formatter for the headline numeric value.",
      },
    },
    {
      name: "unit",
      type: "string",
      description: {
        zh: "数值右侧附加的等宽单位（如 tok/s、ms、%）。",
        en: "Optional monospace unit suffix shown beside the value.",
      },
    },
    {
      name: "invertDelta",
      type: "boolean",
      defaultValue: "false",
      description: {
        zh: "设为 true 时，数值下降显示绿色正向语义（适用于延迟、错误率）。",
        en: "When true, negative changes display favorable green styling (ideal for latency or error rate).",
      },
    },
    {
      name: "activeIndex",
      type: "number | null",
      description: {
        zh: "受控模式下当前检视的数据点索引。",
        en: "Controlled index of the currently scrubbed data point.",
      },
    },
    {
      name: "defaultActiveIndex",
      type: "number | null",
      defaultValue: "null",
      description: {
        zh: "非受控模式的初始检视索引。",
        en: "Initial active point index for uncontrolled mode.",
      },
    },
    {
      name: "onActiveIndexChange",
      type: "(index: number | null) => void",
      description: {
        zh: "指针或键盘切换检视数据点时触发的回调。",
        en: "Callback fired whenever the active scrubbed index changes.",
      },
    },
    {
      name: "chartHeight",
      type: "number",
      defaultValue: "96",
      description: {
        zh: "微折线 SVG 区域高度（像素）。",
        en: "Height of the sparkline SVG viewport in pixels.",
      },
    },
  ],
  discovery: {
    category: "overlays",
    useCases: [
      "AI 推理吞吐速率与首字延迟实时遥测卡",
      "仪表盘核心指标趋势与逐点回放检视",
      "AI token throughput and P95 latency telemetry card",
      "Dashboard KPI stat card with interactive point scrubbing",
    ],
    searchTerms: [
      "sparkline",
      "stat card",
      "metric card",
      "telemetry",
      "chart",
      "crosshair",
      "scrub",
      "kpi",
      "折线图",
      "微折线",
      "指标卡",
      "数据遥测",
      "趋势卡片",
      "准星交互",
    ],
    visualTags: ["neutral", "telemetry", "svg-chart", "monochrome", "dark-light"],
    interactions: [
      "pointer-scrub",
      "keyboard-scrub",
      "spring-crosshair",
      "live-update",
      "reduced-motion",
    ],
    caveat:
      "面向单序列等间隔趋势展示，不含纵轴刻度或双轴对比；增减百分比默认相对序列首点计算。 Designed for single-series evenly spaced telemetry without y-axis ticks; percentage delta compares the active or latest point against the first datum.",
  },
  stageHeight: 380,
  featured: true,
};
