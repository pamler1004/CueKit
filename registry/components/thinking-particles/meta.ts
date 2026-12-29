import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "thinking-particles",
  componentName: "ThinkingParticles",
  category: "ai-feedback",
  name: {
    zh: "流体思考粒子场",
    en: "Thinking Particles",
  },
  description: {
    zh: "由 200 颗高分物理粒子与神经网络细丝构成的流体画布，在待机光环、思考旋涡、流式声波与完成结晶环四种形态间无痕形变，支持指针排斥与视口外自动休眠。",
    en: "A 60fps HiDPI Canvas 2D swarm of ~200 spring-damped particles and spatial-grid filaments that smoothly morph across idle halo, neural vortex, directional stream wave, and crystalline ring states.",
  },
  dependencies: [],
  usage: `import { ThinkingParticles } from "@/components/cuekit/thinking-particles";

export function Example() {
  return (
    <ThinkingParticles
      state="thinking"
      particleCount={200}
      showFilaments
      interactive
    />
  );
}`,
  recreationPrompt: `Create a standalone React + TypeScript + Canvas 2D component named ThinkingParticles with zero external animation dependencies.
Requirements:
- Renders 160–240 crisp particles with spring velocity damping plus subtle O(N) spatial-grid connecting filaments inside a rounded-2xl semantic surface (bg-card, border-border, text-foreground).
- Morphs seamlessly across 4 formations: "idle" (calm breathing dual halo), "thinking" (3-arm swirling neural vortex with pulsing core), "streaming" (directional multi-ribbon wave flowing left-to-right with smooth edge wrap fade), and "done" (8-fold crystalline ring convergence).
- Optional pointer repulsion force field and click impulse when interactive is true.
- Samples computed foreground RGB dynamically for crisp ink in light mode and luminous pearl in dark mode; pauses offscreen via IntersectionObserver and visibilitychange, honors prefers-reduced-motion, and cleans up all observers/RAF on unmount.`,
  props: [
    {
      name: "state",
      type: '"idle" | "thinking" | "streaming" | "done"',
      defaultValue: '"thinking"',
      description: {
        zh: "当前粒子阵型状态",
        en: "Active formation state of the particle swarm",
      },
    },
    {
      name: "particleCount",
      type: "number",
      defaultValue: "200",
      description: {
        zh: "粒子数量（推荐 160–240）",
        en: "Number of rendered particles (recommended 160–240)",
      },
    },
    {
      name: "width",
      type: "number",
      defaultValue: "340",
      description: {
        zh: "容器最大宽度（像素，小屏自动等宽适应）",
        en: "Maximum canvas width in CSS pixels (responsive on narrower viewports)",
      },
    },
    {
      name: "height",
      type: "number",
      defaultValue: "200",
      description: {
        zh: "画布高度（像素）",
        en: "Canvas height in CSS pixels",
      },
    },
    {
      name: "showFilaments",
      type: "boolean",
      defaultValue: "true",
      description: {
        zh: "是否绘制近邻粒子间的微妙神经细丝连接",
        en: "Render subtle connecting filaments between neighboring particles",
      },
    },
    {
      name: "interactive",
      type: "boolean",
      defaultValue: "true",
      description: {
        zh: "是否开启指针排斥与点击波纹扰动",
        en: "Enable pointer repulsion field and click impulse",
      },
    },
    {
      name: "ariaLabel",
      type: "string",
      description: {
        zh: "屏幕阅读器无障碍描述文案",
        en: "Custom accessible label for the canvas image role",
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
      "AI 推理面板、空白生成舞台或 Agent 侧栏的高质感实时视觉反馈",
      "在思考、流式输出与完成态之间提供连续物理过渡的粒子场",
      "Ambient fluid Canvas 2D particle swarm expressing AI thinking and streaming phases",
    ],
    searchTerms: [
      "particles",
      "thinking",
      "swarm",
      "vortex",
      "filaments",
      "neural",
      "streaming",
      "canvas",
      "ai",
      "粒子场",
      "思考粒子",
      "流体粒子",
      "旋涡",
      "神经细丝",
      "智能体反馈",
    ],
    visualTags: ["particles", "canvas", "filaments", "fluid", "minimal", "neutral", "dark-light"],
    interactions: ["hover", "pointer-repel", "click", "state-morph", "reduced-motion"],
    caveat: "使用 Canvas 2D 配合空间网格邻域查找渲染连线，零 WebGL 依赖；在超低端移动设备上可将 particleCount 调至 140–160 或关闭 showFilaments 以进一步降低绘制开销。",
  },
  stageHeight: 380,
  featured: true,
};
