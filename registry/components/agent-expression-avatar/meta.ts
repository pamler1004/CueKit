import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "agent-expression-avatar",
  componentName: "AgentExpressionAvatar",
  category: "ai-feedback",
  name: {
    zh: "智能体表情头像",
    en: "Agent Expression Avatar",
  },
  description: {
    zh: "极简光学仪器风格的智能体表情头像，支持五种状态表情、三种几何外壳与指针视线跟随。",
    en: "A minimalist optical-instrument agent avatar with five expressive modes, three geometric shells, natural blinking, and pointer-tracking gaze.",
  },
  dependencies: [],
  usage: `import { AgentExpressionAvatar } from "@/components/cuekit/agent-expression-avatar";

<AgentExpressionAvatar
  expression="curious"
  shell="aperture"
  size={128}
  trackPointer
/>`,
  recreationPrompt:
    "Build a standalone React and Tailwind CSS v4 AgentExpressionAvatar rendered on HiDPI Canvas 2D with critically damped requestAnimationFrame gaze physics. Support 5 expressions ('idle' | 'curious' | 'thinking' | 'listening' | 'sleeping') and 3 minimalist machined-optical shell geometries ('aperture' | 'monolith' | 'visor'). Track pointer movement smoothly with hyperbolic tangent clamping, natural periodic blinking and micro-saccades, settle cleanly when the pointer leaves, pause off-screen via IntersectionObserver, and render static crisp poses under `prefers-reduced-motion: reduce`.",
  props: [
    {
      name: "expression / defaultExpression",
      type: '"idle" | "curious" | "thinking" | "listening" | "sleeping"',
      defaultValue: '"idle"',
      description: {
        zh: "受控或非受控的表情模式，控制眼形、扫视节奏与外圈反馈",
        en: "Controlled or uncontrolled expressive mode governing eye pose, scan cadence, and halo rings",
      },
    },
    {
      name: "onExpressionChange",
      type: "(expression: AgentExpression) => void",
      description: {
        zh: "点击或键盘激活头像切换表情时的回调",
        en: "Callback fired when clicking or pressing Enter/Space cycles the expression",
      },
    },
    {
      name: "shell",
      type: '"aperture" | "monolith" | "visor"',
      defaultValue: '"aperture"',
      description: {
        zh: "光学外壳几何形态：圆形光圈、方碑或横向目镜",
        en: "Optical housing silhouette: circular aperture, rounded monolith, or wide visor",
      },
    },
    {
      name: "size",
      type: "number",
      defaultValue: "128",
      description: {
        zh: "画布显示边长（px）",
        en: "Rendered square canvas size in pixels",
      },
    },
    {
      name: "trackPointer",
      type: "boolean",
      defaultValue: "true",
      description: {
        zh: "是否平滑跟随视口内的指针视线",
        en: "Smoothly follow pointer coordinates across the viewport",
      },
    },
    {
      name: "gazeTarget",
      type: "{ x: number; y: number } | null",
      defaultValue: "null",
      description: {
        zh: "可选外部归一化视线向量（-1..1），传入时优先于指针跟踪",
        en: "Optional external normalized gaze vector (-1..1) overriding pointer tracking",
      },
    },
  ],
  discovery: {
    category: "feedback",
    useCases: [
      "AI 助手会话头部的活体状态头像",
      "多智能体协作面板中的角色状态指示器",
      "Expressive AI assistant avatar for chat headers and agent presence",
      "Interactive pointer-tracking bot indicator",
    ],
    searchTerms: [
      "智能体头像",
      "表情头像",
      "机器人头像",
      "眼神跟随",
      "视线跟踪",
      "状态表情",
      "agent avatar",
      "bot avatar",
      "expression avatar",
      "gaze tracking",
      "optical face",
      "ai mascot",
      "assistant presence",
    ],
    visualTags: ["neutral", "canvas", "avatar", "optical", "dark-light"],
    interactions: ["pointer-tracking", "click", "keyboard", "state-transition"],
    caveat:
      "Pointer gaze listens on `window` pointermove and settles on blur/leave; touch devices without hover naturally fall back to ambient micro-saccades or explicit `gazeTarget` coordinates.",
  },
  stageHeight: 320,
};
