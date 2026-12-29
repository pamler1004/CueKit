import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "dot-matrix-status",
  componentName: "DotMatrixStatus",
  category: "ai-feedback",
  name: {
    zh: "点阵状态胶囊",
    en: "Dot Matrix Status",
  },
  description: {
    zh: "内嵌 5×5 或 7×7 精密 LED 点阵的触感中性状态胶囊，通过真实多帧像素编舞（波纹、环绕、雷达扫描、逐笔对勾、错号脉冲）表达 AI 六种状态，并支持等宽计时。",
    en: "A tactile neutral pill housing a crisp 5×5 or 7×7 HiDPI LED dot matrix with multi-frame pixel choreography (wave, orbit, radar sweep, stroke checkmark, cross pulse) and optional tabular elapsed counter.",
  },
  dependencies: [],
  usage: `import { DotMatrixStatus } from "@/components/cuekit/dot-matrix-status";

export function Example() {
  return (
    <DotMatrixStatus
      status="searching"
      label="Searching docs"
      matrixSize={5}
      showElapsed
    />
  );
}`,
  recreationPrompt: `Create a standalone React + TypeScript + Tailwind CSS v4 component named DotMatrixStatus with zero third-party animation dependencies.
Requirements:
- Renders a tactile neutral pill (rounded-full, border-border, bg-card) with a recessed circular LED matrix well on the left, a measured-width status label in the center (smooth CSS width transition via ResizeObserver so text never stretches), and an optional tabular-nums elapsed timer on the right.
- Draws a 5×5 or 7×7 HiDPI Canvas 2D LED grid with smooth phosphor rise/decay per pixel across 6 semantic states: "idle" (breathing center + corner anchors), "queued" (marching horizontal wave), "thinking" (diagonal harmonic field + perimeter orbit trail), "searching" (rotating sky-accent radar sweep), "done" (emerald stroke-by-stroke checkmark settle), and "error" (rose X cross pulse).
- Neutral foreground colors for idle/queued/thinking; semantic sky/emerald/rose accents strictly for searching/done/error; dynamically adapts to light/dark themes via computed color sampling.
- Renders as a focusable button when onClick is passed or a polite live status region otherwise; pauses offscreen via IntersectionObserver/visibilitychange, honors prefers-reduced-motion with clear static glyphs, and cleans up all observers/RAF on unmount.`,
  props: [
    {
      name: "status",
      type: '"idle" | "queued" | "thinking" | "searching" | "done" | "error"',
      defaultValue: '"thinking"',
      description: {
        zh: "当前 AI 状态与对应点阵像素编舞",
        en: "Semantic status controlling matrix choreography and accent",
      },
    },
    {
      name: "label",
      type: "string",
      description: {
        zh: "状态文案（留空时回退为状态默认英文名）",
        en: "Status text displayed next to the dot matrix",
      },
    },
    {
      name: "matrixSize",
      type: "5 | 7",
      defaultValue: "5",
      description: {
        zh: "LED 点阵分辨率（5×5 或 7×7）",
        en: "Dot-matrix grid dimension (5×5 or 7×7)",
      },
    },
    {
      name: "showElapsed",
      type: "boolean",
      defaultValue: "false",
      description: {
        zh: "是否显示右侧等宽耗时计数器",
        en: "Display an elapsed timer on the right side of the pill",
      },
    },
    {
      name: "elapsedSeconds",
      type: "number",
      description: {
        zh: "受控耗时秒数（传入后覆盖内部自动计时）",
        en: "Controlled elapsed seconds overriding the internal counter",
      },
    },
    {
      name: "size",
      type: '"sm" | "md" | "lg"',
      defaultValue: '"md"',
      description: {
        zh: "胶囊与点阵尺寸预设",
        en: "Pill height and matrix scale preset",
      },
    },
    {
      name: "onClick",
      type: "() => void",
      description: {
        zh: "点击回调（传入时胶囊自动转为可聚焦按钮）",
        en: "Optional click handler that promotes the pill to a button",
      },
    },
    {
      name: "className",
      type: "string",
      description: {
        zh: "附加样式类名",
        en: "Optional wrapper classes",
      },
    },
  ],
  discovery: {
    category: "feedback",
    useCases: [
      "对话消息顶部或工具栏中的紧凑 AI 状态徽章（排队、思考、检索、完成、异常）",
      "用硬件感 LED 点阵替代千篇一律的 Spinner 加载圈",
      "Compact hardware-inspired LED dot-matrix status pill for AI agent telemetry",
    ],
    searchTerms: [
      "dot matrix",
      "led",
      "pixel",
      "status",
      "badge",
      "pill",
      "radar",
      "thinking",
      "searching",
      "loader",
      "点阵",
      "像素状态",
      "状态胶囊",
      "雷达扫描",
      "思考指示器",
      "加载状态",
    ],
    visualTags: ["dot-matrix", "led", "pill", "badge", "canvas", "minimal", "neutral", "dark-light"],
    interactions: ["click", "status-transition", "timer", "reduced-motion"],
    caveat: "点阵绘制基于单次 Canvas 2D 循环与余辉衰减，无需外部图标动画库；若需与服务端真实耗时对齐，建议通过 elapsedSeconds 传入受控数值。",
  },
  stageHeight: 340,
  featured: true,
};
