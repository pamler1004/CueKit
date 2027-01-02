import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "stacked-metadata-strip",
  componentName: "StackedMetadataStrip",
  category: "ai-workflow",
  name: {
    zh: "叠放元数据标签条",
    en: "Stacked Metadata Strip",
  },
  description: {
    zh: "优先级、代理、耗时与状态芯片默认紧凑叠放以释放标题空间，悬停、聚焦或点击时以快阻尼弹簧平滑展开。",
    en: "Overlapping priority, owner, duration, and status chips stay compact alongside titles, then fan out smoothly with a damped spring on hover, focus, or toggle click.",
  },
  dependencies: ["motion", "lucide-react"],
  usage: `import { StackedMetadataStrip } from "@/components/cuekit/stacked-metadata-strip";

<StackedMetadataStrip
  title="Refactor streaming tool fallback path"
  items={[
    { id: "p1", label: "P1", tone: "rose", mono: true },
    { id: "agent", label: "Coder" },
    { id: "time", label: "18s", mono: true },
    { id: "status", label: "Live", tone: "sky" },
  ]}
  onItemSelect={(item) => console.log(item.id)}
/>`,
  recreationPrompt:
    "Build a standalone React, Motion (`motion/react`), Lucide, and Tailwind CSS v4 StackedMetadataStrip component for compact AI run/task rows. Overlap metadata chips cleanly with negative horizontal margin and `ring-2 ring-card` cutout separation so the row title gets generous breathing room; on hover, `focus-within`, or tapping the accessible toggle button (`size-8`, `aria-expanded`), animate chip spacing outward with a damped spring (`stiffness: 430, damping: 33`) and collapse briskly (`180ms`). Support controlled/uncontrolled `expanded`, `onItemSelect`, Escape-to-collapse, `useReducedMotion()`, and flex-wrap safety so 320px viewports never overflow horizontally.",
  props: [
    {
      name: "items",
      type: "readonly MetadataChipItem[]",
      description: {
        zh: "元数据芯片列表，支持自定义图标、语义色调（neutral/emerald/sky/amber/rose）与等宽数字",
        en: "Metadata chip items supporting icons, semantic tones, and tabular monospace formatting",
      },
    },
    {
      name: "title / leading",
      type: "string / React.ReactNode",
      description: {
        zh: "可选左侧任务标题与前置编号/状态节点；不传时可作为独立标签条嵌入任意行布局",
        en: "Optional row title and leading slot; omit to embed as a standalone chip strip",
      },
    },
    {
      name: "expanded / defaultExpanded",
      type: "boolean",
      defaultValue: "false",
      description: {
        zh: "受控或非受控的展开状态",
        en: "Controlled or uncontrolled expanded state",
      },
    },
    {
      name: "onExpandedChange",
      type: "(expanded: boolean) => void",
      description: {
        zh: "悬停、聚焦或点击切换按钮改变展开态时的回调",
        en: "Callback fired when hover, focus, or toggle button changes expansion",
      },
    },
    {
      name: "onItemSelect",
      type: "(item: MetadataChipItem) => void",
      description: {
        zh: "点击展开后的芯片时触发，便于接入筛选或详情跳转",
        en: "Callback fired when an expanded chip is activated",
      },
    },
    {
      name: "expandOnHover",
      type: "boolean",
      defaultValue: "true",
      description: {
        zh: "是否在指针悬停或键盘聚焦内部元素时自动展开",
        en: "Automatically fan out chips on hover and keyboard focus-within",
      },
    },
  ],
  discovery: {
    category: "workflow",
    useCases: [
      "AI 任务队列与多 Agent 运行列表的紧凑元信息展示",
      "项目管理或工单行内节省宽度的可展开标签组",
      "Compact AI agent run queue with expandable metadata chips",
      "Space-saving task row tags for priority, owner, and status",
    ],
    searchTerms: [
      "叠放标签",
      "元数据条",
      "任务标签展开",
      "紧凑列表",
      "悬停展开",
      "工作流标签",
      "stacked metadata",
      "overlapping chips",
      "task tags",
      "fan out pills",
      "agent queue row",
      "compact metadata",
    ],
    visualTags: ["neutral", "pills", "overlap", "workflow", "dark-light"],
    interactions: ["hover", "focus", "click", "keyboard", "touch"],
    caveat:
      "Designed for concise 2–5 chip metadata sets; keep chip labels short so full fan-out remains scannable without excessive wrapping on 320px viewports.",
  },
  stageHeight: 320,
};
