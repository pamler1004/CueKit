import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "expandable-bento-card",
  componentName: "ExpandableBentoCard",
  category: "surfaces",
  name: { zh: "可展开便当格卡片", en: "Expandable Bento Card" },
  description: {
    zh: "简洁的 2 至 3 列便当网格卡片。点击任意卡片时，以阻尼弹簧平滑浮出详情面板与毛玻璃遮罩，无文字拉伸失真，支持 ESC、点外部关闭与焦点归位。",
    en: "A clean 2- or 3-column bento showcase where clicking any card opens a spring-damped detail dialog over a frosted backdrop—without text-warping layout stretch—complete with ESC, outside-click dismissal, and focus restoration.",
  },
  dependencies: ["motion", "lucide-react"],
  usage: `import { ExpandableBentoCard } from "@/components/cuekit/expandable-bento-card";

const items = [
  {
    id: "latency",
    badge: "Inference",
    title: "Response Latency",
    subtitle: "Sub-100ms time-to-first-token.",
    metricLabel: "P95 TTFT",
    metric: "78 ms",
    details: <p>Warm edge pools keep tail latency bounded.</p>,
  },
];

export function Example() {
  return <ExpandableBentoCard items={items} columns={2} />;
}`,
  recreationPrompt: `用中性明暗令牌构建可展开便当卡片组，严禁在外层使用导致字体扭曲的 layout 拉伸，改用基于点击卡片位置偏移的 Portal 弹簧浮层。
Build a standalone React + Motion 2- or 3-column expandable bento grid. On card click, measure the trigger card center for a subtle directional offset and reveal a portal modal dialog with frosted backdrop and fast-damped opacity+scale spring (avoid outer Framer layout scaling that warps text). Support controlled/uncontrolled activeId, ESC and backdrop close, body scroll lock, focus restoration, and prefers-reduced-motion.`,
  props: [
    { name: "items", type: "readonly ExpandableBentoItem[]", description: { zh: "便当卡片数据数组（含摘要、指标与展开详情）。", en: "Array of bento cards including summary fields and expanded details." } },
    { name: "activeId", type: "string | null", description: { zh: "受控模式下当前展开的卡片 ID。", en: "Controlled id of the currently expanded card." } },
    { name: "defaultActiveId", type: "string | null", defaultValue: "null", description: { zh: "非受控模式的初始展开 ID。", en: "Initial expanded card id in uncontrolled mode." } },
    { name: "onActiveIdChange", type: "(id: string | null) => void", description: { zh: "展开或关闭详情面板时的回调。", en: "Callback fired when a card opens or closes." } },
    { name: "columns", type: "2 | 3", defaultValue: "2", description: { zh: "宽屏网格列数（2 列或 3 列）。", en: "Grid column count on wider viewports." } },
    { name: "closeLabel", type: "string", defaultValue: "\"Close details\"", description: { zh: "弹窗关闭按钮的无障碍标签。", en: "Accessible label for the modal close button." } },
    { name: "className", type: "string", description: { zh: "外层网格容器的额外样式类。", en: "Additional classes for the bento grid container." } },
  ],
  discovery: {
    category: "cards",
    useCases: ["产品能力便当格总览与详情展开", "AI 系统指标与架构模块卡片", "Feature bento grid with detail sheet", "Interactive overview tiles without route jumps"],
    searchTerms: ["bento", "expandable", "card", "grid", "modal", "detail", "sheet", "overlay", "便当格", "可展开卡片", "网格", "详情弹窗", "卡片展开"],
    visualTags: ["neutral", "bento-grid", "frosted-backdrop", "dark-light"],
    interactions: ["click-to-expand", "escape-dismiss", "outside-click", "focus-restore", "reduced-motion"],
    caveat: "详情面板通过 createPortal 挂载到 document.body 以避免被父级 overflow:hidden 裁切；SSR 环境仅在客户端水合后渲染浮层。 Expanded details mount via createPortal to document.body to avoid parent overflow clipping; the overlay renders client-side after hydration.",
  },
  stageHeight: 420,
  featured: true,
};
