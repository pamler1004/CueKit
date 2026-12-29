import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "effort-galaxy-slider",
  componentName: "EffortGalaxySlider",
  category: "ai-feedback",
  name: {
    zh: "星轨推理强度滑块",
    en: "Effort Galaxy Slider",
  },
  description: {
    zh: "将推理深度（Low / Medium / High / Max）映射为实时高分 Canvas 2D 轨道粒子星系：拖动滑块或点击刻度时，粒子密度、轨道角速度、引力凝聚度与星核光环平滑联动。",
    en: "An AI reasoning-effort control whose Low / Medium / High / Max detents continuously drive a HiDPI Canvas 2D orbital particle galaxy—scaling particle density, angular velocity, gravitational cohesion, and core rings.",
  },
  dependencies: [],
  usage: `import { useState } from "react";
import { EffortGalaxySlider, type EffortLevel } from "@/components/cuekit/effort-galaxy-slider";

export function Example() {
  const [effort, setEffort] = useState<EffortLevel>("medium");

  return (
    <EffortGalaxySlider
      value={effort}
      onValueChange={setEffort}
      label="Reasoning Effort"
    />
  );
}`,
  recreationPrompt: `Build a standalone React + TypeScript + Tailwind CSS v4 component named EffortGalaxySlider with zero third-party animation dependencies.
Requirements:
- Renders a neutral museum-grade card (rounded-2xl, border-border, bg-card) with an integrated HiDPI Canvas 2D orbital galaxy stage above a tactile 4-step slider track ("low" | "medium" | "high" | "max").
- A single 3-substep spring integrator (stiffness 420, damping 32) drives both the slider thumb and the galaxy physics: particle visibility ratio (up to 240 particles), orbital angular velocity, spiral arm cohesion, 1–4 elliptical orbital rings, and a crisp monochromatic starlight corona at "max".
- Supports controlled (value + onValueChange) and uncontrolled (defaultValue) modes, pointer capture dragging with pointercancel revert, clickable segmented detent buttons, and full keyboard navigation (Arrow keys, Home, End, PageUp, PageDown) with ARIA slider semantics.
- Dynamically samples computed foreground RGB so light mode uses crisp ink tones and dark mode uses luminous pearl tones; pauses via IntersectionObserver and visibilitychange, honors prefers-reduced-motion with a static constellation snapshot, and cleans up all observers/RAF on unmount.`,
  props: [
    {
      name: "value",
      type: '"low" | "medium" | "high" | "max"',
      description: {
        zh: "受控模式下的当前推理强度档位",
        en: "Controlled reasoning effort level",
      },
    },
    {
      name: "defaultValue",
      type: '"low" | "medium" | "high" | "max"',
      defaultValue: '"medium"',
      description: {
        zh: "非受控模式下的默认推理强度档位",
        en: "Initial reasoning effort level when uncontrolled",
      },
    },
    {
      name: "onValueChange",
      type: "(value: EffortLevel) => void",
      description: {
        zh: "用户松手或按键确认新档位时触发的回调",
        en: "Callback fired when a new effort level is committed",
      },
    },
    {
      name: "label",
      type: "string",
      defaultValue: '"Reasoning Effort"',
      description: {
        zh: "星轨舞台左上角标题及无障碍 slider 名称",
        en: "Stage header caption and accessible slider label",
      },
    },
    {
      name: "levels",
      type: "Partial<Record<EffortLevel, { label?: string; hint?: string }>>",
      description: {
        zh: "自定义各档位文案与提示说明，便于国际化或业务定制",
        en: "Custom display labels and hints per effort level for localization",
      },
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: {
        zh: "是否禁用滑块拖拽与键盘切换",
        en: "Disable pointer and keyboard interaction",
      },
    },
    {
      name: "className",
      type: "string",
      description: {
        zh: "附加到卡片容器的样式类名",
        en: "Optional classes applied to the card wrapper",
      },
    },
  ],
  discovery: {
    category: "feedback",
    useCases: [
      "AI 对话与 Agent 设置面板中的推理深度（Thinking / Reasoning Effort）调节器",
      "用物理粒子星系直观反馈算力预算与思考深度的交互滑块",
      "Tactile reasoning-effort selector with live orbital particle feedback for LLM model controls",
    ],
    searchTerms: [
      "effort",
      "reasoning",
      "galaxy",
      "slider",
      "thinking budget",
      "compute",
      "orbital",
      "particles",
      "detent",
      "ai",
      "推理强度",
      "思考深度",
      "星轨",
      "粒子滑块",
      "算力调节",
      "档位滑块",
    ],
    visualTags: ["particles", "canvas", "slider", "orbital", "minimal", "neutral", "dark-light"],
    interactions: ["drag", "click", "keyboard", "spring", "controlled", "reduced-motion"],
    caveat: "组件仅管理前端推理强度状态并渲染本地 Canvas 2D 粒子物理，不直接发起模型 API 请求；需在 onValueChange 中映射到实际模型的 reasoning_effort 或 thinking budget 参数。",
  },
  stageHeight: 380,
  featured: true,
};
