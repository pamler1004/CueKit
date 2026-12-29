import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "split-flap-board",
  componentName: "SplitFlapBoard",
  category: "creative-motion",
  name: {
    zh: "机械翻页信息牌",
    en: "Split-Flap Board",
  },
  description: {
    zh: "美术馆级单色机械翻页显示牌：每格由上下两片独立翻板与 1px 金属铰链中缝构成，在 600px 透视下以真实 rotateX 跌落与动态投影逐格错峰翻转，兼容英文、数字、符号与中文字符。",
    en: "A monochrome departure-board split-flap display rendered in 600px perspective. Each mechanical tile splits along a crisp 1px hinge seam with realistic rotateX drop flips, dynamic cast shadows, staggered per-tile cascades, and Latin, digit, symbol, and CJK support.",
  },
  dependencies: ["motion"],
  usage: `import { SplitFlapBoard } from "@/components/cuekit/split-flap-board";

export function Example() {
  return (
    <SplitFlapBoard
      value="READY 60FPS"
      length={12}
      size="md"
      align="center"
    />
  );
}`,
  recreationPrompt: `Create a standalone React 19 + Tailwind CSS v4 + Motion component named SplitFlapBoard following CueKit's Design Constitution.
Requirements:
- Monochrome neutral chassis (bg-muted/55, ring-1 ring-inset ring-foreground/[0.07]) housing fixed-width mechanical character tiles (perspective: 600px) with zero layout jitter.
- Each tile splits a centered font-mono tabular-nums glyph cleanly across upper and lower halves separated by a crisp 1px hinge seam and micro side hinge notches.
- On value change, each changed tile cascades left-to-right (staggerMs) through deterministic intermediate glyphs using 3D rotateX drop flaps (top flap 0 -> -90deg with darkening shade, bottom flap 90deg -> 0 with fading cast shadow).
- Supports uppercase Latin, digits, symbols, and clean CJK character flips (scaled proportionally inside each tile), size ("sm" | "md" | "lg"), fixed length, align ("left" | "center" | "right"), instant static updates under prefers-reduced-motion, clean role="status" accessibility with aria-hidden flap layers, and 100% timer cleanup on unmount or interruption.`,
  props: [
    {
      name: "value",
      type: "string",
      description: {
        zh: "展示的目标文本（支持英文字母、数字、符号及中文字符）",
        en: "Target string displayed across the split-flap tiles (Latin, digits, symbols, and CJK)",
      },
    },
    {
      name: "length",
      type: "number",
      defaultValue: "max(value.length, 8)",
      description: {
        zh: "固定翻页格数量，防止内容变更时看板宽度抖动",
        en: "Fixed number of character tiles to prevent layout jitter",
      },
    },
    {
      name: "size",
      type: '"sm" | "md" | "lg"',
      defaultValue: '"md"',
      description: {
        zh: "翻页格物理尺寸档位",
        en: "Physical tile size preset",
      },
    },
    {
      name: "align",
      type: '"left" | "center" | "right"',
      defaultValue: '"left"',
      description: {
        zh: "文本短于 length 时的对齐方式",
        en: "Horizontal alignment when value is shorter than length",
      },
    },
    {
      name: "staggerMs",
      type: "number",
      defaultValue: "28",
      description: {
        zh: "相邻翻页格从左到右的错峰启动延迟（毫秒）",
        en: "Left-to-right cascade delay between neighboring tiles in ms",
      },
    },
    {
      name: "flipDurationMs",
      type: "number",
      defaultValue: "120",
      description: {
        zh: "单次翻片落位的持续时间（毫秒）",
        en: "Duration of a single mechanical flap drop in ms",
      },
    },
    {
      name: "stepsPerTile",
      type: "number",
      defaultValue: "4",
      description: {
        zh: "每个变化字符落位前经过的中间翻页次数",
        en: "Number of intermediate mechanical flips per changed tile",
      },
    },
    {
      name: "charset",
      type: "string",
      description: {
        zh: "自定义英数字符翻页转轮字符集",
        en: "Custom character reel used for intermediate Latin/digit flips",
      },
    },
    {
      name: "ariaLabel",
      type: "string",
      description: {
        zh: "自定义无障碍播报内容，默认读取 value",
        en: "Custom accessible label; defaults to value",
      },
    },
    {
      name: "className",
      type: "string",
      description: {
        zh: "外框容器附加样式类",
        en: "Additional classes on the board chassis",
      },
    },
  ],
  discovery: {
    category: "motion",
    useCases: [
      "AI 服务状态大屏、部署版本号、延迟指标与在线状态的机械翻页看板",
      "着陆页 Hero 标题、活动倒计时或航班/车站风格动态文字展牌",
      "Departure-board style kinetic split-flap status display for AI telemetry and releases",
      "Monochrome 3D flip typography board with CJK support and reduced-motion fallback",
    ],
    searchTerms: [
      "split flap",
      "flip board",
      "departure board",
      "airport board",
      "kinetic typography",
      "mechanical flip",
      "solari",
      "vestaboard",
      "翻页牌",
      "机械翻页",
      "机场看板",
      "动态字体",
      "状态展板",
    ],
    visualTags: ["minimal", "monochrome", "3d", "kinetic-type", "mechanical", "mono", "dark-light"],
    interactions: ["cascade-flip", "3d-rotateX", "live-text", "reduced-motion"],
    caveat:
      "超长文本会被截断至 length 指定格数；单行超过 16 格时在小屏设备建议配合 size=\"sm\" 或横向滚动容器使用，高频每秒多次更新时会自动中断前次未完成翻页队列并平滑接续。",
  },
  stageHeight: 320,
  featured: true,
};
