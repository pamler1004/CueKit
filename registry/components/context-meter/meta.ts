import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "context-meter",
  componentName: "ContextMeter",
  category: "ai-workflow",
  name: {
    zh: "上下文窗口容量仪",
    en: "Context Meter",
  },
  description: {
    zh: "精密分段式上下文 Token 容量仪：系统 / 对话 / 文件 / 工具四段用量以弹簧平滑过渡，悬停或方向键查看逐段精确数值与占比，超过 80% / 92% 阈值时给出琥珀 / 玫瑰语义提醒。",
    en: "A precision segmented context-window meter: System / Conversation / Files / Tools usage glides with spring easing, hover or arrow keys reveal an exact token breakdown, and crossing the 80% / 92% thresholds raises an amber / rose warning.",
  },
  dependencies: ["motion", "lucide-react"],
  usage: `import { ContextMeter } from "@/components/cuekit/context-meter";

export function Example() {
  return (
    <ContextMeter
      title="Context window"
      unit="tokens"
      capacity={128_000}
      segments={[
        { key: "system", label: "System", tokens: 9_140 },
        { key: "conversation", label: "Conversation", tokens: 41_208 },
        { key: "files", label: "Files", tokens: 12_640 },
        { key: "tools", label: "Tools", tokens: 5_412 },
      ]}
    />
  );
}`,
  recreationPrompt: `Create a standalone React + Tailwind CSS v4 + Motion component named ContextMeter.
Requirements:
- Rounded-2xl neutral card (bg-card, border-border) with an optional title, a percentage readout, and a large tabular-nums total such as "68.4k / 128k".
- A pill-shaped track split into ordered segments whose left/width animate with a spring (stiffness 440, damping 33). Segments default to neutral opacity tiers of foreground; an optional tone maps to sky / amber / emerald / rose.
- Hovering or focusing a segment (or its legend item) dims the other segments and shows a tooltip anchored above that segment with label, percentage, and exact token count in tabular-nums. The tooltip is clamped inside the track.
- Threshold ticks at warnAt (0.8) and criticalAt (0.92). Above them the readout turns amber / rose and the excess portion of the track is tinted.
- Supports controlled (value + onValueChange) and uncontrolled (defaultValue) active state, arrow-key / Home / End / Escape navigation, aria-labels, and prefers-reduced-motion.`,
  props: [
    {
      name: "segments",
      type: "ContextMeterSegment[]",
      description: {
        zh: "有序分段列表，每项包含 key、label、tokens 与可选 tone",
        en: "Ordered segments, each with key, label, tokens, and an optional tone",
      },
    },
    {
      name: "capacity",
      type: "number",
      description: { zh: "上下文窗口总容量（token 数）", en: "Total context-window size in tokens" },
    },
    {
      name: "warnAt",
      type: "number",
      defaultValue: "0.8",
      description: { zh: "触发琥珀提醒的用量比例", en: "Usage ratio that triggers the amber warning" },
    },
    {
      name: "criticalAt",
      type: "number",
      defaultValue: "0.92",
      description: { zh: "触发玫瑰提醒的用量比例", en: "Usage ratio that triggers the rose warning" },
    },
    {
      name: "unit",
      type: "string",
      defaultValue: '"tokens"',
      description: { zh: "总数与浮层中的单位文案", en: "Unit label shown next to totals and in the tooltip" },
    },
    {
      name: "title",
      type: "string",
      description: { zh: "卡片左上角标题，同时作为无障碍分组名称", en: "Card heading, also used as the accessible group name" },
    },
    {
      name: "value",
      type: "string | null",
      description: { zh: "受控的当前激活分段 key", en: "Controlled active segment key" },
    },
    {
      name: "defaultValue",
      type: "string | null",
      defaultValue: "null",
      description: { zh: "非受控模式下的初始激活分段", en: "Initial active segment in uncontrolled mode" },
    },
    {
      name: "onValueChange",
      type: "(key: string | null) => void",
      description: { zh: "悬停、聚焦、失焦或方向键切换分段时的回调", en: "Fired when the active segment changes via hover, focus, blur, or arrow keys" },
    },
  ],
  discovery: {
    category: "workflow",
    useCases: [
      "Agent 对话侧栏展示上下文窗口剩余容量与各类 Token 占比",
      "编码助手提示「上下文即将用满，建议压缩或开新会话」",
      "用量监控面板中按系统提示 / 对话 / 文件 / 工具拆分的 Token 仪表",
      "Context-window usage gauge for AI chat or coding agents with per-segment token breakdown",
      "Threshold-aware capacity meter that warns before the model context overflows",
    ],
    searchTerms: [
      "context",
      "context window",
      "tokens",
      "token usage",
      "capacity",
      "meter",
      "gauge",
      "usage",
      "segmented",
      "stacked bar",
      "threshold",
      "budget",
      "clamp",
      "compaction",
      "上下文",
      "上下文窗口",
      "容量",
      "用量",
      "Token",
      "仪表",
      "分段",
      "占比",
      "阈值",
      "剩余",
    ],
    visualTags: ["minimal", "meter", "data", "tooltip", "monospace", "neutral", "dark-light"],
    interactions: ["hover", "focus", "keyboard", "tooltip", "controlled", "uncontrolled", "reduced-motion"],
    caveat: "仅负责可视化，不计算 Token：分段数值与容量需由调用方提供并保持单位一致。分段建议不超过 6 段，过窄的分段在轨道上几乎不可见但仍可悬停。",
  },
  stageHeight: 400,
};
