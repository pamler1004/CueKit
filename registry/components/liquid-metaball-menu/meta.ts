import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "liquid-metaball-menu",
  componentName: "LiquidMetaballMenu",
  category: "creative-motion",
  name: {
    zh: "液态融球菜单",
    en: "Liquid Metaball Menu",
  },
  description: {
    zh: "基于原生 SVG Gooey 滤镜（feGaussianBlur + feColorMatrix）与快阻尼弹簧编排的液态操作菜单：4–5 枚子气泡展开时真实拉丝、分裂成独立液滴，收起时回吸融合，顶层图标层独立叠加保持锐利清晰。",
    en: "A tactile floating action menu powered by a genuine SVG gooey filter (feGaussianBlur + feColorMatrix with unique useId) and damped spring choreography so satellite bubbles organically stretch, pinch off, and fuse back while keeping crisp non-blurred icons on a separate overlay layer.",
  },
  dependencies: ["motion", "lucide-react"],
  usage: `import { Code2, Image, Mic, Sparkles } from "lucide-react";
import { LiquidMetaballMenu } from "@/components/cuekit/liquid-metaball-menu";

export function Example() {
  return (
    <LiquidMetaballMenu
      layout="radial"
      items={[
        { id: "generate", label: "Generate", icon: <Sparkles /> },
        { id: "canvas", label: "Canvas", icon: <Image /> },
        { id: "voice", label: "Voice", icon: <Mic /> },
        { id: "code", label: "Snippet", icon: <Code2 /> },
      ]}
      onSelect={(id) => console.log("Selected:", id)}
    />
  );
}`,
  recreationPrompt: `Create a standalone React + Tailwind CSS v4 + Motion + Lucide component named LiquidMetaballMenu strictly following CueKit's Design Constitution.
Requirements:
- Uses a two-layer synchronized architecture:
  1. Liquid Backdrop Layer: an inline SVG containing a unique useId() <filter> composed of <feGaussianBlur> + <feColorMatrix> alpha thresholding + <feComposite operator="atop"> applied to a <g className="fill-foreground"> holding the central trigger circle and satellite droplet circles animated via Motion springs (stiffness 310/380, damping 23/30, subtle stagger) so droplets genuinely stretch liquid bridges and pinch off cleanly. The central orb subtly yields volume (scale 0.92) when droplets emerge.
  2. Crisp Interactive Overlay Layer: completely outside the SVG filter, positioning real semantic <button role="menuitem"> elements and the central trigger button at the exact same spring coordinates so icons and floating tooltip labels remain 100% razor-sharp in both light and dark themes.
- Supports controlled (\`open\` + \`onOpenChange\`) and uncontrolled (\`defaultOpen\`) state, \`layout\` ("radial" | "arc" | "line"), configurable \`radius\`, \`viscosity\` ("subtle" | "medium" | "liquid"), \`closeOnSelect\`, custom \`triggerIcon\`, outside-click & Escape closing, Arrow-key focus cycling, prefers-reduced-motion fallback (disables SVG goo filter and spring bounce), and complete document listener cleanup on unmount.`,
  props: [
    {
      name: "items",
      type: "LiquidMetaballItem[]",
      description: {
        zh: "从中心球分裂出的操作气泡列表（推荐 3–6 项）",
        en: "Action droplets emerging from the central trigger (recommended 3–6 items)",
      },
    },
    {
      name: "open",
      type: "boolean",
      description: {
        zh: "受控展开状态",
        en: "Controlled open state",
      },
    },
    {
      name: "defaultOpen",
      type: "boolean",
      defaultValue: "false",
      description: {
        zh: "非受控初始展开状态",
        en: "Initial open state when uncontrolled",
      },
    },
    {
      name: "onOpenChange",
      type: "(open: boolean) => void",
      description: {
        zh: "展开或收起状态切换时的回调",
        en: "Callback fired when the open state changes",
      },
    },
    {
      name: "onSelect",
      type: "(id: string) => void",
      description: {
        zh: "点击或键盘激活某个液滴操作项时的回调",
        en: "Callback fired when an action droplet is activated",
      },
    },
    {
      name: "layout",
      type: '"radial" | "arc" | "line"',
      defaultValue: '"radial"',
      description: {
        zh: "液滴展开几何排布：环状、上方扇弧或水平横排",
        en: "Spatial geometry of emerging droplets: radial ring, upper arc, or horizontal line",
      },
    },
    {
      name: "radius",
      type: "number",
      defaultValue: "82",
      description: {
        zh: "液滴中心到主球中心的展开半径（px），横排模式下换算为间距",
        en: "Radial distance in pixels from trigger center (used to derive spacing in line layout)",
      },
    },
    {
      name: "viscosity",
      type: '"subtle" | "medium" | "liquid"',
      defaultValue: '"medium"',
      description: {
        zh: "液态粘稠度档位，控制模糊半径与阈值矩阵带来的拉丝融合强度",
        en: "Surface-tension viscosity preset controlling blur radius and alpha-matrix fusion",
      },
    },
    {
      name: "closeOnSelect",
      type: "boolean",
      defaultValue: "true",
      description: {
        zh: "选中子操作后是否自动收起菜单并回焦触发按钮",
        en: "Whether selecting an item automatically merges the menu closed",
      },
    },
    {
      name: "triggerIcon",
      type: "React.ReactNode",
      description: {
        zh: "自定义中心触发球图标（默认 Plus，展开时旋转 45° 变为关闭态）",
        en: "Custom icon rendered inside the central trigger orb (defaults to Plus)",
      },
    },
    {
      name: "ariaLabel",
      type: "string",
      defaultValue: '"Toggle liquid action menu"',
      description: {
        zh: "中心触发按钮的无障碍名称",
        en: "Accessible name for the central trigger button",
      },
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: {
        zh: "禁用菜单展开与操作项触发",
        en: "Disables menu toggling and item actions",
      },
    },
    {
      name: "className",
      type: "string",
      description: {
        zh: "附加到根容器的自定义样式类",
        en: "Additional utility classes for the root container",
      },
    },
  ],
  discovery: {
    category: "motion",
    useCases: [
      "AI 创作画布、笔记工具或移动端角落的悬浮快捷指令球",
      "带有有机液态分裂手感的径向/扇形快捷操作菜单",
      "Floating action menu with authentic SVG gooey metaball fusion and sharp icon overlay",
      "Creative radial, arc, or horizontal action toolbar with damped spring droplets",
    ],
    searchTerms: [
      "liquid",
      "metaball",
      "gooey",
      "goo",
      "fab",
      "floating menu",
      "radial menu",
      "svg filter",
      "droplet",
      "blob",
      "液态",
      "融球",
      "粘连",
      "菜单",
      "悬浮球",
      "液滴",
      "径向菜单",
    ],
    visualTags: ["gooey", "metaball", "svg-filter", "spring", "floating", "minimal", "dark-light"],
    interactions: ["click", "gooey-fusion", "spring-stagger", "hover-tooltip", "keyboard", "reduced-motion"],
    caveat:
      "SVG feGaussianBlur + feColorMatrix 滤镜在极端高密度并发实例下会增加合成开销，建议单页同时只保留 1–2 个展开实例；在 prefers-reduced-motion 环境下自动关闭滤镜并回退为清晰位移动效。",
  },
  stageHeight: 340,
  featured: true,
};
