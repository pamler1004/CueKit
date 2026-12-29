import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "interactive-dot-grid",
  componentName: "InteractiveDotGrid",
  category: "creative-motion",
  name: { zh: "感应点阵", en: "Interactive Dot Grid" },
  description: {
    zh: "Canvas 点阵随指针局部增亮、放大并偏移。点击与键盘操作可触发逐渐衰减的径向涟漪。",
    en: "A Canvas dot matrix brightens and displaces around the pointer. Click or use the keyboard to send a damped radial ripple across the field.",
  },
  dependencies: [],
  usage: `import { InteractiveDotGrid } from "@/components/cuekit/interactive-dot-grid";

<InteractiveDotGrid rippleLabel="Send a ripple" className="h-64">
  <div className="p-4">Interactive canvas</div>
</InteractiveDotGrid>`,
  recreationPrompt: "用高 DPI Canvas 渲染由指针与衰减波驱动的网点，支持前景插槽。 Build a bounded, DPR-aware dot canvas. Use eased pointer tracking plus radial damped click ripples, resolve the active theme ink, keep the content layer usable, and stop drawing offscreen or when motion is reduced.",
  props: [
    { name: "children", type: "ReactNode", description: { zh: "Canvas 上方的前景内容。", en: "Foreground content layered over the canvas." } },
    { name: "spacing", type: "number", defaultValue: "16", description: { zh: "点距，单位为 CSS 像素。大面积画布会自动降低密度。", en: "Dot spacing in CSS pixels. Very large canvases automatically reduce density." } },
    { name: "paused", type: "boolean", defaultValue: "false", description: { zh: "保留静态点阵，暂停指针和涟漪效果。", en: "Shows a static matrix and pauses pointer and ripple effects." } },
    { name: "rippleLabel", type: "string", defaultValue: '"Send a ripple"', description: { zh: "触发涟漪的按钮名称。", en: "Accessible name of the ripple trigger." } },
    { name: "className", type: "string", description: { zh: "画布容器尺寸和布局类。", en: "Canvas container sizing and layout classes." } },
  ],
  discovery: {
    category: "motion",
    useCases: ["交互背景", "创意工具欢迎页", "Interactive canvas backdrop", "Pointer-responsive empty state"],
    searchTerms: ["感应点阵", "交互网点", "点击涟漪", "鼠标排斥", "动态背景", "dot grid", "pointer repulsion", "canvas dots", "click ripple", "interactive matrix", "particle field"],
    visualTags: ["neutral", "architectural", "dot-matrix", "dark-light"],
    interactions: ["pointer-tracking", "radial-ripple", "keyboard-activation", "offscreen-pause", "reduced-motion"],
    caveat: "父容器需要可用高度。前景的自定义交互元素可使用 pointer-events-auto。 The surface needs a height. Use pointer-events-auto for custom interactive foreground elements.",
  },
  stageHeight: 390,
};
