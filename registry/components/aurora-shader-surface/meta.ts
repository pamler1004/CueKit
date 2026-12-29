import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "aurora-shader-surface",
  componentName: "AuroraShaderSurface",
  category: "surfaces",
  name: { zh: "极光背景", en: "Aurora Shader Surface" },
  description: {
    zh: "多层柔光沿波形缓慢流动，细颗粒保留低对比材质。提供单色、冰川和暮色三种色调。",
    en: "Soft ribbons drift through a fine-grain Canvas surface in three subdued palettes: monochrome, glacier, and dusk.",
  },
  dependencies: [],
  usage: `import { AuroraShaderSurface } from "@/components/cuekit/aurora-shader-surface";

<AuroraShaderSurface palette="glacier" className="h-64">
  <div className="rounded-xl bg-card p-4 text-foreground">Project overview</div>
</AuroraShaderSurface>`,
  recreationPrompt: "在 Canvas 2D 上绘制沿多谐波曲线移动的径向光带与预生成颗粒。 Build soft aurora ribbons using elongated radial gradients along a layered wave. Reuse a grain tile, adapt the tones to theme ink, cap raster size, and render a stationary frame off motion.",
  props: [
    { name: "children", type: "ReactNode", description: { zh: "极光上方的前景内容。", en: "Foreground content shown over the aurora." } },
    { name: "palette", type: '"monochrome" | "glacier" | "dusk"', defaultValue: '"monochrome"', description: { zh: "单色、冷青或柔紫暖橙的低饱和色调。", en: "Neutral, cool teal, or subdued violet-and-peach tones." } },
    { name: "speed", type: "number", defaultValue: "1", description: { zh: "流动速度倍率。", en: "Drift speed multiplier." } },
    { name: "paused", type: "boolean", defaultValue: "false", description: { zh: "停在当前画面。", en: "Freezes the current frame." } },
    { name: "className", type: "string", description: { zh: "外层容器尺寸和布局类。", en: "Surface sizing and layout classes." } },
  ],
  discovery: {
    category: "cards",
    useCases: ["环境光卡片背景", "作品集封面", "Ambient dashboard surface", "Grain-textured hero background"],
    searchTerms: ["极光背景", "流动光带", "氛围背景", "流体渐变", "细颗粒", "aurora canvas", "ambient gradient", "fluid ribbon", "film grain texture", "mesh background", "editorial surface"],
    visualTags: ["ambient", "film-grain", "low-chroma", "dark-light"],
    interactions: ["continuous-drift", "offscreen-pause", "reduced-motion"],
    caveat: "用 Canvas 2D 模拟极光光带，容器需要可用高度。前景文字可放在语义卡片底色上保持对比。 Canvas 2D approximates the ribbons and needs a sized container. Use a semantic card background behind foreground copy for predictable contrast.",
  },
  stageHeight: 380,
};
