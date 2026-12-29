import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "image-accordion-strip",
  componentName: "ImageAccordionStrip",
  category: "surfaces",
  name: { zh: "风琴画廊条", en: "Image Accordion Strip" },
  description: {
    zh: "横向四联画廊手风琴展板。悬停或点击任意画板时，通过独立 RAF 阻尼弹簧平滑扩展宽度并微调邻板呼吸感，同时浮现带等宽序号的底部毛玻璃说明。",
    en: "A horizontal 4-panel gallery accordion strip driven by a damped requestAnimationFrame spring. Hovering or clicking expands a panel smoothly with subtle neighbor falloff while revealing a frosted glass caption and tabular index.",
  },
  dependencies: ["motion"],
  usage: `import { ImageAccordionStrip } from "@/components/cuekit/image-accordion-strip";

const items = [
  { id: "01", title: "Light Study", subtitle: "Atrium geometry", artwork: <svg /> },
  { id: "02", title: "Mist Horizon", subtitle: "Tonal ridges", artwork: <svg /> },
];

export function Example() {
  return <ImageAccordionStrip items={items} defaultActiveId="01" height={240} />;
}`,
  recreationPrompt: `构建横向四联风琴画廊组件，用 RAF 阻尼弹簧直接驱动各画板 flex-grow 权重实现零重渲染 60/120fps 展开，并配底部毛玻璃标题栏与等宽序号。
Build a standalone React horizontal accordion gallery strip with fixed height (default 240px) and zero external images. Drive each panel's flex-grow via a lightweight damped requestAnimationFrame spring that auto-stops on settle and respects prefers-reduced-motion. Support hover and click triggers, controlled/uncontrolled activeId, ArrowLeft/ArrowRight/Home/End keyboard navigation, and a bottom frosted glass caption with tabular-nums index.`,
  props: [
    { name: "items", type: "readonly ImageAccordionItem[]", description: { zh: "画廊展板列表（id、序号、标题、副标题、标签与 artwork 节点）。", en: "Array of gallery panels (id, index, title, subtitle, tag, artwork)." } },
    { name: "activeId", type: "string | null", description: { zh: "受控模式下当前展开的展板 ID。", en: "Controlled id of the expanded panel." } },
    { name: "defaultActiveId", type: "string | null", defaultValue: "null", description: { zh: "非受控模式的初始展开 ID。", en: "Initial expanded panel id in uncontrolled mode." } },
    { name: "onActiveIdChange", type: "(id: string | null) => void", description: { zh: "当前展开展板变化时的回调。", en: "Called when the active panel changes." } },
    { name: "trigger", type: "\"hover\" | \"click\"", defaultValue: "\"hover\"", description: { zh: "触发方式：悬停展开或点击切换。", en: "Expansion trigger mode: hover or click." } },
    { name: "height", type: "number", defaultValue: "240", description: { zh: "画廊条固定高度（px）。", en: "Fixed strip height in pixels." } },
    { name: "gap", type: "number", defaultValue: "8", description: { zh: "展板间距（px）。", en: "Gap between panels in pixels." } },
    { name: "expandedRatio", type: "number", defaultValue: "3.4", description: { zh: "激活展板相对权重（flex-grow）。", en: "Relative flex-grow weight for the active panel." } },
    { name: "ariaLabel", type: "string", defaultValue: "\"Interactive gallery accordion\"", description: { zh: "画廊区域的无障碍名称。", en: "Accessible region label for the strip." } },
    { name: "className", type: "string", description: { zh: "外层容器附加样式类。", en: "Additional classes for the outer strip container." } },
  ],
  discovery: {
    category: "cards",
    useCases: ["作品集与建筑摄影画廊条", "AI 多图方案横向对比展示", "Horizontal showcase gallery strip", "Interactive expandable art or product plates"],
    searchTerms: ["accordion", "image accordion", "gallery", "strip", "panels", "expand", "hover", "artwork", "风琴", "手风琴", "画廊", "展板", "横排", "展开卡片"],
    visualTags: ["neutral", "gallery", "frosted-caption", "svg-art", "dark-light"],
    interactions: ["hover-expand", "click-toggle", "raf-spring", "keyboard-arrows", "reduced-motion"],
    caveat: "组件本身不内置远程图片，artwork 插槽支持任意 SVG、Canvas 或原生 img；极窄屏幕下建议控制展板数为 3–4 张以保留展开宽度。 Does not fetch remote images; pass SVG, Canvas, or img into artwork. Keep 3–4 panels on narrow viewports so the expanded caption has comfortable width.",
  },
  stageHeight: 420,
  featured: true,
};
