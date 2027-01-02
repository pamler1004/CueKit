import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "processing-veil-card",
  componentName: "ProcessingVeilCard",
  category: "feedback",
  name: {
    zh: "光雾确认回执卡",
    en: "Processing Veil Card",
  },
  description: {
    zh: "高风险操作确认卡在提交时以柔和磨砂光雾与上浮微粒遮罩细节，经两段校验后揭示清晰回执。",
    en: "A high-stakes confirmation card that veils details behind frosted optical mist and rising micro-particles across two processing steps before unveiling a crisp receipt.",
  },
  dependencies: ["motion", "lucide-react"],
  usage: `import { ProcessingVeilCard } from "@/components/cuekit/processing-veil-card";

<ProcessingVeilCard
  title="Deploy inference route"
  badge="prod-us-02"
  rows={[
    { label: "Target policy", value: "v4.8 · 25% canary", mono: true },
    { label: "Scope", value: "12 tool execution nodes" },
  ]}
  onConfirm={handleDeploy}
/>`,
  recreationPrompt:
    "Build a standalone React, Motion (`motion/react`), Lucide, and Tailwind CSS v4 ProcessingVeilCard supporting 'idle' | 'verifying' | 'committing' | 'done' states. Render a neutral CueKit confirmation card with tabular monospace summary rows. When confirmed, transition the card behind a static `backdrop-blur-md` frosted optical veil backed by a HiDPI Canvas 2D layer rendering drifting neutral-silver/ice-sky mist and rising micro-particles, stepping through two concise status prompts ('01 / 02' -> '02 / 02') before unveiling a crisp confirmed receipt with reference ID, timestamp, and reset callback. Support controlled/uncontrolled `status`, Escape cancellation, and clean reduced-motion fallback without particle rAF.",
  props: [
    {
      name: "status / defaultStatus",
      type: '"idle" | "verifying" | "committing" | "done"',
      defaultValue: '"idle"',
      description: {
        zh: "受控或非受控的卡片执行阶段；非受控模式下点击确认将自动走完两段光雾校验至完成回执",
        en: "Controlled or uncontrolled execution phase; uncontrolled mode runs both veil steps automatically on confirm",
      },
    },
    {
      name: "onStatusChange",
      type: "(status: VeilStatus) => void",
      description: {
        zh: "状态流转时的回调",
        en: "Callback fired whenever status transitions",
      },
    },
    {
      name: "title / badge",
      type: "string",
      description: {
        zh: "高风险操作标题与可选单色徽标（如集群或作用域编号）",
        en: "Action headline and optional monospace scope badge",
      },
    },
    {
      name: "rows",
      type: "readonly ProcessingVeilRow[]",
      description: {
        zh: "待确认的键值对摘要列表，支持 mono 等宽数字显示",
        en: "Summary key-value rows supporting optional tabular monospace styling",
      },
    },
    {
      name: "referenceId / timestamp",
      type: "string",
      defaultValue: '"CK-8492-A" / "14:28:06"',
      description: {
        zh: "完成回执视图展示的凭证编号与时间戳",
        en: "Receipt reference identifier and verification timestamp shown in the done state",
      },
    },
    {
      name: "onConfirm / onCancel / onReset",
      type: "() => void",
      description: {
        zh: "确认提交、取消（含 Escape 键）及回执复位回调",
        en: "Callbacks for confirm, cancel (including Escape key), and receipt reset actions",
      },
    },
    {
      name: "labels",
      type: "Partial<ProcessingVeilLabels>",
      description: {
        zh: "自定义全部按钮、两段校验提示与回执文案（便于国际化）",
        en: "Override button, processing step, and receipt copy for localization",
      },
    },
  ],
  discovery: {
    category: "overlays",
    useCases: [
      "AI Agent 高权限工具执行前的确认与回执卡",
      "生产配置发布、敏感变更或结算提交的防误触光雾遮罩",
      "High-stakes AI action confirmation with two-phase processing veil",
      "Receipt transition card for deployments, transfers, or privileged writes",
    ],
    searchTerms: [
      "光雾确认",
      "处理遮罩",
      "执行回执",
      "高风险确认",
      "磨砂遮罩",
      "粒子光雾",
      "processing veil",
      "transfer glow",
      "confirmation card",
      "receipt card",
      "frosted mist",
      "ai approval",
    ],
    visualTags: ["neutral", "canvas", "blur-veil", "particles", "dark-light"],
    interactions: ["click", "keyboard", "state-transition"],
    caveat:
      "Uncontrolled timers simulate the two-step transition locally; for real production writes, pass controlled `status` bound to your actual verification and commit promises.",
  },
  stageHeight: 320,
};
