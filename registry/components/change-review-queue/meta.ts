import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "change-review-queue",
  componentName: "ChangeReviewQueue",
  category: "ai-workflow",
  name: { zh: "修改审阅队列", en: "Change Review Queue" },
  description: {
    zh: "按建议逐条审阅 Agent 的多文件改动，保留每条决定，再统一应用已采纳的修改。",
    en: "Review proposed changes one at a time, keep each decision, and apply the accepted set together.",
  },
  dependencies: ["lucide-react"],
  usage: `import { ChangeReviewQueue } from "@/components/cuekit/change-review-queue";

<ChangeReviewQueue
  title="Proposed edits"
  changes={[{
    id: "fix-focus",
    path: "src/catalog.tsx",
    title: "Restore keyboard focus",
    summary: "Move focus back to the filter after clearing the search.",
  }]}
  onApply={(acceptedIds) => applyChanges(acceptedIds)}
/>`,
  recreationPrompt: "Build a neutral React/Tailwind queue for reviewing proposed edits. Show the current path, title, and rationale with previous/next navigation. Support reversible accept and skip decisions, count reviewed changes, and pass accepted IDs to an explicit Apply action. Use native buttons with accessible labels and controlled or default decision state.",
  props: [
    { name: "title", type: "string", description: { zh: "审阅队列标题", en: "Review queue title" } },
    { name: "changes", type: "readonly ReviewChange[]", description: { zh: "稳定的修改 ID、路径、标题与摘要", en: "Stable change IDs, paths, titles, and summaries" } },
    { name: "value / defaultValue", type: "ReviewDecisions", description: { zh: "受控或初始决定映射", en: "Controlled or initial decision map" } },
    { name: "onValueChange", type: "(decisions: ReviewDecisions) => void", description: { zh: "逐条决定变化时触发", en: "Called when an individual decision changes" } },
    { name: "onApply", type: "(acceptedIds: string[]) => void", description: { zh: "显式应用时提交当前已采纳的修改 ID", en: "Emits current accepted IDs when Apply is pressed" } },
    { name: "labels", type: "Partial<ReviewQueueLabels>", description: { zh: "覆盖英文默认操作和状态文案", en: "Override default English actions and status labels" } },
  ],
  discovery: {
    category: "workflow",
    useCases: ["逐条审阅 AI 建议后批量应用", "Approve selected proposed edits across several files"],
    searchTerms: ["修改审阅", "批量采纳", "多文件修改", "审批队列", "change review", "review queue", "accept changes", "apply edits", "review suggestions"],
    visualTags: ["neutral", "card", "review", "dark-light"],
    interactions: ["previous-next", "accept", "dismiss", "apply"],
    caveat: "This queue manages review decisions. It does not render diffs, mutate files, or confirm that edits were applied.",
  },
  stageHeight: 350,
};
