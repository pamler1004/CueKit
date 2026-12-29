import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "run-recovery-card",
  componentName: "RunRecoveryCard",
  category: "ai-feedback",
  name: { zh: "任务恢复卡", en: "Run Recovery Card" },
  description: {
    zh: "在 AI 任务中断时交代保留了什么、从哪里继续，以及何时可以重新开始。",
    en: "Show what an interrupted AI run retained and offer checkpoint recovery or a fresh start.",
  },
  dependencies: ["lucide-react"],
  usage: `import { RunRecoveryCard } from "@/components/cuekit/run-recovery-card";

<RunRecoveryCard
  title="Index documents"
  message="The search service timed out. Parsed documents are saved."
  state="failed"
  checkpoint={{ name: "Parse documents", completed: 2, total: 3 }}
  onResume={() => resumeJob(checkpointId)}
  onRestart={() => restartJob(jobId)}
/>`,
  recreationPrompt: "Build a neutral React/Tailwind recovery card for interrupted AI jobs. Show the actual saved checkpoint and progress, offer separately wired resume or restart actions, and keep pending status clear without fabricating a job outcome. Use a static icon for reduced motion.",
  props: [
    { name: "title / message", type: "string", description: { zh: "任务标题与当前状态说明", en: "Run title and current-state explanation" } },
    { name: "state", type: '"failed" | "resuming" | "recovered"', description: { zh: "由调用方控制的任务状态", en: "Host-controlled run state" } },
    { name: "checkpoint", type: "{ name: string; completed: number; total: number }", description: { zh: "可选的存档名称和进度", en: "Optional checkpoint name and progress" } },
    { name: "onResume / onRestart", type: "() => void", description: { zh: "可选恢复或重跑回调，恢复需要真实存档", en: "Optional resume and restart callbacks. Resume requires a checkpoint" } },
    { name: "labels", type: "Partial<RunRecoveryLabels>", description: { zh: "覆盖英文默认操作和状态文案", en: "Override default English action and status labels" } },
  ],
  discovery: {
    category: "feedback",
    useCases: ["AI 任务中断后从存档继续", "Recover an interrupted background agent run from a saved checkpoint"],
    searchTerms: ["任务恢复", "断点续跑", "重试", "中断", "存档", "checkpoint", "resume", "restart", "recovery", "interrupted run"],
    visualTags: ["neutral", "card", "status", "dark-light"],
    interactions: ["click", "retry", "resume", "restart"],
    caveat: "The host owns persistence, recovery, and failure handling. Supply a checkpoint only when resuming from it is supported.",
  },
  stageHeight: 330,
};
