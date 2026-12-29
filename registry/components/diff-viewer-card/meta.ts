import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "diff-viewer-card",
  componentName: "DiffViewerCard",
  category: "ai-workflow",
  name: {
    zh: "AI 代码改动卡片",
    en: "Diff Viewer Card",
  },
  description: {
    zh: "专为 AI 编程助手设计的代码变更审阅卡，展示增删行数统计、等宽行号对比与带微交互反馈的一键接受 / 拒绝 / 撤销。",
    en: "A code-change review card for AI coding agents with tabular +/- counters, unified diff lines, and tactile accept, reject, and undo transitions.",
  },
  dependencies: ["motion", "lucide-react"],
  usage: `import { DiffViewerCard } from "@/components/cuekit/diff-viewer-card";

export function Example() {
  return (
    <DiffViewerCard
      filePath="src/lib/motion.ts"
      lines={[
        { type: "context", oldLine: 12, newLine: 12, content: "export const SPRING = {" },
        { type: "remove", oldLine: 13, content: "  stiffness: 280, damping: 20," },
        { type: "add", newLine: 13, content: "  stiffness: 440, damping: 32," },
        { type: "context", oldLine: 14, newLine: 14, content: "};" },
      ]}
      onAccept={() => console.log("accepted")}
      onReject={() => console.log("rejected")}
    />
  );
}`,
  recreationPrompt: `Create a standalone React + Tailwind CSS v4 + Motion component named DiffViewerCard strictly following CueKit's Design Constitution.
Requirements:
- Header shows file icon, monospace filePath, tabular +N / -M counters (emerald/rose semantic tints), and decision status pill.
- Body renders unified diff rows with tabular old/new line numbers, subtle emerald tint for additions and subtle rose tint for deletions (works cleanly in both light and dark themes).
- Footer action bar provides Reject and Accept buttons (>= h-8 px-3.5 text-[13px]) that morph smoothly via AnimatePresence into a settled status banner ("已应用变更" / "已忽略变更") with a one-click Undo button.
- Supports controlled (decision + onDecisionChange) or uncontrolled mode, plus collapsible preview and prefers-reduced-motion.`,
  props: [
    {
      name: "filePath",
      type: "string",
      description: { zh: "变更文件路径", en: "Path of the modified file" },
    },
    {
      name: "lines",
      type: "DiffLine[]",
      description: { zh: "统一 Diff 行列表（context / add / remove）", en: "Unified diff line entries" },
    },
    {
      name: "decision",
      type: '"pending" | "accepted" | "rejected"',
      description: { zh: "受控审阅状态", en: "Controlled review decision state" },
    },
    {
      name: "onAccept",
      type: "() => void",
      description: { zh: "点击接受改动回调", en: "Fired when the user accepts the diff" },
    },
    {
      name: "onReject",
      type: "() => void",
      description: { zh: "点击拒绝改动回调", en: "Fired when the user rejects the diff" },
    },
    {
      name: "onUndo",
      type: "() => void",
      description: { zh: "点击撤销回到待审阅状态的回调", en: "Fired when undoing a decision" },
    },
    {
      name: "labels",
      type: "Partial<DiffViewerLabels>",
      description: { zh: "覆盖底栏审阅、接受、拒绝与撤销文案（内置为中文）", en: "Overrides footer review, accept, reject and undo copy (built-in copy is Chinese)" },
    },
  ],
  discovery: {
    category: "workflow",
    useCases: [
      "AI 编程工具中的单文件补丁审阅与一键接受/拒绝",
      "代码生成助手内嵌的轻量 Diff 变更对比卡片",
      "AI coding agent patch review card with accept, reject, and undo micro-interactions",
    ],
    searchTerms: [
      "diff",
      "patch",
      "code review",
      "accept",
      "reject",
      "git",
      "changes",
      "代码改动",
      "对比",
      "差异",
      "补丁",
      "接受",
      "拒绝",
      "审阅",
    ],
    visualTags: ["minimal", "card", "monospace", "diff", "neutral", "dark-light"],
    interactions: ["click", "accept", "reject", "undo", "reduced-motion"],
    caveat: "适用于单文件局部补丁预览（建议 40 行以内）；超大型多文件 Diff 请配合虚拟滚动或完整编辑器组件。",
  },
  stageHeight: 380,
  featured: true,
};
