import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "agent-timeline",
  componentName: "AgentTimeline",
  category: "ai-workflow",
  name: { zh: "Agent 执行时间线", en: "Agent Execution Timeline" },
  description: {
    zh: "用细线串起 Agent 执行计划、当前步骤、并行子任务和逐项延迟。展开步骤可查看每条分支的进度。",
    en: "A vertical execution trace with a running-step pulse, expandable parallel tasks, and per-step timings.",
  },
  dependencies: ["motion", "lucide-react"],
  usage: `import { AgentTimeline } from "@/components/cuekit/agent-timeline";

<AgentTimeline
  defaultValue={["retrieve"]}
  steps={[
    { id: "plan", title: "Plan the request", status: "completed", latencyMs: 184 },
    {
      id: "retrieve", title: "Retrieve references", status: "running",
      branches: [
        { id: "handbook", title: "Search handbook", status: "completed", latencyMs: 478 },
        { id: "notes", title: "Find release notes", status: "running" },
      ],
    },
  ]}
/>`,
  recreationPrompt: "Build an ordered execution timeline in React + Tailwind v4. Draw hairline rails behind state markers. Animate a restrained pulse on running markers only while visible and motion is allowed. Add semantic disclosure buttons for parallel branches with keyboard navigation and height/opacity transitions, align latency with monospaced tabular figures, and expose controlled or local expansion.",
  props: [
    { name: "steps", type: "readonly AgentStep[]", description: { zh: "按执行顺序排列的步骤，包含 id、标题、状态，以及可选毫秒耗时和一层并行任务。", en: "Ordered steps with ID, title, status, optional latency in milliseconds, and one optional level of parallel tasks." } },
    { name: "value", type: "readonly string[]", description: { zh: "受控的展开步骤 ID 列表。", en: "Controlled IDs of expanded steps." } },
    { name: "defaultValue", type: "readonly string[]", defaultValue: "[]", description: { zh: "初始展开的步骤。", en: "Initially expanded steps in uncontrolled mode." } },
    { name: "onValueChange", type: "(expandedStepIds: readonly string[]) => void", description: { zh: "请求展开或折叠某步时报告新的 ID 列表。", en: "Receives the next expanded ID list after a disclosure change." } },
    { name: "label", type: "string", defaultValue: '"Agent execution"', description: { zh: "时间线的显示标题与区域名称。", en: "Visible timeline heading and accessible region name." } },
    { name: "statusLabels", type: "Partial<Record<AgentStepStatus, string>>", description: { zh: "替换状态的读屏名称。", en: "Overrides the screen reader labels for step statuses." } },
    { name: "formatBranchCount", type: "(count: number) => string", description: { zh: "自定义并行任务数的文案。", en: "Formats the visible parallel-task count." } },
  ],
  discovery: {
    category: "workflow",
    useCases: ["查看 Agent 推理工作流的工具执行情况", "追踪并行检索与响应耗时", "Inspect a multi-step agent run", "Show parallel tool activity in a chat"],
    searchTerms: ["agent timeline", "execution trace", "agent plan", "workflow steps", "parallel tool calls", "latency timeline", "agent run", "执行时间线", "智能体步骤", "工作流轨迹", "并行任务", "工具耗时", "步骤展开"],
    visualTags: ["neutral", "hairline", "status-pulse", "monospace", "dark-light"],
    interactions: ["expand", "collapse", "keyboard", "reduced-motion"],
    caveat: "The host supplies execution states and timings. Branches represent a single level of parallel subtasks. Replay is provided by the demo.",
  },
  stageHeight: 390,
};
