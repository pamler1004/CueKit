import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "tool-approval-bar",
  componentName: "ToolApprovalBar",
  category: "ai-workflow",
  name: {
    zh: "工具授权审批条",
    en: "Tool Approval Bar",
  },
  description: {
    zh: "AI Agent 高危工具调用的权限审批卡片：工具名、风险等级徽章、等宽命令预览与可折叠参数，三键决策后原地形变为带时间戳的审计状态条。",
    en: "A permission prompt for AI agent tool calls: tool name, risk badge, monospace command preview and collapsible params, with a three-way decision bar that morphs in place into a timestamped audit pill.",
  },
  dependencies: ["motion", "lucide-react"],
  usage: `import { ToolApprovalBar } from "@/components/cuekit/tool-approval-bar";

export function Example() {
  return (
    <ToolApprovalBar
      name="db_migrate"
      risk="high"
      command="db migrate --to 2026_12_28_memory_index"
      params={{ target: "2026_12_28_memory_index", dryRun: false }}
      warning="Writes to the production database."
      onDecisionChange={(decision) => console.log(decision)}
    />
  );
}`,
  recreationPrompt: `Create a standalone React + Tailwind CSS v4 + Motion component named ToolApprovalBar.
Requirements:
- Neutral card (bg-card, hairline border) with a tool icon, monospace tool name, a risk pill (low emerald / medium amber / rose high) and a recessed monospace command preview.
- Optional collapsible JSON parameter panel animated by measured height; close about 35% faster than it opens.
- Three-way footer on a tonal track: Deny (Esc), Allow once (Enter), Always allow (A). Keyboard shortcuts work while the card has focus; Enter on a focused button keeps its native meaning.
- On decision the footer morphs into an audit pill (decision + tabular timestamp). Only the solid fill is shared via layoutId so text is never scaled.
- Controlled/uncontrolled decision, labels override, prefers-reduced-motion, full focus handling and ARIA.`,
  props: [
    {
      name: "name",
      type: "string",
      description: { zh: "工具名，如 bash、write_file、db_migrate（已知名称自动配图标）", en: "Tool name; well-known names get an icon" },
    },
    {
      name: "risk",
      type: '"low" | "medium" | "high"',
      defaultValue: '"medium"',
      description: { zh: "风险等级，驱动徽章颜色", en: "Risk level driving the badge color" },
    },
    {
      name: "command",
      type: "string",
      description: { zh: "等宽展示的命令或载荷预览", en: "Monospace command or payload preview" },
    },
    {
      name: "params",
      type: "unknown",
      description: { zh: "可折叠参数面板中的结构化参数（自动 JSON 格式化）", en: "Structured parameters shown in the collapsible panel" },
    },
    {
      name: "warning",
      type: "string",
      description: { zh: "破坏性操作的单行后果提示", en: "One-line consequence note for destructive calls" },
    },
    {
      name: "decision",
      type: "ToolApprovalDecision",
      description: { zh: "受控决策；省略则组件自管状态", en: "Controlled decision; omit for uncontrolled use" },
    },
    {
      name: "defaultDecision",
      type: "ToolApprovalDecision",
      defaultValue: '"pending"',
      description: { zh: "非受控模式的初始决策", en: "Initial decision in uncontrolled mode" },
    },
    {
      name: "onDecisionChange",
      type: "(decision: ToolApprovalDecision) => void",
      description: { zh: "用户做出或重置决策时触发", en: "Fires when the user decides or resets" },
    },
    {
      name: "decidedAt",
      type: "number | Date",
      description: { zh: "审计时间戳；省略时由组件自动记录", en: "Audit timestamp; stamped automatically when omitted" },
    },
    {
      name: "defaultOpen",
      type: "boolean",
      defaultValue: "false",
      description: { zh: "是否默认展开参数面板", en: "Open the parameter panel on mount" },
    },
    {
      name: "onReset",
      type: "() => void",
      description: { zh: "提供后在审计条上显示撤销/重置按钮并接收点击", en: "Shows the undo/reset control on the audit pill and receives its clicks" },
    },
    {
      name: "labels",
      type: "Partial<ToolApprovalBarLabels>",
      description: { zh: "覆盖全部界面文案（内置为中文）", en: "Overrides all UI copy (built-in copy is Chinese)" },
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
      "Agent 执行 shell、写文件或数据库迁移前请用户授权",
      "审批卡片内查看命令与参数后一键允许或拒绝",
      "把授权结果与时间戳留在会话里作为审计记录",
      "Ask for consent before an agent runs a tool",
      "Review a command and its params, then allow or deny",
    ],
    searchTerms: [
      "tool approval",
      "permission prompt",
      "consent",
      "allow once",
      "always allow",
      "deny",
      "risk badge",
      "human in the loop",
      "audit",
      "agent",
      "工具授权",
      "权限审批",
      "人工确认",
      "允许一次",
      "始终允许",
      "拒绝",
      "风险等级",
      "审计",
      "高危操作",
    ],
    visualTags: ["neutral", "card", "monospace", "morph", "minimal", "dark-light"],
    interactions: ["click", "keyboard-shortcut", "escape", "enter", "expand", "collapse", "undo", "reduced-motion"],
    caveat: "组件只负责采集决策，不执行也不拦截任何工具调用；真实权限校验与审计落库需由调用方在 onDecisionChange 中完成。焦点在卡片内时 Esc / Enter / A 为全局快捷键。",
  },
  stageHeight: 340,
};
