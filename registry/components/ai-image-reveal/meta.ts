import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "ai-image-reveal",
  componentName: "AiImageReveal",
  category: "ai-feedback",
  name: {
    zh: "AI 生图渐显卡片",
    en: "AI Image Reveal",
  },
  description: {
    zh: "模拟扩散模型文生图显影过程：从多级柔焦与胶片颗粒，随扫光进度条平滑去噪定影为清晰成图。",
    en: "A diffusion-inspired image generation reveal card that transitions smoothly from soft latent blur and scan beam into a crisp final artwork.",
  },
  dependencies: ["motion", "lucide-react"],
  usage: `import { AiImageReveal } from "@/components/cuekit/ai-image-reveal";

export function Example() {
  return (
    <AiImageReveal
      progress={68}
      prompt="混凝土美术馆，斜阳穿过圆形天井"
      scene="monolith"
      locale="zh"
    />
  );
}`,
  recreationPrompt: `Create a standalone React + Tailwind CSS v4 + Motion component named AiImageReveal.
Requirements:
- Render monolith, alpine or prism on a seeded HiDPI Canvas2D, cache a resolution pyramid, and blend it with animated grain and a luminous sweep driven by progress (0..100).
- Support custom children or image src under a transparent grain overlay. Use bilingual phase labels and a prompt caption.
- Pause offscreen, respect reduced motion and release all animation frames and observers.`,
  props: [
    {
      name: "progress",
      type: "number",
      description: { zh: "当前生图进度（0 到 100）", en: "Generation progress from 0 to 100" },
    },
    {
      name: "prompt",
      type: "string",
      description: { zh: "底部展示的提示词文案", en: "Prompt caption displayed on the card" },
    },
    {
      name: "src",
      type: "string",
      description: { zh: "可选真实图片地址；不传时可配合 children 或默认艺术画作", en: "Optional image URL; falls back to children or procedural Canvas art" },
    },
    {
      name: "scene",
      type: '"monolith" | "alpine" | "prism"',
      defaultValue: '"monolith"',
      description: { zh: "内置高分辨率画作，优先于 preset", en: "Built-in HiDPI scene. Takes precedence over preset." },
    },
    {
      name: "locale", type: '"zh" | "en"', defaultValue: '"zh"',
      description: { zh: "状态与默认替代文本的语言", en: "Language of the phase and fallback image description" },
    },
    {
      name: "alt", type: "string",
      description: { zh: "图片或画布的替代文本", en: "Accessible description of the image or canvas" },
    },
    {
      name: "children", type: "React.ReactNode",
      description: { zh: "自定义内容，优先于 src", en: "Custom artwork, taking precedence over src" },
    },
    {
      name: "preset",
      type: '"mist" | "courtyard" | "observatory"',
      description: { zh: "兼容旧场景名，推荐改用 scene", en: "Deprecated aliases for alpine, monolith and prism respectively" },
    },
    {
      name: "className",
      type: "string",
      description: { zh: "外层容器附加类名", en: "Additional wrapper classes" },
    },
  ],
  discovery: {
    category: "feedback",
    useCases: [
      "AI 文生图、图生图过程中的等待反馈与渐进显影效果",
      "多模态创意工作台中的生成进度与成图过渡卡片",
      "Diffusion-style progressive image generation loading and reveal card",
    ],
    searchTerms: [
      "image",
      "generate",
      "diffusion",
      "reveal",
      "blur",
      "loading",
      "ai",
      "progress",
      "生图",
      "图片生成",
      "渐显",
      "去噪",
      "扩散",
      "等待反馈",
      "显影",
    ],
    visualTags: ["minimal", "blur", "shimmer", "card", "gradient", "dark-light"],
    interactions: ["progress", "replay", "scene-switch", "pause", "scrub", "reduced-motion"],
    caveat: "内置画作由 Canvas 生成，真实图片与自定义内容仅叠加颗粒、扫光和淡入。进度由宿主驱动。 Only procedural scenes use the resolution pyramid. Custom media uses a grain overlay and fade. Supply progress externally.",
  },
  stageHeight: 400,
  featured: true,
};
