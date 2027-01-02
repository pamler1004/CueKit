import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "ambient-voice-glow",
  componentName: "AmbientVoiceGlow",
  category: "ai-feedback",
  name: {
    zh: "语音边缘浮光",
    en: "Ambient Voice Glow",
  },
  description: {
    zh: "柔和的光学浮光从界面边缘有机升起，随实时音量与待机、聆听、思考、回复状态平滑起伏。",
    en: "A restrained optical glow rises organically from the perimeter of a voice surface, responding smoothly to live audio level and state.",
  },
  dependencies: ["lucide-react"],
  usage: `import { AmbientVoiceGlow } from "@/components/cuekit/ambient-voice-glow";

<AmbientVoiceGlow
  state="listening"
  level={0.62}
  statusLabel="Listening"
  title="Summarize today's design review into three actions."
/>`,
  recreationPrompt:
    "Build a standalone React and Tailwind CSS v4 AmbientVoiceGlow surface using HiDPI Canvas 2D and requestAnimationFrame. Render layered harmonic optical lobes and a hairline bottom aperture rim that rise organically from the lower perimeter in response to a normalized `level` (0..1) and `state` ('idle' | 'listening' | 'thinking' | 'speaking'). Keep the palette refined neutral silver with subtle ice-sky dispersion tuned for both light and dark CueKit tokens, render an immediate first frame, pause off-screen via IntersectionObserver + visibilitychange, and fall back to a crisp static horizon glow when `prefers-reduced-motion: reduce` is active.",
  props: [
    {
      name: "state / defaultState",
      type: '"idle" | "listening" | "thinking" | "speaking"',
      defaultValue: '"listening"',
      description: {
        zh: "受控或非受控的语音交互状态，决定光晕的律动形态与扫描模式",
        en: "Controlled or uncontrolled voice state governing lobe cadence and aperture motion",
      },
    },
    {
      name: "onStateChange",
      type: "(state: VoiceGlowState) => void",
      description: {
        zh: "内置交互开关切换状态时的回调",
        en: "Callback fired when the built-in mic toggle switches state",
      },
    },
    {
      name: "level / defaultLevel",
      type: "number",
      defaultValue: "0.42",
      description: {
        zh: "归一化音量能量（0 到 1），实时驱动光晕高度、边沿包覆与声波振幅",
        en: "Normalized audio energy in [0, 1] driving glow rise, edge wrap, and crest amplitude",
      },
    },
    {
      name: "title / subtitle",
      type: "string",
      description: {
        zh: "可选语音转写标题与辅助说明文案，亦可通过 children 自定义内容区",
        en: "Optional transcript headline and helper text; override the body with children",
      },
    },
    {
      name: "height",
      type: "number",
      defaultValue: "208",
      description: {
        zh: "语音表面最小高度（px）",
        en: "Minimum height of the voice surface in pixels",
      },
    },
    {
      name: "interactive",
      type: "boolean",
      defaultValue: "false",
      description: {
        zh: "是否在右上角显示可切换聆听/待机的麦克风按钮",
        en: "Display a built-in microphone toggle button in the top-right corner",
      },
    },
  ],
  discovery: {
    category: "feedback",
    useCases: [
      "AI 语音对话浮层与实时麦克风反馈",
      "语音输入卡片的边缘音量可视化",
      "AI voice assistant surface with reactive edge luminescence",
      "Live microphone input feedback panel",
    ],
    searchTerms: [
      "语音浮光",
      "语音光晕",
      "音量反馈",
      "声场",
      "麦克风",
      "语音助手",
      "边缘发光",
      "voice glow",
      "ambient voice",
      "audio reactive",
      "speech feedback",
      "microphone",
      "voice assistant",
      "luminous edge",
    ],
    visualTags: ["neutral", "canvas", "optical-glow", "dark-light", "audio"],
    interactions: ["reactive-level", "state-transition", "click", "keyboard"],
    caveat:
      "The component visualizes a normalized `level` prop (0..1) and does not open Web Audio or microphone streams itself; feed AnalyserNode RMS values from the host app.",
  },
  stageHeight: 320,
};
