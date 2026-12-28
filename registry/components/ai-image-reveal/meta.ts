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
    zh: "模拟扩散模型文生图显影过程：从柔和弥散光斑与细微噪点网格，随扫光进度条平滑去噪定影为清晰成图。",
    en: "A diffusion-inspired image generation reveal card that transitions smoothly from soft latent blur and scan beam into a crisp final artwork.",
  },
  dependencies: ["motion", "lucide-react"],
  usage: `import { AiImageReveal } from "@/components/cuekit/ai-image-reveal";

export function Example() {
  return (
    <AiImageReveal
      progress={68}
      prompt="极简建筑光影与晨雾山谷，柔焦胶片质感"
      aspectClass="aspect-16/10"
    />
  );
}`,
  recreationPrompt: `Create a standalone React + Tailwind CSS v4 + Motion component named AiImageReveal.
Requirements:
- Accepts progress (0..100), prompt string, optional image src or custom children artwork (with built-in crisp procedural SVG fallback art so zero external URLs are needed).
- Smoothly maps progress to blur radius (24px -> 0px), subtle scale settle (1.07 -> 1), noise/dot-matrix veil opacity (1 -> 0), and a luminous horizontal scan beam tracking the denoising frontier.
- Displays a crisp translucent glass pill with live phase label ("采样中" -> "去噪细化" -> "细节定影" -> "已完成") and tabular percentage readout, which fades out gracefully when progress reaches 100.
- Honors prefers-reduced-motion and adapts cleanly to light and dark themes.`,
  props: [
    {
      name: "progress",
      type: "number",
      defaultValue: "0",
      description: { zh: "当前生图进度（0 到 100）", en: "Generation progress from 0 to 100" },
    },
    {
      name: "prompt",
      type: "string",
      description: { zh: "底部悬浮展示的提示词文案", en: "Prompt caption displayed on the card" },
    },
    {
      name: "src",
      type: "string",
      description: { zh: "可选真实图片地址；不传时可配合 children 或默认艺术画作", en: "Optional image URL; falls back to children or built-in procedural SVG art" },
    },
    {
      name: "preset",
      type: '"mist" | "courtyard" | "observatory"',
      defaultValue: '"mist"',
      description: { zh: "内置程序化 SVG 演示场景", en: "Built-in procedural SVG artwork preset when src is omitted" },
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
    interactions: ["progress", "replay", "preset-switch", "reduced-motion"],
    caveat: "内置演示画面为纯代码 SVG 矢量生成，无第三方图片版权风险；生产接入真实生图接口时请传入 src 并按流式进度或预估耗时驱动 progress。",
  },
  stageHeight: 400,
  featured: true,
};
