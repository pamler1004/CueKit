import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "thinking-pill",
  componentName: "ThinkingPill",
  category: "ai-feedback",
  name: {
    zh: "AI 思考状态胶囊",
    en: "Thinking Pill",
  },
  description: {
    zh: "在思考、检索、调用工具与完成态之间平滑形变的动态状态胶囊，自带呼吸光点、文字扫光与实时计时。",
    en: "A layout-morphing status pill for AI agents that transitions smoothly across thinking, searching, tool-calling, done, and error states.",
  },
  dependencies: ["motion", "lucide-react"],
  usage: `import { ThinkingPill } from "@/components/cuekit/thinking-pill";

export function Example() {
  return (
    <ThinkingPill
      state="thinking"
      label="正在拆解页面交互结构..."
      elapsedSeconds={2.4}
    />
  );
}`,
  recreationPrompt: `Create a standalone React + Tailwind CSS v4 + Motion component named ThinkingPill.
Requirements:
- Supports states: "idle" | "thinking" | "searching" | "tool" | "done" | "error".
- Uses Framer Motion layout spring (stiffness 420, damping 32) so pill width morphs smoothly when label or state changes.
- Active states render a subtle 3-dot breathing wave or animated icon plus a soft text shimmer effect; completed/error states settle calmly.
- Honors prefers-reduced-motion via useReducedMotion().
- Uses semantic neutral tokens (bg-card, border-border, text-foreground, text-muted-foreground) so it blends natively into light and dark apps.`,
  props: [
    {
      name: "state",
      type: '"idle" | "thinking" | "searching" | "tool" | "done" | "error"',
      defaultValue: '"thinking"',
      description: { zh: "当前 Agent 运行状态", en: "Current agent execution state" },
    },
    {
      name: "label",
      type: "string",
      description: { zh: "胶囊内显示的状态文案，不传时按 state 自动填充", en: "Custom status label; defaults based on state" },
    },
    {
      name: "elapsedSeconds",
      type: "number",
      description: { zh: "可选耗时显示（秒），如 1.8", en: "Optional elapsed duration in seconds" },
    },
    {
      name: "onClick",
      type: "() => void",
      description: { zh: "点击胶囊时的回调（常用于展开推理轨迹）", en: "Optional click handler (e.g., to toggle trace details)" },
    },
    {
      name: "className",
      type: "string",
      description: { zh: "自定义外层类名", en: "Additional wrapper classes" },
    },
    {
      name: "labels",
      type: "Partial<Record<ThinkingState, string>>",
      description: { zh: "按状态覆盖内置默认文案（内置为中文），用于多语言；单个实例仍以 label 为准", en: "Per-state overrides for the built-in default copy (Chinese) — use for localization; `label` still wins per instance" },
    },
  ],
  discovery: {
    category: "feedback",
    useCases: [
      "AI 对话中的思考与等待状态反馈",
      "Agent 执行阶段指示胶囊（思考/搜索/调工具/完成）",
      "AI agent thinking and tool-calling status pill with smooth width morphing",
    ],
    searchTerms: [
      "thinking",
      "pill",
      "status",
      "loading",
      "agent",
      "ai",
      "indicator",
      "思考",
      "状态",
      "胶囊",
      "等待",
      "加载",
      "反馈",
      "推理",
    ],
    visualTags: ["minimal", "pill", "spring", "shimmer", "neutral", "dark-light"],
    interactions: ["click", "layout-morph", "state-transition", "reduced-motion"],
    caveat: "纯 UI 状态展示组件，不内置真实模型请求；耗时统计需由宿主传入或结合流式生命周期计算。",
  },
  stageHeight: 340,
  featured: true,
};
