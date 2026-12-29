import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "agent-plan-card",
  componentName: "AgentPlanCard",
  category: "ai-workflow",
  name: {
    zh: "Agent 任务计划卡",
    en: "Agent Plan Card",
  },
  description: {
    zh: "AI 执行前的任务计划卡：编号步骤可勾选、移除与就地新增，批准后按序执行，带脉冲状态点、实测耗时与 tabular 计时器，完成后可一键重置。",
    en: "A pre-execution plan card for AI agents: numbered steps you can check, remove or add inline, then approve to run them in sequence with a pulsing status dot, measured timings and a tabular clock.",
  },
  dependencies: ["motion", "lucide-react"],
  usage: `import { AgentPlanCard } from "@/components/cuekit/agent-plan-card";

export function Example() {
  return (
    <AgentPlanCard
      title="Refactor the settings form"
      defaultSteps={[
        { id: "s1", title: "Read the current form", tool: "read_file", duration: "2s" },
        { id: "s2", title: "Split into field components", tool: "write_file", duration: "6s" },
        { id: "s3", title: "Add validation tests", tool: "bash", enabled: false },
      ]}
      onPhaseChange={(phase) => console.log(phase)}
      labels={{ approve: "Approve & Run" }}
    />
  );
}`,
  recreationPrompt: `Create a standalone React + Tailwind CSS v4 + Motion component named AgentPlanCard.
Requirements:
- Neutral card with title, a phase pill (draft / running / done) and a recessed list of numbered steps; numbers, durations and the clock are font-mono tabular-nums.
- Draft: each step is a checkbox (unchecked steps are skipped), can be removed and new steps can be added inline (Enter saves, Escape cancels). List rows collapse and reposition smoothly without scaling text.
- Approve & Run starts a single requestAnimationFrame loop: done steps get a check, the active step a pulsing dot, a top progress rail is painted via transform only, and a live mm:ss.t clock re-renders at most ten times a second. Estimated durations are replaced by measured ones.
- Completed shows elapsed time and a Reset control. Controlled/uncontrolled steps and phase, labels override, prefers-reduced-motion, ARIA statuses and full cleanup.`,
  props: [
    {
      name: "title",
      type: "string",
      description: { zh: "计划标题，例如 Agent 即将执行的任务", en: "Plan title, e.g. the task the agent is about to run" },
    },
    {
      name: "steps",
      type: "readonly AgentPlanStep[]",
      description: { zh: "受控步骤列表（id、标题、可选工具名、预估时长、是否勾选）；省略则组件自管", en: "Controlled steps; omit to let the card manage its own list" },
    },
    {
      name: "defaultSteps",
      type: "readonly AgentPlanStep[]",
      description: { zh: "非受控模式的初始步骤", en: "Initial steps in uncontrolled mode" },
    },
    {
      name: "onStepsChange",
      type: "(steps: AgentPlanStep[]) => void",
      description: { zh: "勾选、移除或新增步骤后触发", en: "Fires after a step is toggled, removed or added" },
    },
    {
      name: "phase",
      type: '"draft" | "running" | "completed"',
      description: { zh: "受控阶段；省略则组件自管", en: "Controlled phase; omit for uncontrolled use" },
    },
    {
      name: "defaultPhase",
      type: '"draft" | "running" | "completed"',
      defaultValue: '"draft"',
      description: { zh: "非受控模式的初始阶段", en: "Initial phase in uncontrolled mode" },
    },
    {
      name: "onPhaseChange",
      type: "(phase: AgentPlanPhase) => void",
      description: { zh: "用户批准、计划完成或重置时触发", en: "Fires when the user approves, the run finishes or the plan resets" },
    },
    {
      name: "onStepStart",
      type: "(step: AgentPlanStep, index: number) => void",
      description: { zh: "某步骤开始执行时触发，可在此接入真实任务", en: "Fires when a step starts; hook real work here" },
    },
    {
      name: "onStepComplete",
      type: "(step: AgentPlanStep, index: number) => void",
      description: { zh: "某步骤执行完毕时触发", en: "Fires when a step finishes" },
    },
    {
      name: "stepDurationMs",
      type: "number",
      defaultValue: "1600",
      description: { zh: "运行时每一步的模拟时长（毫秒）", en: "Simulated duration of each step in milliseconds" },
    },
    {
      name: "labels",
      type: "Partial<AgentPlanCardLabels>",
      description: { zh: "覆盖阶段、按钮、步骤状态等文案（内置为中文）", en: "Overrides phase, button and step-status copy (built-in copy is Chinese)" },
    },
    {
      name: "className",
      type: "string",
      description: { zh: "根容器附加类名", en: "Extra class on the root" },
    },
  ],
  discovery: {
    category: "workflow",
    useCases: [
      "Agent 动手前展示分步计划，让用户勾选要执行的步骤",
      "执行过程中逐步显示进度、状态点与已用时间",
      "在计划草稿里就地增删步骤后再批准运行",
      "Show and edit an agent's task plan before it runs",
      "Track step-by-step execution with a live clock",
    ],
    searchTerms: [
      "agent plan",
      "task plan",
      "checklist",
      "todo",
      "step list",
      "approve and run",
      "human in the loop",
      "execution steps",
      "progress",
      "elapsed timer",
      "editable steps",
      "agent",
      "任务计划",
      "执行计划",
      "计划卡",
      "步骤清单",
      "批准执行",
      "勾选步骤",
      "执行进度",
      "计时",
    ],
    visualTags: ["neutral", "card", "checklist", "monospace", "progress", "dark-light"],
    interactions: ["click", "checkbox", "inline-add", "remove", "enter", "escape", "run", "reset", "reduced-motion"],
    caveat: "运行进度为按 stepDurationMs 的本地模拟，不会发起任何任务；真实执行请在 onStepStart / onStepComplete 中接入，或直接受控切换 phase。后台标签页会暂停 requestAnimationFrame，回到前台后按真实时间追赶。",
  },
  stageHeight: 380,
};
