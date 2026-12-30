import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "holographic-tilt-card",
  componentName: "HolographicTiltCard",
  category: "surfaces",
  name: { zh: "全息微倾通行卡", en: "Holographic Tilt Card" },
  description: {
    zh: "带 900px 透视与多层拉丝珠光反射的 3D 典藏通行卡。指针移动时同步驱动表面镀层高光、1px 边缘反光与内部 translateZ 浮层视差，离开后平滑回正。",
    en: "A tactile 3D collector pass card with 900px perspective, multi-layer brushed pearl/prism foil glare tracking pointer coordinates, floating translateZ depth layers, and crisp light/dark framing.",
  },
  dependencies: ["motion"],
  usage: `import { HolographicTiltCard } from "@/components/cuekit/holographic-tilt-card";

export function Example() {
  return (
    <HolographicTiltCard
      eyebrow="Edition Pass"
      title="Founders Key · 01"
      badge="Edition I"
      serial="CK-2026-0418"
      foilVariant="pearl"
      maxTilt={3.5}
      footer="Offline signed pass"
    />
  );
}`,
  recreationPrompt: `用中性语义令牌与 Motion values 实现零重渲染的全息 3D 微倾卡，包含拉丝纹理、镀层反光、1px 边缘高光与内部 translateZ 浮层。
Build a standalone React + Motion 3D tilt collector card with perspective: 900px and damped tilt capped at 5deg. Drive multi-layer brushed metallic/pearl/prism foil sheen, specular hotspot, and masked 1px rim reflection solely via Motion values without per-move React renders. Add subtle translateZ parallax layers on inner header/badge/serial elements, support light and dark semantic tokens, and fall back to a static surface for touch and prefers-reduced-motion.`,
  props: [
    { name: "title", type: "ReactNode", description: { zh: "卡片主标题。", en: "Primary title of the pass or collector card." } },
    { name: "subtitle", type: "ReactNode", description: { zh: "中部补充说明文案。", en: "Supporting description text." } },
    { name: "eyebrow", type: "ReactNode", description: { zh: "主标题上方的微型分类眉标。", en: "Small uppercase eyebrow above the title." } },
    { name: "badge", type: "ReactNode", description: { zh: "右上角浮层版本或状态胶囊。", en: "Floating edition or status badge in the top right." } },
    { name: "serial", type: "string", description: { zh: "右下角等宽序列号铭牌。", en: "Monospace serial chip shown in the footer." } },
    { name: "emblem", type: "ReactNode", description: { zh: "左上角徽章图标。", en: "Leading emblem rendered inside a framed tile." } },
    { name: "footer", type: "ReactNode", description: { zh: "底部左侧说明信息。", en: "Footer metadata displayed beside the serial." } },
    { name: "children", type: "ReactNode", description: { zh: "卡片主体自定义内容插槽。", en: "Custom middle body content." } },
    { name: "foilVariant", type: "\"pearl\" | \"titanium\" | \"prism\"", defaultValue: "\"pearl\"", description: { zh: "镀层光效风格：珠光银、拉丝钛或微棱镜。", en: "Optical foil finish: pearl, titanium, or prism." } },
    { name: "maxTilt", type: "number", defaultValue: "3.5", description: { zh: "最大 3D 倾角（度），范围限制为 0°–3.5°。", en: "Maximum 3D tilt angle in degrees, clamped to 0–3.5°." } },
    { name: "glareIntensity", type: "number", defaultValue: "0.85", description: { zh: "反光与高光不透明度系数（0–1）。", en: "Opacity multiplier for foil glare layers (0–1)." } },
    { name: "className", type: "string", description: { zh: "外层卡片的布局与宽度类。", en: "Layout and sizing classes for the outer card." } },
  ],
  discovery: {
    category: "cards",
    useCases: ["会员与模型通行证展示", "限量徽章与数字藏品卡片", "API tier or membership pass card", "Interactive 3D collector surface"],
    searchTerms: ["holographic", "foil", "tilt", "3d card", "metallic", "pearl", "pass", "collector", "glare", "parallax", "全息", "通行证", "微倾", "3D卡片", "金属拉丝", "反光", "珠光", "视差"],
    visualTags: ["neutral", "holographic", "metallic", "3d-tilt", "dark-light"],
    interactions: ["pointer-tracking", "3d-tilt", "parallax-depth", "reduced-motion"],
    caveat: "触屏设备与减少动效模式下自动退化为静态拉丝卡面，关闭 3D 倾转与反光追踪。 Touch devices and prefers-reduced-motion render a static brushed surface without 3D tilt or glare tracking.",
  },
  stageHeight: 420,
  featured: true,
};
