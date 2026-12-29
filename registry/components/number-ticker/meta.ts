import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "number-ticker",
  componentName: "NumberTicker",
  category: "controls",
  name: { zh: "机械数字滚轮", en: "Number Ticker" },
  description: {
    zh: "按数位纵向滚动的等宽数字，随数值增减改变方向，可显示千分位、固定小数和单位。",
    en: "A tabular display with independent vertical reels that follow the direction of change, with grouping, fixed decimals and units.",
  },
  dependencies: ["motion"],
  usage: `import { NumberTicker } from "@/components/cuekit/number-ticker";

export function Example() {
  return (
    <NumberTicker value={12849.36} prefix="$" decimalPlaces={2} />
  );
}`,
  recreationPrompt: `Build a standalone React and Tailwind CSS v4 NumberTicker with Motion, semantic neutral theme tokens and tabular monospaced numbers.
Use constant-width digit reels anchored to the decimal point. Animate translate3d vertically in the direction of the total change, including carries and borrows. Keep grouping separators, prefix and suffix stationary. Expose a single formatted string to screen readers and stop animating offscreen.
Respect prefers-reduced-motion and release all resources on unmount.`,
  props: [
    { name: "value", type: "number", description: { zh: "要显示的数值", en: "Numeric value to display" } },
    { name: "prefix", type: "string", defaultValue: "\"\"", description: { zh: "前缀，如货币符号", en: "Text before the digits, such as a currency sign" } },
    { name: "suffix", type: "string", defaultValue: "\"\"", description: { zh: "后缀，如百分号或时间单位", en: "Text after the digits, such as % or ms" } },
    { name: "decimalPlaces", type: "number", defaultValue: "0", description: { zh: "固定小数位数，范围为 0 至 20", en: "Fixed fraction digits, clamped to 0–20" } },
    { name: "grouping", type: "boolean", defaultValue: "true", description: { zh: "使用逗号分隔千位", en: "Use comma thousands separators" } },
    { name: "className", type: "string", defaultValue: "\"\"", description: { zh: "附加样式类名", en: "Additional CSS classes" } },
  ],
  discovery: {
    category: "controls",
    useCases: ["实时收入、访问量或延迟指标", "显示带小数的涨跌百分比", "Animate dashboard totals, percentages and latency readings"],
    searchTerms: ["number ticker", "odometer", "animated counter", "rolling digits", "thousands separator", "currency", "percentage", "数字滚轮", "数字翻牌", "滚动计数器", "里程表", "金额", "千分位", "百分比", "实时指标"],
    visualTags: ["neutral", "tabular", "mechanical", "vertical", "dark-light"],
    interactions: ["value-change", "translate3d", "reduced-motion"],
    caveat: "只读展示，按美式数字格式排版，整数位数改变时总宽度会变化。 Read-only en-US formatting. The width follows the number of digits.",
  },
  stageHeight: 360,
};
