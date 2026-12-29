import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "thinking-orb",
  componentName: "ThinkingOrb",
  category: "ai-feedback",
  name: {
    zh: "粒子思考球",
    en: "Thinking Orb",
  },
  description: {
    zh: "由 180 颗物理粒子构成的智能体状态球，在待机、思考、聆听、回答与完成态之间流畅形变，并实时躲避指针扰动。",
    en: "A 180-particle Canvas2D AI orb that morphs smoothly across idle, thinking, listening, responding, and done states while repelling the pointer.",
  },
  dependencies: ["lucide-react"],
  usage: `import { ThinkingOrb } from "@/components/cuekit/thinking-orb";

export function Example() {
  return (
    <ThinkingOrb
      state="thinking"
      size={168}
      interactive
    />
  );
}`,
  recreationPrompt: `Create a standalone React + TypeScript + Canvas2D component named ThinkingOrb with zero third-party animation dependencies.
Requirements:
- Renders ~180 crisp particles in 3D projected onto a HiDPI Canvas2D surface.
- Supports states: "idle" (slow breathing sphere), "thinking" (dual orbiting vortex rings), "listening" (audio-reactive concentric wave ring with optional audioLevel 0..1), "responding" (expanding radial pulse lattice), and "done" (tight calm halo).
- Smooth spring-damped particle interpolation between target formations plus pointer repulsion force field when interactive is true.
- Automatically adapts particle color to light/dark theme via computed CSS color, pauses when offscreen (IntersectionObserver) or tab hidden (visibilitychange), honors prefers-reduced-motion, and cleans up all RAF/observers on unmount.`,
  props: [
    {
      name: "ariaLabel", type: "string",
      description: { zh: "粒子球的无障碍状态与操作说明", en: "Accessible label for the orb and its state" },
    },
    {
      name: "state",
      type: '"idle" | "thinking" | "listening" | "responding" | "done"',
      defaultValue: '"thinking"',
      description: { zh: "当前智能体粒子形态", en: "Active particle formation state" },
    },
    {
      name: "size",
      type: "number",
      defaultValue: "168",
      description: { zh: "画布宽高（像素）", en: "Canvas width and height in CSS pixels" },
    },
    {
      name: "particleCount",
      type: "number",
      defaultValue: "180",
      description: { zh: "粒子总数", en: "Number of rendered particles" },
    },
    {
      name: "audioLevel",
      type: "number",
      defaultValue: "0.45",
      description: { zh: "聆听态下的音量强度（0~1）", en: "Audio amplitude (0..1) used in listening state" },
    },
    {
      name: "interactive",
      type: "boolean",
      defaultValue: "true",
      description: { zh: "是否开启指针排斥与点击波纹交互", en: "Enable pointer repulsion and click impulse" },
    },
    {
      name: "className",
      type: "string",
      description: { zh: "附加样式类名", en: "Optional wrapper classes" },
    },
  ],
  discovery: {
    category: "feedback",
    useCases: [
      "语音助手与 AI Agent 对话界面的核心视觉状态球",
      "可与指针互动的多态粒子思考与聆听反馈",
      "Interactive 3D-projected particle orb for AI agent thinking and voice states",
    ],
    searchTerms: [
      "orb",
      "particles",
      "thinking",
      "voice",
      "agent",
      "canvas",
      "sphere",
      "ai",
      "粒子",
      "思考球",
      "状态球",
      "语音",
      "聆听",
      "智能体",
      "指针躲避",
    ],
    visualTags: ["particles", "orb", "canvas", "3d", "minimal", "neutral", "dark-light"],
    interactions: ["hover", "pointer-repel", "click", "state-morph", "reduced-motion"],
    caveat: "使用 Canvas2D 软件投影渲染，零 WebGL 上下文占用；演示音量滑杆仅模拟音频幅值，实际语音场景需接入 Web Audio API 传入 audioLevel。",
  },
  stageHeight: 360,
  featured: true,
};
