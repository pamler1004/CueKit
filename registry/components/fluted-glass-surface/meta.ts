import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "fluted-glass-surface",
  componentName: "FlutedGlassSurface",
  category: "surfaces",
  name: {
    zh: "棱纹玻璃画布",
    en: "Fluted Glass Surface",
  },
  description: {
    zh: "轻量级 HiDPI Canvas 2D 建筑棱纹（长虹）玻璃表面：缓动光波经竖向圆柱棱条发生光学折射，支持指针微视差、三套低饱和材质色板，前景插槽居中保持锐利清晰。",
    en: "A serene architectural fluted-glass (reeded glass) surface rendered with lightweight HiDPI Canvas 2D. Slow-folding tonal light waves refract through crisp vertical optical ribs with subtle pointer parallax while keeping centered foreground children razor sharp.",
  },
  dependencies: [],
  usage: `import { FlutedGlassSurface } from "@/components/cuekit/fluted-glass-surface";

export function Example() {
  return (
    <FlutedGlassSurface palette="twilight" fluteCount={28} className="h-[280px] w-full">
      <div className="rounded-xl border border-border bg-card/90 px-5 py-3 text-sm font-medium text-foreground">
        Architectural Surface
      </div>
    </FlutedGlassSurface>
  );
}`,
  recreationPrompt: `Create a standalone React + Tailwind CSS v4 + HiDPI Canvas 2D component named FlutedGlassSurface strictly following CueKit's Design Constitution with zero extra dependencies.
Requirements:
- Renders a lightweight offscreen light-wave field (slowly undulating radial tonal folds) and refracts it across \`fluteCount\` vertical cylindrical glass ribs using 3 optical sub-strips per rib with sinusoidal horizontal curvature sampling plus damped pointer parallax.
- Overlays a cached single-flute bevel pattern (crisp seam shadow, specular ridge light, soft diffusion) and a subtle satin micro-grain tile.
- Supports three restrained architectural palettes: "alabaster", "obsidian", and "twilight", plus \`speed\`, \`interactive\`, and \`paused\`.
- Paints the initial refracted frame immediately on mount with zero blank flash, centers crisp foreground \`children\` cleanly above the glass, pauses off-screen via IntersectionObserver and document visibilitychange, renders a static serene refracted frame under dynamic prefers-reduced-motion, and cleans up all observers, listeners, and rAF handles on unmount.`,
  props: [
    {
      name: "children",
      type: "React.ReactNode",
      description: {
        zh: "居中悬浮在棱纹玻璃上方的锐利前景内容（徽章、标题或卡片）",
        en: "Crisp foreground content centered above the fluted glass surface",
      },
    },
    {
      name: "fluteCount",
      type: "number",
      defaultValue: "28",
      description: {
        zh: "横向排列的竖向玻璃棱条数量（10–64）",
        en: "Number of vertical cylindrical glass ribs across the container (10–64)",
      },
    },
    {
      name: "speed",
      type: "number",
      defaultValue: "1",
      description: {
        zh: "底层光波流动速度倍率（0.1–4）",
        en: "Drift speed multiplier for the underlying tonal light waves (0.1–4)",
      },
    },
    {
      name: "palette",
      type: '"alabaster" | "obsidian" | "twilight"',
      defaultValue: '"twilight"',
      description: {
        zh: "建筑材质色板：暮蓝、雪花石或黑曜石",
        en: "Architectural tonal palette: twilight, alabaster, or obsidian",
      },
    },
    {
      name: "interactive",
      type: "boolean",
      defaultValue: "true",
      description: {
        zh: "是否响应指针移动产生轻微棱纹折射视差",
        en: "Enables subtle pointer-driven horizontal refraction parallax",
      },
    },
    {
      name: "paused",
      type: "boolean",
      defaultValue: "false",
      description: {
        zh: "冻结当前光波与折射画面",
        en: "Freezes the animated light field on the current frame",
      },
    },
    {
      name: "className",
      type: "string",
      description: {
        zh: "外层画布容器的尺寸与布局类（需显式高度）",
        en: "Outer container sizing classes (explicit height required)",
      },
    },
  ],
  discovery: {
    category: "cards",
    useCases: [
      "品牌视觉封面、登录页主卡或 AI 产品展示台的建筑长虹玻璃背景",
      "可居中承载清晰徽标、指标卡或宣言文案的低噪光感材质容器",
      "Architectural fluted-glass ambient surface refracting slow tonal waves behind sharp copy",
      "Lightweight Canvas 2D reeded glass background with pointer parallax and off-screen pause",
    ],
    searchTerms: [
      "fluted glass",
      "reeded glass",
      "ribbed glass",
      "architectural glass",
      "refraction",
      "ambient surface",
      "canvas background",
      "light waves",
      "长虹玻璃",
      "棱纹玻璃",
      "竖纹玻璃",
      "光学折射",
      "流动背景",
      "材质画布",
    ],
    visualTags: ["fluted-glass", "canvas", "ambient", "optical", "architectural", "dark-light"],
    interactions: ["continuous-drift", "pointer-parallax", "offscreen-pause", "reduced-motion"],
    caveat:
      "组件使用 Canvas 2D 模拟柱面棱纹折射，外层需提供明确高度（如 h-[280px]）；为保证前景文案在三种色板上都清晰可读，建议为前景插槽提供语义卡片底色或磨砂徽章容器。",
  },
  stageHeight: 370,
};
