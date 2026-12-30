import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "handoff-transfer",
  componentName: "HandoffTransfer",
  category: "ai-workflow",
  name: { zh: "任务交接传输条", en: "Handoff Transfer" },
  description: { zh: "把传输起点、接收端和可中止的进度放在同一条轨道。", en: "Track a handoff across named endpoints, with progress and explicit cancel or retry actions." },
  dependencies: ["lucide-react"],
  usage: `import { HandoffTransfer } from "@/components/cuekit/handoff-transfer";

<HandoffTransfer from="Research vault" to="Brief workspace"
  state="transferring" progress={40} onCancel={cancelTransfer} onRetry={retryTransfer}
/>`,
  recreationPrompt: "Build an accessible React and Tailwind handoff transfer. Track a handoff across named endpoints, with progress and explicit cancel or retry actions. Use neutral CueKit surface tokens and token-based focus rings in both themes. The component renders caller-supplied progress. It never sends data or infers a successful handoff.",
  props: [
    { name: "from / to", type: "string", description: { zh: "起点和接收端", en: "Source and destination labels" } },
    { name: "state", type: "\"waiting\" | \"transferring\" | \"done\" | \"failed\"", description: { zh: "由调用方控制的传输结果", en: "Host-controlled transfer state" } },
    { name: "progress", type: "number", description: { zh: "0 至 100，默认 0", en: "0 to 100, defaults to 0" } },
    { name: "onCancel / onRetry", type: "() => void", description: { zh: "执行中可取消，失败可重试", en: "Optional actions for active and failed transfers" } },
    { name: "labels", type: "Partial<HandoffTransferLabels>", description: { zh: "状态和操作文案", en: "Customize status and action labels" } },
  ],
  discovery: {
    category: "workflow",
    useCases: ["跨工作区交接", "Workspace handoffs"],
    searchTerms: ["工作区交接", "资料传送", "中途取消", "传输失败", "handoff", "transfer progress", "destination", "retry transfer"],
    visualTags: ["neutral", "dark-light", "rail"],
    interactions: ["progress", "cancel", "retry"],
    caveat: "The component renders caller-supplied progress. It never sends data or infers a successful handoff.",
  },
  stageHeight: 265,
};
