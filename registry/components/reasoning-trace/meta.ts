import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "reasoning-trace",
  componentName: "ReasoningTrace",
  category: "ai-feedback",
  name: {
    zh: "推理轨迹折叠卡",
    en: "Reasoning Trace",
  },
  description: {
    zh: "可丝滑展开与收起的 AI 思维链面板，带步骤时间轴、流式高亮、单步耗时与完成后自动折叠提示。",
    en: "A spring-animated collapsible reasoning trace panel with step timeline, active pulse, duration badges, and clean keyboard accessibility.",
  },
  dependencies: ["motion", "lucide-react"],
  usage: `import { ReasoningTrace } from "@/components/cuekit/reasoning-trace";

export function Example() {
  return (
    <ReasoningTrace
      status="streaming"
      durationSeconds={3.2}
      steps={[
        { id: "1", title: "解析用户意图", detail: "定位目标框架为 React 19 + Tailwind v4", status: "done", duration: "0.4s" },
        { id: "2", title: "匹配候选组件", detail: "检索到 2 个高契合度的反馈组件", status: "active" },
      ]}
    />
  );
}`,
  recreationPrompt: `Create a standalone React + Tailwind CSS v4 + Motion component named ReasoningTrace.
Requirements:
- Header button toggles expanded/collapsed state with a rotating chevron, summary title, status indicator, and total duration badge.
- Expanded body uses AnimatePresence height spring animation (no layout jump) and renders a vertical step timeline with left rail, per-step status icon (done/active/pending), optional detail snippet, and duration tag.
- Supports controlled or uncontrolled open state, plus prefers-reduced-motion.
- Neutral gallery styling using semantic tokens (bg-card, border-border, text-foreground, text-muted-foreground).`,
  props: [
    {
      name: "steps",
      type: "ReasoningStep[]",
      description: { zh: "推理步骤列表（id、title、detail、status、duration）", en: "Ordered list of reasoning steps" },
    },
    {
      name: "status",
      type: '"streaming" | "done"',
      defaultValue: '"done"',
      description: { zh: "整体推理状态，控制标题扫光与脉冲点", en: "Overall reasoning status" },
    },
    {
      name: "durationSeconds",
      type: "number",
      description: { zh: "总思考耗时（秒）", en: "Total elapsed thinking time in seconds" },
    },
    {
      name: "defaultOpen",
      type: "boolean",
      defaultValue: "true",
      description: { zh: "非受控模式下是否默认展开", en: "Initial open state when uncontrolled" },
    },
    {
      name: "title",
      type: "string",
      description: { zh: "自定义折叠栏标题", en: "Optional custom header title" },
    },
    {
      name: "labels",
      type: "{ streaming?: (done, total) => string; done?: (total) => string }",
      description: { zh: "覆盖内置标题文案（内置为中文），传入已完成数与总数", en: "Overrides the built-in heading copy (Chinese); receives finished and total step counts" },
    },
  ],
  discovery: {
    category: "feedback",
    useCases: [
      "展示大模型深度思考过程（Chain-of-Thought）",
      "可折叠的多步骤 Agent 规划与推理轨迹",
      "Collapsible AI reasoning trace with live streaming step timeline",
    ],
    searchTerms: [
      "reasoning",
      "trace",
      "cot",
      "chain of thought",
      "thinking",
      "accordion",
      "steps",
      "推理",
      "思维链",
      "思考过程",
      "折叠",
      "轨迹",
      "步骤",
    ],
    visualTags: ["minimal", "card", "accordion", "timeline", "spring", "neutral"],
    interactions: ["click", "expand", "collapse", "keyboard", "reduced-motion"],
    caveat: "需要由宿主按流式事件增量传入 steps 数组；超长文本建议在 detail 中截断或外层配合滚动容器。",
  },
  stageHeight: 380,
  featured: true,
};
