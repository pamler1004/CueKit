import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "magnetic-button",
  componentName: "MagneticButton",
  category: "creative-motion",
  name: {
    zh: "磁吸引力按钮",
    en: "Magnetic Button",
  },
  description: {
    zh: "指针进入周边感应场即产生柔和弹簧磁吸位移，内层标签与图标以 0.4 倍视差跟手，叠加随动径向微光与利落按压阻尼。",
    en: "A precision magnetic CTA powered by spring physics that attracts toward the cursor within a proximity field, applies 0.4x inner parallax, follows with a soft radial sheen, and lands with crisp press damping.",
  },
  dependencies: ["motion"],
  usage: `import { ArrowUpRight } from "lucide-react";
import { MagneticButton } from "@/components/cuekit/magnetic-button";

export function Example() {
  return (
    <MagneticButton variant="solid" onClick={() => console.log("Launch")}>
      <span>Deploy Agent</span>
      <ArrowUpRight className="size-4" />
    </MagneticButton>
  );
}`,
  recreationPrompt: `Create a standalone React + Tailwind CSS v4 + Motion component named MagneticButton strictly following CueKit's Design Constitution.
Requirements:
- Uses useMotionValue + useSpring (stiffness 420, damping 28, mass 0.35) for smooth magnetic attraction toward the mouse pointer within a configurable proximity field (default 44px outside bounds), clamping translation to maxOffset (default 12px).
- Applies secondary parallax displacement (default 0.4x via useTransform) to the inner label/icon container for tactile depth.
- Adds a subtle radial pointer-following sheen using useMotionTemplate and theme-aware neutral OKLCH opacity tokens (no harsh glow or rainbow colors).
- Supports variant ("solid" | "outline" | "ghost"), size ("sm" | "md" | "lg"), strength, maxOffset, proximity, parallax, disabled, and crisp press damping (whileTap scale 0.97).
- Uses only neutral semantic tokens (bg-foreground, text-background, bg-card, border-border, bg-muted), respects prefers-reduced-motion by disabling magnetic translation and sheen, ignores touch pointers, and cleans up all window/document listeners on unmount.`,
  props: [
    {
      name: "variant",
      type: '"solid" | "outline" | "ghost"',
      defaultValue: '"solid"',
      description: {
        zh: "按钮外观风格：实心主按钮、细描边按钮或极简幽灵按钮",
        en: "Visual variant: high-contrast solid, bordered outline, or minimal ghost",
      },
    },
    {
      name: "size",
      type: '"sm" | "md" | "lg"',
      defaultValue: '"md"',
      description: {
        zh: "按钮尺寸规格",
        en: "Button size preset",
      },
    },
    {
      name: "strength",
      type: "number",
      defaultValue: "0.28",
      description: {
        zh: "磁吸牵引系数，数值越大跟随幅度越明显",
        en: "Magnetic attraction multiplier controlling pull sensitivity",
      },
    },
    {
      name: "maxOffset",
      type: "number",
      defaultValue: "12",
      description: {
        zh: "最大位移上限（单位 px），防止按钮偏离热区过远",
        en: "Maximum displacement in pixels to keep the target predictable",
      },
    },
    {
      name: "proximity",
      type: "number",
      defaultValue: "44",
      description: {
        zh: "按钮外围磁吸感应场半径（单位 px）",
        en: "Outer proximity radius in pixels where magnetic pull begins",
      },
    },
    {
      name: "parallax",
      type: "number",
      defaultValue: "0.4",
      description: {
        zh: "内层文案与图标的二次视差位移比例",
        en: "Secondary parallax displacement ratio applied to inner content",
      },
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: {
        zh: "禁用交互并停用磁吸场",
        en: "Disables button clicks and magnetic physics",
      },
    },
    {
      name: "className",
      type: "string",
      description: {
        zh: "附加自定义样式类",
        en: "Additional utility classes for the button element",
      },
    },
  ],
  discovery: {
    category: "motion",
    useCases: [
      "首页 Hero 与产品发布页的高质感主 CTA 按钮",
      "工具栏或浮层中带有精密磁吸手感的触发按钮",
      "Precision magnetic call-to-action button with spring physics and pointer sheen",
      "Tactile interactive button with subtle inner parallax depth",
    ],
    searchTerms: [
      "magnetic",
      "button",
      "cta",
      "spring",
      "parallax",
      "sheen",
      "hover",
      "physics",
      "proximity",
      "磁吸",
      "按钮",
      "引力",
      "视差",
      "微光",
      "弹簧",
    ],
    visualTags: ["minimal", "tactile", "spring", "pill", "neutral", "dark-light"],
    interactions: ["hover", "magnetic-pull", "parallax", "press-damping", "keyboard", "reduced-motion"],
    caveat:
      "磁吸感应仅针对鼠标指针生效，触屏设备与 prefers-reduced-motion 环境自动降级为标准静态按压按钮；请为按钮周边保留至少 12px 的视觉留白。",
  },
  stageHeight: 320,
  featured: true,
};
