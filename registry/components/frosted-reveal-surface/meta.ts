import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "frosted-reveal-surface",
  componentName: "FrostedRevealSurface",
  category: "creative-motion",
  name: {
    zh: "凝霜擦拭画布",
    en: "Frosted Reveal Surface",
  },
  description: {
    zh: "覆盖在影像或卡片上的冰霜光学玻璃层：划过指针即可用柔和径向笔触融化凝霜、显露清晰底层，移开后冰霜缓缓重新凝结，支持键盘一键除霜与减弱动效降级。",
    en: "A frosted optical glass and condensation layer rendered on HiDPI Canvas. Moving or dragging a pointer melts away a soft radial trail to reveal sharp imagery or card content underneath, then gradually re-condenses after you pause.",
  },
  dependencies: ["lucide-react"],
  usage: `import { FrostedRevealSurface } from "@/components/cuekit/frosted-reveal-surface";

export function Example() {
  return (
    <FrostedRevealSurface
      src="/demo-art/reveal-monolith.webp"
      brushRadius={52}
      refreezeRate={0.28}
      className="h-[300px] w-full max-w-[540px]"
    />
  );
}`,
  recreationPrompt: `Create a standalone React + Tailwind CSS v4 + Lucide + HiDPI Canvas 2D component named FrostedRevealSurface strictly following CueKit's Design Constitution.
Requirements:
- Layers an interactive frosted condensation glass Canvas over an optional \`src\` image or arbitrary \`children\` (with a procedural monochrome monolith SVG fallback when neither is passed).
- Uses a two-buffer Canvas architecture for 60/120fps with zero per-frame CSS blur:
  1. Offscreen frosted sheet computed once on load/resize/theme change (multi-step downscale+upscale optical blur when \`src\` is provided, plus cool theme-aware condensation veil, seamless procedural crystalline grain tile, and subtle edge thickening vignette).
  2. Offscreen alpha mask erased along interpolated pointer segments via destination-out radial gradient brushes (\`brushRadius\`), then gradually restored over time (\`refreezeRate\`) via rAF with automatic sleep once fully refrozen or off-screen (IntersectionObserver + visibilitychange).
- Paints a subtle initial melted reveal sweep on mount (\`initialReveal\`) so the frosted glass effect is legible before interaction.
- Supports controlled (\`cleared\` + \`onClearedChange\`) and uncontrolled (\`defaultCleared\`) states, an optional built-in keyboard-accessible Clear/Re-frost button (customizable labels), Space/Enter keyboard toggling, instant toggle under dynamic prefers-reduced-motion, and full cleanup on unmount.`,
  props: [
    {
      name: "src",
      type: "string",
      description: {
        zh: "底层高清图片路径；加载后会自动生成一次性光学模糊霜层",
        en: "Underlying image path; automatically generates a one-time optically blurred frost layer",
      },
    },
    {
      name: "alt",
      type: "string",
      defaultValue: '"Frosted optical reveal image"',
      description: {
        zh: "底层图片的无障碍描述",
        en: "Accessible alt text for the underlying image",
      },
    },
    {
      name: "children",
      type: "React.ReactNode",
      description: {
        zh: "覆盖在冰霜之下的卡片内容或叠加元素",
        en: "Card or surface content revealed beneath the frost layer",
      },
    },
    {
      name: "brushRadius",
      type: "number",
      defaultValue: "52",
      description: {
        zh: "指针融霜笔触半径（20–120 像素）",
        en: "Radial melting brush radius in CSS pixels (20–120)",
      },
    },
    {
      name: "refreezeRate",
      type: "number",
      defaultValue: "0.28",
      description: {
        zh: "指针移开后的自动回霜速度（0 为不回霜，1 为快速凝结）",
        en: "Speed at which melted frost re-condenses (0 disables refreezing)",
      },
    },
    {
      name: "cleared",
      type: "boolean",
      description: {
        zh: "受控的除霜状态（true 表示完全融化透明）",
        en: "Controlled cleared state (true melts the entire frost sheet)",
      },
    },
    {
      name: "defaultCleared",
      type: "boolean",
      defaultValue: "false",
      description: {
        zh: "非受控初始是否除霜",
        en: "Initial cleared state when uncontrolled",
      },
    },
    {
      name: "onClearedChange",
      type: "(cleared: boolean) => void",
      description: {
        zh: "切换一键除霜或重新结霜时触发的回调",
        en: "Callback fired when toggling between cleared and frosted states",
      },
    },
    {
      name: "initialReveal",
      type: "boolean",
      defaultValue: "true",
      description: {
        zh: "挂载时预绘一道柔和擦痕，首屏即可直观感知霜层材质",
        en: "Paints an organic initial melted arc on mount for immediate visual clarity",
      },
    },
    {
      name: "showClearButton",
      type: "boolean",
      defaultValue: "true",
      description: {
        zh: "是否在右上角显示内置的键盘可达除霜/结霜按钮",
        en: "Shows the built-in keyboard-accessible Clear / Re-frost button",
      },
    },
    {
      name: "clearLabel",
      type: "string",
      defaultValue: '"Clear frost"',
      description: {
        zh: "结霜状态下内置按钮的文案",
        en: "Button label when frost is active",
      },
    },
    {
      name: "refrostLabel",
      type: "string",
      defaultValue: '"Re-frost"',
      description: {
        zh: "除霜状态下内置按钮的文案",
        en: "Button label when frost is cleared",
      },
    },
    {
      name: "ariaLabel",
      type: "string",
      defaultValue: '"Interactive frosted glass surface"',
      description: {
        zh: "交互画布区域的无障碍名称",
        en: "Accessible name for the frosted canvas region",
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
      "AI 生图揭晓、剧透遮罩或艺术摄影的擦拭显影交互",
      "高质感落地页英雄区或新品发布页的凝霜玻璃氛围展示",
      "Interactive frosted glass condensation canvas that melts on pointer sweep and refreezes",
      "Tactile reveal surface over photography or cards with instant keyboard clear toggle",
    ],
    searchTerms: [
      "frost",
      "frosted glass",
      "condensation",
      "ice",
      "melt",
      "refreeze",
      "wipe reveal",
      "scratch",
      "canvas mask",
      "凝霜",
      "冰霜",
      "毛玻璃",
      "擦拭显影",
      "融霜",
      "雾气玻璃",
      "遮罩擦除",
    ],
    visualTags: ["frosted", "canvas", "optical", "tactile", "reveal", "dark-light"],
    interactions: ["pointer-sweep", "drag", "auto-refreeze", "keyboard", "reduced-motion"],
    caveat:
      "外层容器需显式设置高度（如 h-[300px]）；若使用远程跨域图片，需提供允许 CORS 的响应头以便离屏生成光学模糊霜层，否则将退化为半透明冰霜纹理覆层。",
  },
  stageHeight: 370,
};
