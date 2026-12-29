import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "ink-reveal-slider",
  componentName: "InkRevealSlider",
  category: "creative-motion",
  name: {
    zh: "墨韵对比幕帘",
    en: "Ink Reveal Slider",
  },
  description: {
    zh: "高质感双层画面对比幕帘：支持阻尼跟手拖拽、浮动手柄速度微倾与方向键微调，内置「墨韵羽化」有机柔波与「利落分幕」建筑直切两种模式。",
    en: "A high-craft interactive comparison curtain with damped pointer spring tracking, subtle velocity-driven handle tilt, keyboard Left/Right control, and two reveal modes: organic feathered ink wave or crisp architectural curtain split.",
  },
  dependencies: ["motion", "lucide-react"],
  usage: `import { InkRevealSlider } from "@/components/cuekit/ink-reveal-slider";

export function Example() {
  return (
    <InkRevealSlider
      mode="ink"
      defaultValue={50}
      beforeLabel="Before"
      afterLabel="After"
      before={<div className="size-full bg-muted" />}
      after={<div className="size-full bg-foreground" />}
      className="h-[280px] w-full max-w-[520px]"
    />
  );
}`,
  recreationPrompt: `Create a standalone React + Tailwind CSS v4 + Motion + Lucide component named InkRevealSlider strictly following CueKit's Design Constitution.
Requirements:
- Renders two full-bleed comparison layers (\`before\` and \`after\`) inside a rounded-2xl bordered stage with controlled (\`value\` + \`onValueChange\`) and uncontrolled (\`defaultValue\`) state in the 0–100 range.
- Drives split position with useMotionValue + damped useSpring (stiffness 420, damping 34, mass 0.45) for smooth pointer dragging and click-to-seek glides.
- Supports two reveal modes:
  1. "curtain": razor-sharp clip-path inset(0 remain% 0 0) with a crisp vertical architectural hairline.
  2. "ink": organic soft feathered wave edge built with a multi-layered vector SVG <mask> (unique useId) whose layered harmonic wave contours bow gently in response to horizontal drag velocity with zero per-frame CSS blur filters.
- Includes a floating tactile grab handle that tilts subtly with drag velocity (clamped <= 8.5 deg, settling smoothly to 0), displays an optional monospace percentage badge while dragging or focused, hides corner scene labels when the divider approaches them, supports full keyboard slider navigation (Arrows, Shift+Arrow, PageUp/PageDown, Home/End, ARIA slider semantics), respects prefers-reduced-motion, and cleans up ResizeObserver and rAF handles on unmount.`,
  props: [
    {
      name: "before",
      type: "React.ReactNode",
      description: {
        zh: "左侧被揭露层的内容（画布、SVG、图片或任意 React 节点）",
        en: "Content rendered on the left revealed layer",
      },
    },
    {
      name: "after",
      type: "React.ReactNode",
      description: {
        zh: "右侧底层对比画面内容",
        en: "Content rendered on the right base layer",
      },
    },
    {
      name: "value",
      type: "number",
      description: {
        zh: "受控分割位置（0–100 百分比）",
        en: "Controlled split position from 0 to 100",
      },
    },
    {
      name: "defaultValue",
      type: "number",
      defaultValue: "50",
      description: {
        zh: "非受控初始分割位置（0–100）",
        en: "Initial split position (0–100) when uncontrolled",
      },
    },
    {
      name: "onValueChange",
      type: "(value: number) => void",
      description: {
        zh: "拖拽、点击或键盘调整分割位置时触发的回调",
        en: "Callback fired whenever the split position updates",
      },
    },
    {
      name: "mode",
      type: '"curtain" | "ink"',
      defaultValue: '"ink"',
      description: {
        zh: "分割边缘样式：ink 为有机柔波墨韵羽化，curtain 为利落建筑直线分幕",
        en: "Reveal edge style: organic feathered ink wave or crisp architectural split",
      },
    },
    {
      name: "beforeLabel",
      type: "string",
      description: {
        zh: "左上角浮动场景标签，幕帘靠近时自动淡隐避免遮挡",
        en: "Optional top-left scene badge that fades out when approached",
      },
    },
    {
      name: "afterLabel",
      type: "string",
      description: {
        zh: "右上角浮动场景标签，幕帘靠近时自动淡隐避免遮挡",
        en: "Optional top-right scene badge that fades out when approached",
      },
    },
    {
      name: "ariaLabel",
      type: "string",
      defaultValue: '"Image comparison slider"',
      description: {
        zh: "滑块手柄的无障碍标签",
        en: "Accessible label for the comparison slider handle",
      },
    },
    {
      name: "showPercentage",
      type: "boolean",
      defaultValue: "true",
      description: {
        zh: "拖拽或键盘聚焦时在手柄上方显示等宽实时百分比读数",
        en: "Shows a monospace percentage chip above the handle while dragging or focused",
      },
    },
    {
      name: "step",
      type: "number",
      defaultValue: "5",
      description: {
        zh: "方向键单步调节幅度（按住 Shift 加倍）",
        en: "Keyboard arrow increment in percent (doubled with Shift)",
      },
    },
    {
      name: "clickToSeek",
      type: "boolean",
      defaultValue: "true",
      description: {
        zh: "允许点击画面任意位置使幕帘弹簧平滑滑至目标处",
        en: "Allows clicking anywhere on the frame to spring-glide the divider there",
      },
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: {
        zh: "禁用拖拽、点击与键盘交互",
        en: "Disables pointer and keyboard interaction",
      },
    },
    {
      name: "className",
      type: "string",
      description: {
        zh: "附加到外层舞台容器的样式类（需指定高度或宽高比）",
        en: "Additional classes for the outer stage container (set height or aspect ratio)",
      },
    },
  ],
  discovery: {
    category: "motion",
    useCases: [
      "AI 生图精修前后、超分辨率放大或光影重绘效果对比展示",
      "明暗双主题界面、设计改版或建筑渲染昼夜变化交互对比",
      "Before/after image and UI comparison curtain with organic feathered ink wave edge",
      "Interactive damped comparison slider with velocity-tilting handle and keyboard support",
    ],
    searchTerms: [
      "compare",
      "comparison",
      "before after",
      "slider",
      "curtain",
      "ink",
      "reveal",
      "mask",
      "split",
      "wipe",
      "对比",
      "幕帘",
      "墨韵",
      "羽化",
      "前后对比",
      "滑块",
      "修图对比",
    ],
    visualTags: ["comparison", "curtain", "ink-mask", "spring", "tactile", "minimal", "dark-light"],
    interactions: ["drag", "click-to-seek", "velocity-tilt", "keyboard", "reduced-motion"],
    caveat:
      "外层容器需显式提供高度（如 h-[300px]）或 aspect-ratio；墨韵模式依赖内联 SVG mask，建议为 before 与 after 传入铺满容器（size-full）的同比例内容以获得最佳对齐效果。",
  },
  stageHeight: 340,
  featured: true,
};
