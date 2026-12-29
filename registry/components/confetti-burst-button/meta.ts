import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "confetti-burst-button",
  componentName: "ConfettiBurstButton",
  category: "creative-motion",
  name: {
    zh: "画廊级微粒礼花按钮",
    en: "Confetti Burst Button",
  },
  description: {
    zh: "克制的画廊级庆祝触发按钮：点击时由高分屏 Canvas 2D 浮层向斜上方扇形抛射带空气阻力、重力与 3D 翻滚的质感微粒，内置单色与珍珠香槟翡翠双色板及计数微标，落定后自动零开销停帧卸载。",
    en: "A restrained, gallery-grade celebratory trigger backed by a high-DPI Canvas 2D particle overlay with launch cone velocity, air drag, gravity, and 3D tumble rotation across curated monochrome or subtle pearl-champagne-emerald palettes, shutting down its rAF loop cleanly once settled.",
  },
  dependencies: ["motion", "lucide-react"],
  usage: `import { ConfettiBurstButton } from "@/components/cuekit/confetti-burst-button";

export function Example() {
  return (
    <ConfettiBurstButton
      label="Ship release"
      palette="subtle"
      defaultCount={12}
      onBurst={(count) => console.log("Celebrated:", count)}
    />
  );
}`,
  recreationPrompt: `Create a standalone React + Tailwind CSS v4 + Motion + Lucide component named ConfettiBurstButton strictly following CueKit's Design Constitution.
Requirements:
- Trigger button with crisp press damping (whileTap scale 0.96), Sparkles icon, controlled/uncontrolled click counter badge (count, defaultCount, onCountChange, showCount) rendered with font-mono tabular-nums and subtle numeric transition.
- On click, launches a restrained upward velocity cone of Canvas 2D particles from the button's exact viewport coordinates onto a high-DPI (devicePixelRatio) fixed pointer-events-none canvas overlay mounted on document.body only while animating.
- Realistic frame-rate-independent particle physics: launch cone velocity, air drag, gravity, gentle lateral drift, 3D tumble rotation (scaleY cosine flip + ribbon/square/diamond geometry), and smooth fade-out.
- Supports palette ("monochrome" | "subtle"): monochrome adapts neutral OKLCH tones to light/dark theme; subtle pairs refined pearl, graphite, warm champagne, and muted emerald sparks (never gaudy rainbow clutter).
- Cleanly cancels rAF and removes the overlay canvas once all particles settle or on unmount. Under prefers-reduced-motion, skips particles and shows a subtle confirmation pulse while still updating count.`,
  props: [
    {
      name: "label",
      type: "string",
      defaultValue: '"Celebrate"',
      description: {
        zh: "按钮主文案",
        en: "Primary button label",
      },
    },
    {
      name: "palette",
      type: '"monochrome" | "subtle"',
      defaultValue: '"monochrome"',
      description: {
        zh: "微粒配色：极简中性单色或珍珠/石墨/香槟/翡翠克制色板",
        en: "Particle palette: neutral monochrome or refined pearl/graphite/champagne/emerald",
      },
    },
    {
      name: "particleCount",
      type: "number",
      defaultValue: "34",
      description: {
        zh: "单次点击发射的微粒数量",
        en: "Number of particles launched per click",
      },
    },
    {
      name: "count",
      type: "number",
      description: {
        zh: "受控点击计数",
        en: "Controlled click count value",
      },
    },
    {
      name: "defaultCount",
      type: "number",
      defaultValue: "0",
      description: {
        zh: "非受控初始点击计数",
        en: "Initial click count when uncontrolled",
      },
    },
    {
      name: "onCountChange",
      type: "(count: number) => void",
      description: {
        zh: "计数变化回调",
        en: "Fired whenever the click counter increments",
      },
    },
    {
      name: "showCount",
      type: "boolean",
      defaultValue: "true",
      description: {
        zh: "是否在按钮内显示计数微标",
        en: "Whether to display the numeric click counter badge",
      },
    },
    {
      name: "onBurst",
      type: "(count: number) => void",
      description: {
        zh: "每次触发礼花抛射时的回调",
        en: "Callback fired on each celebration burst",
      },
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: {
        zh: "是否禁用按钮",
        en: "Disables button clicks",
      },
    },
    {
      name: "className",
      type: "string",
      description: {
        zh: "附加自定义样式类",
        en: "Additional utility classes",
      },
    },
  ],
  discovery: {
    category: "motion",
    useCases: [
      "版本发布、任务完成、点赞喝彩与里程碑达成时的克制庆祝动效",
      "带真实抛物线物理与自动停帧回收的高性能 Canvas 微粒按钮",
      "Gallery-grade celebratory button with high-DPI Canvas 2D confetti physics and counter badge",
      "Monochrome or champagne-emerald micro-confetti trigger without rainbow visual clutter",
    ],
    searchTerms: [
      "confetti",
      "burst",
      "celebrate",
      "particles",
      "canvas",
      "physics",
      "button",
      "counter",
      "礼花",
      "彩纸",
      "庆祝",
      "粒子",
      "喷射",
      "按钮",
      "计数",
    ],
    visualTags: ["minimal", "canvas", "particles", "tactile", "pill", "neutral", "dark-light"],
    interactions: ["click", "particle-burst", "counter", "keyboard", "reduced-motion"],
    caveat:
      "粒子画布在动画期间临时挂载于 document.body 顶层以防被卡片 overflow-hidden 裁切，微粒全部落定或组件卸载后会自动停帧并销毁节点；高频连点时内置 240 粒子性能上限。",
  },
  stageHeight: 320,
  featured: true,
};
