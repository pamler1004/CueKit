import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "memory-chip-vault",
  componentName: "MemoryChipVault",
  category: "ai-workflow",
  name: {
    zh: "长期记忆芯片库",
    en: "Memory Chip Vault",
  },
  description: {
    zh: "把 AI 的长期用户记忆做成一组中性芯片，按分类筛选，可暂停、回车快捷新增；遗忘后出现 4 秒撤销条，并实时统计生效数量。",
    en: "Renders an agent's long-term user memories as neutral chips with category filters, pause/resume, Enter-to-add, a 4-second undo banner after forgetting, and a live active counter.",
  },
  dependencies: ["motion", "lucide-react"],
  usage: `import { MemoryChipVault } from "@/components/cuekit/memory-chip-vault";

export function Example() {
  return (
    <MemoryChipVault
      defaultMemories={[
        { id: "m1", category: "偏好", text: "偏好 OKLCH 中性色板" },
        { id: "m2", category: "工作流", text: "主力技术栈 React 19 + Tailwind v4" },
      ]}
      onForget={(id) => deleteMemory(id)}
    />
  );
}`,
  recreationPrompt: `Create a standalone React + Tailwind CSS v4 + Motion component named MemoryChipVault.
Requirements:
- Neutral card (bg-card, hairline border) with a title, a font-mono tabular-nums active counter ("3/4 生效") and category filter chips (soft neutral idle, bg-foreground/text-background active).
- Memories render as single-line chips on a tonal well: category label, tiny state dot, truncated text, a pause/resume switch and a forget button that appears on hover or keyboard focus. Paused chips turn hollow and dim.
- Chips reposition with layout="position" (translate only, no text scaling) and collapse on exit.
- Quick-add input at the bottom: Enter trims and saves, new memories inherit the active category.
- Forgetting removes the chip immediately and shows an inverted neutral undo banner with a linear 4s hairline countdown; Undo restores the memory at its original index. The countdown timer is effect-bound and cleaned up.
- Controlled/uncontrolled memories and category, labels override, prefers-reduced-motion and ARIA.`,
  props: [
    {
      name: "memories",
      type: "readonly MemoryItem[]",
      description: { zh: "受控记忆列表（id、文本、分类、可选 active/paused 状态）；省略则组件自管", en: "Controlled memories; omit to let the vault manage its own list" },
    },
    {
      name: "defaultMemories",
      type: "readonly MemoryItem[]",
      description: { zh: "非受控模式的初始记忆", en: "Initial memories in uncontrolled mode" },
    },
    {
      name: "onMemoriesChange",
      type: "(memories: MemoryItem[]) => void",
      description: { zh: "暂停、新增、遗忘与撤销后的完整列表", en: "Full list after a toggle, add, forget or undo" },
    },
    {
      name: "onForget",
      type: "(id: string) => void",
      description: { zh: "撤销窗口到期、记忆被真正移除时触发", en: "Fires once the undo window lapses without a restore" },
    },
    {
      name: "onAdd",
      type: "(memory: MemoryItem) => void",
      description: { zh: "快捷输入新增一条记忆时触发", en: "Fires when a memory is added through the input" },
    },
    {
      name: "categories",
      type: "readonly string[]",
      description: { zh: "筛选标签顺序；省略时按记忆自动归类", en: "Filter tab order; derived from memories when omitted" },
    },
    {
      name: "category",
      type: "string | null",
      description: { zh: "受控的当前分类，null 表示全部", en: "Controlled active filter; null shows all" },
    },
    {
      name: "defaultCategory",
      type: "string | null",
      defaultValue: "null",
      description: { zh: "非受控模式的初始分类", en: "Initial filter in uncontrolled mode" },
    },
    {
      name: "onCategoryChange",
      type: "(category: string | null) => void",
      description: { zh: "切换分类时触发", en: "Fires when the filter changes" },
    },
    {
      name: "defaultAddCategory",
      type: "string",
      description: { zh: "新增记忆的归类；默认取当前筛选，其次第一个分类", en: "Category for added memories; defaults to the active filter" },
    },
    {
      name: "recoveryMs",
      type: "number",
      defaultValue: "4000",
      description: { zh: "遗忘后可撤销的时长（毫秒）", en: "How long the undo banner stays, in milliseconds" },
    },
    {
      name: "labels",
      type: "Partial<MemoryChipVaultLabels>",
      description: { zh: "覆盖标题、计数、分类、撤销条等文案（内置为中文）", en: "Overrides title, counter, banner and control copy (built-in copy is Chinese)" },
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
      "在 AI 助手设置页管理长期记忆的开关与增删",
      "按偏好、工作流、项目分组浏览 Agent 记住的上下文",
      "删除记忆前给出可撤销的缓冲时间",
      "Let users review what an assistant remembers about them",
      "Pause a memory without deleting it",
    ],
    searchTerms: [
      "memory",
      "long-term memory",
      "user memory",
      "chips",
      "chip list",
      "preferences",
      "pause memory",
      "forget",
      "undo",
      "soft delete",
      "category filter",
      "agent settings",
      "记忆",
      "长期记忆",
      "记忆芯片",
      "用户偏好",
      "暂停记忆",
      "遗忘",
      "撤销",
      "分类筛选",
    ],
    visualTags: ["neutral", "chips", "inline", "filter", "dark-light"],
    interactions: ["click", "filter", "toggle", "inline-add", "enter", "remove", "undo", "countdown", "reduced-motion"],
    caveat: "组件不读写任何存储：所有变更通过 onMemoriesChange 同步给调用方，onForget 仅在撤销窗口到期且组件仍挂载时触发。同一时间只有一条记忆处于可撤销状态，再次遗忘会立即提交上一条。",
  },
  stageHeight: 360,
};
