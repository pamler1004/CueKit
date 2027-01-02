import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "ink-spread-gallery",
  componentName: "InkSpreadGallery",
  category: "creative-motion",
  name: {
    zh: "墨晕扩散画廊",
    en: "Ink Spread Gallery",
  },
  description: {
    zh: "编辑部质感摄影画廊：点击画面任意位置，下一幅作品便从落点沿有机不规则墨水边界羽化晕开，并伴随细微边缘透镜折射、等宽帧计数器与图注柔和淡换。",
    en: "An editorial photo gallery where clicking anywhere on the frame blooms the next photograph organically outward from the pointer coordinates via a procedural feathered ink-edge mask with subtle frontier lens refraction, monospace frame counter, and caption cross-fade.",
  },
  dependencies: ["lucide-react"],
  usage: `import { InkSpreadGallery } from "@/components/cuekit/ink-spread-gallery";

const slides = [
  { src: "/demo-art/reveal-monolith.webp", alt: "Silent monolith", title: "Silent Monolith" },
  { src: "/demo-art/gallery-colonnade.webp", alt: "Light colonnade", title: "Light Colonnade" },
];

export function Example() {
  return <InkSpreadGallery items={slides} className="h-[310px] w-full max-w-[540px]" />;
}`,
  recreationPrompt: `Create a standalone React + Tailwind CSS v4 + Lucide component named InkSpreadGallery strictly following CueKit's Design Constitution.
Requirements:
- Renders a full-bleed rounded-2xl gallery stage supporting controlled (\`index\` + \`onIndexChange\`) and uncontrolled (\`defaultIndex\`) slide state.
- Clicking anywhere on the stage advances to the next photo, computing the normalized click origin \`(ox, oy)\` and animating a 4-layer feathered polar harmonic organic ink-edge SVG \`<mask>\` outward in requestAnimationFrame with zero per-frame CSS blur filters.
- Adds a delicate leading-edge optical refraction band (slightly scaled slice masked to the organic frontier stroke) plus a subtle wet-meniscus hairline highlight that fades out as the ink covers the frame.
- Gracefully interrupts mid-flight transitions on rapid clicks by promoting the incoming photo to base before starting the next bloom.
- Includes a monospace tabular-nums frame counter (\`01 / 04\`), cross-fading editorial caption card, directional Prev/Next icon buttons, full keyboard navigation (ArrowLeft, ArrowRight, Space, Enter, Home, End), instant opacity fallback under dynamic prefers-reduced-motion, and complete ResizeObserver/rAF cleanup on unmount.`,
  props: [
    {
      name: "items",
      type: "InkSpreadGalleryItem[]",
      description: {
        zh: "画廊图片数组，包含 src、alt 以及可选的 id、title 与 subtitle",
        en: "Array of gallery slides containing src, alt, and optional id, title, and subtitle",
      },
    },
    {
      name: "index",
      type: "number",
      description: {
        zh: "受控当前展示帧索引（从 0 开始）",
        en: "Controlled active slide index (0-based)",
      },
    },
    {
      name: "defaultIndex",
      type: "number",
      defaultValue: "0",
      description: {
        zh: "非受控初始展示帧索引",
        en: "Initial slide index when uncontrolled",
      },
    },
    {
      name: "onIndexChange",
      type: "(index: number) => void",
      description: {
        zh: "切换至新作品时触发的索引回调",
        en: "Callback fired whenever the active slide index changes",
      },
    },
    {
      name: "duration",
      type: "number",
      defaultValue: "820",
      description: {
        zh: "单次墨晕扩散过渡时长（毫秒，260–1800）",
        en: "Ink spread transition duration in milliseconds (260–1800)",
      },
    },
    {
      name: "showControls",
      type: "boolean",
      defaultValue: "true",
      description: {
        zh: "是否在右下角显示上一张/下一张图标按钮",
        en: "Displays Prev / Next icon buttons in the bottom-right corner",
      },
    },
    {
      name: "showCounter",
      type: "boolean",
      defaultValue: "true",
      description: {
        zh: "是否在右上角显示等宽帧计数器（如 01 / 04）",
        en: "Shows the monospace tabular-nums frame counter (e.g. 01 / 04)",
      },
    },
    {
      name: "prevLabel",
      type: "string",
      defaultValue: '"Previous slide"',
      description: {
        zh: "上一张按钮的无障碍标签",
        en: "Accessible label for the previous button",
      },
    },
    {
      name: "nextLabel",
      type: "string",
      defaultValue: '"Next slide"',
      description: {
        zh: "下一张按钮的无障碍标签",
        en: "Accessible label for the next button",
      },
    },
    {
      name: "ariaLabel",
      type: "string",
      defaultValue: '"Interactive ink spread photo gallery"',
      description: {
        zh: "画廊交互区域的无障碍名称",
        en: "Accessible region label for the carousel container",
      },
    },
    {
      name: "className",
      type: "string",
      description: {
        zh: "外层容器尺寸类（需显式高度）",
        en: "Outer container sizing classes (explicit height required)",
      },
    },
  ],
  discovery: {
    category: "motion",
    useCases: [
      "摄影作品集、建筑画册或 AI 生成图集的有机转场展示",
      "产品视觉故事页与编辑部专题报道的点击扩散轮播卡片",
      "Editorial photo carousel with click-origin organic ink spread mask and lens edge refraction",
      "Interactive image gallery supporting rapid clicks, keyboard arrows, and reduced-motion cross-fade",
    ],
    searchTerms: [
      "ink spread",
      "ink carousel",
      "gallery",
      "photo carousel",
      "organic mask",
      "liquid transition",
      "click reveal",
      "editorial gallery",
      "slideshow",
      "墨水扩散",
      "墨晕轮播",
      "摄影画廊",
      "有机遮罩",
      "点击扩散",
      "图片轮播",
    ],
    visualTags: ["ink-mask", "gallery", "editorial", "optical", "organic", "dark-light"],
    interactions: ["click-origin-spread", "keyboard", "interruptible", "reduced-motion"],
    caveat:
      "外层容器需显式设置高度（如 h-[310px]）；组件为实时程序化 SVG 遮罩渲染，建议提前预加载或使用轻量化 WebP 图片以避免首次切换时网络解码延迟。",
  },
  stageHeight: 380,
};
