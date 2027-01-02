import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "ascii-inspection-lens",
  componentName: "AsciiInspectionLens",
  category: "creative-motion",
  name: {
    zh: "ASCII 字符检视镜",
    en: "ASCII Inspection Lens",
  },
  description: {
    zh: "随指针阻尼跟随的圆形光学检视镜：通过离屏 Canvas 实时采样画面明度，在镜内重绘为等宽 ASCII 密度字符，配有精密刻度圈与 (X, Y) 坐标遥测。",
    en: "A damped pointer-following circular optical lens that samples underlying image luminance via an offscreen Canvas in real time, redrawing the lens interior as crisp monospace ASCII density glyphs with precision bezel ticks and live (X, Y) coordinate telemetry.",
  },
  dependencies: [],
  usage: `import { AsciiInspectionLens } from "@/components/cuekit/ascii-inspection-lens";

export function Example() {
  return (
    <AsciiInspectionLens
      src="/demo-art/gallery-colonnade.webp"
      charset=" .:-=+*#%@"
      lensRadius={76}
      cellSize={7}
      className="h-[300px] w-full max-w-[540px]"
    />
  );
}`,
  recreationPrompt: `Create a standalone React + Tailwind CSS v4 + HiDPI Canvas 2D component named AsciiInspectionLens strictly following CueKit's Design Constitution.
Requirements:
- Renders a full-bleed rounded-2xl framed stage with zero external dependencies beyond React.
- Loads an optional \`src\` image with object-fit: cover sampling into an offscreen Canvas (falling back cleanly to a high-contrast procedural monochrome architectural light study if \`src\` is omitted or fails/taints).
- Paints a resting circular optical inspection lens immediately on mount at \`initialPosition\` so it looks complete before hover.
- Tracks pointer hover, touch drag, and keyboard arrow navigation with framerate-independent exponential damping in requestAnimationFrame (instant snap under prefers-reduced-motion).
- Clips the lens interior to a darkroom optical well, aligns monospace glyph sampling to scene coordinates, maps pixel luminance through \`charset\` (\` .:-=+*#%@\`), \`contrast\`, and \`invert\`, adds a spherical glass sheen, 12 precision bezel ticks, a delicate center crosshair, and a live monospace (X, Y, L%) telemetry badge.
- Cleans up ResizeObserver, IntersectionObserver, matchMedia listener, and requestAnimationFrame on unmount.`,
  props: [
    {
      name: "src",
      type: "string",
      description: {
        zh: "待检视的图片地址；省略或加载失败时自动降级为内置建筑光影画布",
        en: "Image source to inspect; falls back to a built-in procedural monochrome architectural study",
      },
    },
    {
      name: "alt",
      type: "string",
      defaultValue: '"Optical ASCII inspection scene"',
      description: {
        zh: "检视画面的无障碍替代描述",
        en: "Accessible description of the inspected image canvas",
      },
    },
    {
      name: "charset",
      type: "string",
      defaultValue: '" .:-=+*#%@"',
      description: {
        zh: "按暗到亮排列的等宽字符映射表",
        en: "Monospace character ramp ordered from darkest to brightest luminance",
      },
    },
    {
      name: "lensRadius",
      type: "number",
      defaultValue: "76",
      description: {
        zh: "圆形检视镜半径（CSS 像素）",
        en: "Circular lens radius in CSS pixels",
      },
    },
    {
      name: "cellSize",
      type: "number",
      defaultValue: "7",
      description: {
        zh: "ASCII 采样网格步长（像素，越小越精细）",
        en: "Luminance sampling grid pitch in CSS pixels",
      },
    },
    {
      name: "contrast",
      type: "number",
      defaultValue: "1.25",
      description: {
        zh: "镜内像素明度对比度倍率（0.5–2.5）",
        en: "Luminance contrast multiplier inside the lens (0.5–2.5)",
      },
    },
    {
      name: "invert",
      type: "boolean",
      defaultValue: "false",
      description: {
        zh: "反转明暗字符映射方向",
        en: "Inverts the luminance-to-character ramp mapping",
      },
    },
    {
      name: "initialPosition",
      type: "{ x: number; y: number }",
      defaultValue: "{ x: 0.54, y: 0.48 }",
      description: {
        zh: "挂载时的归一化默认停泊坐标（0–1）",
        en: "Initial resting lens position in normalized 0..1 coordinates",
      },
    },
    {
      name: "showTelemetry",
      type: "boolean",
      defaultValue: "true",
      description: {
        zh: "是否显示右下角 (X, Y) 坐标与平均明度等宽遥测标签",
        en: "Shows the bottom-right monospace (X, Y) and luminance telemetry readout",
      },
    },
    {
      name: "ariaLabel",
      type: "string",
      defaultValue: '"ASCII optical inspection lens"',
      description: {
        zh: "可聚焦画布的无障碍交互名称",
        en: "Accessible label for keyboard-driven lens movement",
      },
    },
    {
      name: "className",
      type: "string",
      description: {
        zh: "外层画布容器尺寸类（需显式高度）",
        en: "Outer container sizing classes (explicit height required)",
      },
    },
  ],
  discovery: {
    category: "motion",
    useCases: [
      "AI 视觉理解、图像编码器或像素采样原理的交互式展示",
      "创意作品集封面或摄影画廊的 ASCII 光学检视效果",
      "Interactive pointer-following ASCII luminance lens over photography or generative art",
      "Monochrome optical inspection widget with live coordinate and brightness telemetry",
    ],
    searchTerms: [
      "ascii",
      "asciify",
      "lens",
      "inspection",
      "luminance",
      "monochrome",
      "canvas",
      "glyph",
      "cursor lens",
      "optics",
      "字符透镜",
      "像素采样",
      "字符画",
      "光学检视镜",
      "指针跟随",
      "明度映射",
    ],
    visualTags: ["ascii", "canvas", "optical", "monochrome", "telemetry", "dark-light"],
    interactions: ["pointer-follow", "drag", "keyboard", "offscreen-pause", "reduced-motion"],
    caveat:
      "跨域图片需支持 CORS（Access-Control-Allow-Origin）才能被离屏 Canvas 读取像素；若发生跨域污染，组件会自动降级为内置建筑光影画布以确保镜内 ASCII 渲染不中断。",
  },
  stageHeight: 370,
};
