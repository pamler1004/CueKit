import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "optical-shade-toggle",
  componentName: "OpticalShadeToggle",
  category: "creative-motion",
  name: {
    zh: "光学遮光帘开关",
    en: "Optical Shade Toggle",
  },
  description: {
    zh: "带精密垂直遮光帘与阻尼手柄的建筑取景窗：下拉遮光帘即可平滑过渡昼夜画面与内嵌状态卡，支持惯性吸附、曝光读数与方向键调控。",
    en: "An architectural aperture frame with a tactile vertical shutter handle. Sweeping the shade down smoothly transitions both the scene and embedded status card from daylight to darkroom focus mode with velocity snap thresholds and full keyboard control.",
  },
  dependencies: ["motion", "lucide-react"],
  usage: `import { OpticalShadeToggle } from "@/components/cuekit/optical-shade-toggle";

export function Example() {
  return (
    <OpticalShadeToggle
      defaultValue={0.28}
      className="h-[300px] w-full max-w-[520px]"
    />
  );
}`,
  recreationPrompt: `Create a standalone React + Tailwind CSS v4 + Motion + Lucide component named OpticalShadeToggle strictly following CueKit's Design Constitution.
Requirements:
- Renders a recessed architectural aperture frame inside a rounded-2xl semantic card with controlled (\`value\` 0..1 + \`onValueChange\`) and uncontrolled (\`defaultValue\`) shutter state.
- Drives shutter height, night-scene vertical clip-path, ambient dimming veil, and pull-bar position via useMotionValue + damped useSpring (stiffness 420, damping 34, mass 0.48) with instant settling under prefers-reduced-motion.
- Features a matte louvered vertical shutter curtain casting a subtle sill shadow, left-bezel graduated scale ticks, top-right monospace EV / percentage telemetry, a tactile vertical slider handle supporting pointer drag, click-to-seek, velocity flick snap and edge snap thresholds, and an embedded bottom status card that transitions cleanly between daylight and darkroom focus styling at 0.5.
- Includes clean procedural daylight/darkroom SVG architectural fallbacks when dayScene/nightScene are omitted, full ARIA vertical slider keyboard navigation (ArrowUp/Down, PageUp/Down, Home/End, Space/Enter toggle), and zero hardcoded hex/gray classes.`,
  props: [
    {
      name: "dayScene",
      type: "React.ReactNode",
      description: {
        zh: "遮光帘开启（接近 0）时显示的日光画面，省略时使用内置建筑矢量场景",
        en: "Daylight layer shown when the shade is open (near 0); falls back to a built-in architectural SVG",
      },
    },
    {
      name: "nightScene",
      type: "React.ReactNode",
      description: {
        zh: "遮光帘下拉（接近 1）时渐显的暗房/夜景画面",
        en: "Darkroom or night scene revealed progressively as the shade sweeps downward",
      },
    },
    {
      name: "value",
      type: "number",
      description: {
        zh: "受控遮光行程（0 为全开日光，1 为全遮暗房）",
        en: "Controlled shutter progress from 0 (open) to 1 (fully drawn)",
      },
    },
    {
      name: "defaultValue",
      type: "number",
      defaultValue: "0.28",
      description: {
        zh: "非受控初始遮光位置（0–1）",
        en: "Initial shutter position (0–1) when uncontrolled",
      },
    },
    {
      name: "onValueChange",
      type: "(value: number) => void",
      description: {
        zh: "拖拽、吸附或键盘调节遮光行程时的回调",
        en: "Callback invoked whenever the shutter position updates",
      },
    },
    {
      name: "snap",
      type: "boolean",
      defaultValue: "true",
      description: {
        zh: "快速轻拂或靠近两端释放时是否自动阻尼吸附至 0 或 1",
        en: "Enables velocity flick snapping and end-zone magnetic snap on release",
      },
    },
    {
      name: "snapThreshold",
      type: "number",
      defaultValue: "0.12",
      description: {
        zh: "两端边缘吸附阈值（0–0.4）",
        en: "Distance from 0 or 1 within which pointer release snaps cleanly",
      },
    },
    {
      name: "dayStatus",
      type: "{ badge: string; title: string; subtitle: string }",
      description: {
        zh: "日光状态下底部内嵌状态卡的文案配置",
        en: "Embedded status card labels displayed in daylight state",
      },
    },
    {
      name: "nightStatus",
      type: "{ badge: string; title: string; subtitle: string }",
      description: {
        zh: "暗房专注状态下底部内嵌状态卡的文案配置",
        en: "Embedded status card labels displayed in darkroom focus state",
      },
    },
    {
      name: "showScale",
      type: "boolean",
      defaultValue: "true",
      description: {
        zh: "是否显示左侧取景窗精密刻度线",
        en: "Displays precision millimeter scale ticks along the left aperture rail",
      },
    },
    {
      name: "ariaLabel",
      type: "string",
      defaultValue: '"Optical window shade shutter"',
      description: {
        zh: "垂直滑块手柄的无障碍标签",
        en: "Accessible label for the vertical shutter slider",
      },
    },
    {
      name: "step",
      type: "number",
      defaultValue: "0.1",
      description: {
        zh: "键盘方向键单步调节幅度（0–1）",
        en: "Keyboard arrow increment in 0..1 units",
      },
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: {
        zh: "禁用拖拽与键盘交互",
        en: "Disables pointer dragging and keyboard interaction",
      },
    },
    {
      name: "className",
      type: "string",
      description: {
        zh: "外层容器尺寸与布局类（需显式高度）",
        en: "Outer container sizing classes (explicit height required)",
      },
    },
  ],
  discovery: {
    category: "motion",
    useCases: [
      "日光模式与暗房专注模式的物理遮光帘切换演示",
      "创作工具或阅读空间中可拖拽调光的氛围/主题控制窗",
      "Tactile vertical window shade toggle transitioning between daylight and darkroom focus states",
      "Interactive shutter slider with velocity snapping and embedded ambient status card",
    ],
    searchTerms: [
      "shade",
      "window shade",
      "shutter",
      "focus switch",
      "theme toggle",
      "darkroom",
      "daylight",
      "curtain",
      "vertical slider",
      "aperture",
      "遮光帘",
      "窗帘开关",
      "专注模式",
      "暗房模式",
      "昼夜切换",
      "垂直滑块",
      "光圈遮罩",
    ],
    visualTags: ["optical", "tactile", "shutter", "spring", "minimal", "dark-light"],
    interactions: ["vertical-drag", "velocity-snap", "keyboard", "reduced-motion"],
    caveat:
      "外层容器需显式指定高度（如 h-[300px]）；若传入自定义 dayScene 与 nightScene 图片，建议使用同构图、同比例素材并设置 size-full object-cover 以确保卷帘扫过时严丝合缝。",
  },
  stageHeight: 370,
};
