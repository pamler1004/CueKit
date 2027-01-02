import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "focal-dot-field",
  componentName: "FocalDotField",
  category: "ai-feedback",
  name: {
    zh: "双焦点点阵场",
    en: "Focal Dot Field",
  },
  description: {
    zh: "18×18 高精度点阵围绕双轨引力焦点呼吸缩放，支持指针牵引与生成、精修、完成三态显影。",
    en: "An 18×18 HiDPI dot matrix breathing around two orbiting gravitational focal points with pointer influence and crisp telemetry.",
  },
  dependencies: ["lucide-react"],
  usage: `import { FocalDotField } from "@/components/cuekit/focal-dot-field";

<FocalDotField
  state="generating"
  label="Generating"
  meta="18×18 · 14/28"
  progress={62}
/>`,
  recreationPrompt:
    "Build a standalone React and Tailwind CSS v4 FocalDotField component rendering an 18×18 HiDPI Canvas dot matrix inside a neutral CueKit card. Animate dot radius, opacity, and subtle gravitational displacement around two smoothly orbiting focal points plus optional pointer hover/drag attraction. Support 'generating', 'refining', and 'complete' states with a crisp telemetry footer (`label`, `meta`, `progress` in `font-mono tabular-nums`). Paint the first frame immediately on mount, pause off-screen via IntersectionObserver + visibilitychange, observe ancestor theme mutations, and render a clean static field under `prefers-reduced-motion: reduce`.",
  props: [
    {
      name: "state",
      type: '"generating" | "refining" | "complete"',
      defaultValue: '"generating"',
      description: {
        zh: "当前生成阶段：双焦点广域采样、向心收束精修或对称定格完成",
        en: "Active phase governing focal orbit radius, contrast convergence, and completion settle",
      },
    },
    {
      name: "label",
      type: "string",
      description: {
        zh: "底部遥测栏状态文案",
        en: "Status text displayed in the telemetry footer",
      },
    },
    {
      name: "progress",
      type: "number",
      description: {
        zh: "可选进度百分比（0..100），以等宽数字展示",
        en: "Optional completion percentage (0..100) formatted with tabular monospace numerals",
      },
    },
    {
      name: "meta",
      type: "string",
      description: {
        zh: "可选次级遥测信息（如步数或耗时）",
        en: "Optional secondary telemetry string such as sampling step or elapsed time",
      },
    },
    {
      name: "gridSize",
      type: "number",
      defaultValue: "18",
      description: {
        zh: "每轴点数（限制在 8..28，默认 18×18）",
        en: "Dots per axis (clamped to 8..28, defaults to 18×18)",
      },
    },
    {
      name: "interactive",
      type: "boolean",
      defaultValue: "true",
      description: {
        zh: "是否在指针悬停或拖拽时施加局部引力影响",
        en: "Apply subtle gravitational attraction under the pointer on hover or drag",
      },
    },
    {
      name: "showFooter",
      type: "boolean",
      defaultValue: "true",
      description: {
        zh: "是否显示底部遥测状态栏",
        en: "Toggle visibility of the bottom telemetry bar",
      },
    },
  ],
  discovery: {
    category: "feedback",
    useCases: [
      "AI 生图 / 视频渲染槽位的潜空间加载占位",
      "模型推理与高耗时生成任务的静谧遥测反馈",
      "AI image or media generation placeholder matrix",
      "Quiet tactile canvas loader with telemetry footer",
    ],
    searchTerms: [
      "点阵加载",
      "双焦点",
      "生成中",
      "生图加载",
      "矩阵呼吸",
      "点阵动效",
      "focal dot field",
      "dot matrix loader",
      "ai generating",
      "image generation",
      "gravitational dots",
      "canvas loader",
    ],
    visualTags: ["neutral", "canvas", "dots", "minimal", "dark-light"],
    interactions: ["hover", "drag", "state-transition"],
    caveat:
      "This component is a visual telemetry canvas and does not execute generation jobs; bind `state` and `progress` to real task status from your backend or stream.",
  },
  stageHeight: 320,
};
