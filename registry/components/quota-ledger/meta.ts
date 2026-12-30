import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "quota-ledger",
  componentName: "QuotaLedger",
  category: "feedback",
  name: { zh: "用量预算账本", en: "Quota Ledger" },
  description: { zh: "把用量分项和剩余额度对齐显示，超出预算时强调差额。", en: "Break down measured usage and show the exact amount remaining or over budget." },
  dependencies: ["lucide-react"],
  usage: `import { QuotaLedger } from "@/components/cuekit/quota-ledger";

<QuotaLedger limit={12000}
  lines={[{ id: "index", label: "Indexing", amount: 3400 }]}
/>`,
  recreationPrompt: "Build an accessible React and Tailwind quota ledger. Break down measured usage and show the exact amount remaining or over budget. Use neutral CueKit surface tokens and token-based focus rings in both themes. Pass equivalent units for limits and usage lines. Quota enforcement and billing remain with the host.",
  props: [
    { name: "lines", type: "readonly QuotaLine[]", description: { zh: "唯一用量项 ID、名称与数值", en: "Unique usage ID, label, and corresponding amount" } },
    { name: "limit", type: "number", description: { zh: "与各项使用同一单位的预算", en: "Budget in the same unit as the amount fields" } },
    { name: "title / remainingLabel / overLabel", type: "string", description: { zh: "标题及预算状态文案", en: "Override title and budget outcome labels" } },
    { name: "formatValue", type: "(value: number) => string", description: { zh: "本地化数值或附加单位", en: "Localize numbers or append units" } },
  ],
  discovery: {
    category: "feedback",
    useCases: ["检查任务额度", "Review run budgets"],
    searchTerms: ["用量账本", "预算拆解", "超额告警", "额度余量", "quota ledger", "budget breakdown", "usage allocation", "overage"],
    visualTags: ["neutral", "dark-light", "telemetry"],
    interactions: ["status", "breakdown"],
    caveat: "Pass equivalent units for limits and usage lines. Quota enforcement and billing remain with the host.",
  },
  stageHeight: 295,
};
