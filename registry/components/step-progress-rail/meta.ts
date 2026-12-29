import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "step-progress-rail",
  componentName: "StepProgressRail",
  category: "navigation",
  name: {
    zh: "步骤进度轨",
    en: "Step Progress Rail",
  },
  description: {
    zh: "横向多步向导轨道：连接线按行进方向错峰填充，节点在等宽数字与描边打勾之间切换，当前步骤带呼吸光环。已完成步骤可点击回跳，支持受控 currentStep 与方向键 / Home / End。",
    en: "A horizontal wizard rail whose connectors fill with a directional stagger while nodes swap tabular numbers for drawn checkmarks. A breathing ring marks the active step, completed steps are clickable, and currentStep is fully controllable.",
  },
  dependencies: ["motion", "lucide-react"],
  usage: `import { StepProgressRail } from "@/components/cuekit/step-progress-rail";

export function Example() {
  const [step, setStep] = useState(1);
  return (
    <StepProgressRail
      ariaLabel="接入步骤"
      currentStep={step}
      onStepChange={setStep}
      steps={[{ label: "连接仓库" }, { label: "选择组件" }, { label: "生成代码" }, { label: "完成" }]}
    />
  );
}`,
  recreationPrompt: `Create a standalone React 19 + Tailwind CSS v4 + Motion component named StepProgressRail, strictly following CueKit's Design Constitution.
Requirements:
- steps (label, optional description), controlled currentStep / onStepChange or uncontrolled defaultStep (0-based; steps.length means all complete), and allowForward to permit jumping ahead.
- 32px circular nodes: completed = bg-foreground text-background with a drawn check, current = 1.5px foreground border over bg-card, upcoming = border-border and muted numbers. Numbers use font-mono tabular-nums.
- Connectors are 2px bars between nodes. The fill is a motion.div animating scaleX from the left origin over 340ms with ease [0.22, 1, 0.36, 1], staggered 60ms per connector in the travel direction so multi-step jumps flow.
- Active step shows a breathing ring (scale 1 to 1.9, opacity to 0, 1.8s loop). Render it only while the rail is in view (useInView) and never under prefers-reduced-motion.
- Completed steps (and the current step, as a focus stop) are reachable buttons with roving arrow-key and Home/End navigation; aria-current="step" on the active one and a polite live region announcing progress. Reduced motion uses duration 0.`,
  props: [
    {
      name: "steps",
      type: "StepProgressStep[]",
      description: { zh: "步骤定义：label 与可选 description", en: "Step definitions: label and optional description" },
    },
    {
      name: "currentStep",
      type: "number",
      description: {
        zh: "受控当前步骤（从 0 开始）；传 steps.length 表示全部完成",
        en: "Controlled current step (0-based); pass steps.length for an all-complete rail",
      },
    },
    {
      name: "defaultStep",
      type: "number",
      defaultValue: "0",
      description: { zh: "非受控初始步骤", en: "Initial step when uncontrolled" },
    },
    {
      name: "onStepChange",
      type: "(step: number) => void",
      description: { zh: "点击已完成步骤或开启 allowForward 时的回调", en: "Fired when a reachable step is chosen" },
    },
    {
      name: "allowForward",
      type: "boolean",
      defaultValue: "false",
      description: { zh: "是否允许跳到游标之后的步骤", en: "Allow jumping to steps ahead of the cursor" },
    },
    {
      name: "labels",
      type: "Partial<StepProgressRailLabels>",
      description: { zh: "无障碍文案（步骤名称与进度播报），默认中文", en: "Accessible strings (Chinese by default)" },
    },
    {
      name: "ariaLabel",
      type: "string",
      description: { zh: "轨道的无障碍名称", en: "Accessible name of the rail" },
    },
    {
      name: "className",
      type: "string",
      description: { zh: "根容器附加类名", en: "Extra class on the root" },
    },
  ],
  discovery: {
    category: "navigation",
    useCases: [
      "Onboarding、结算、发布流程的步骤指示",
      "可回跳到已完成步骤的多步向导",
      "Wizard stepper with animated connector fill and drawn checkmarks",
      "Checkout or setup progress rail with an all-complete state",
    ],
    searchTerms: [
      "stepper",
      "wizard",
      "progress rail",
      "steps",
      "step indicator",
      "checkout progress",
      "onboarding",
      "checkmark nodes",
      "breathing ring",
      "步骤条",
      "步骤",
      "向导",
      "进度",
      "流程",
      "引导",
      "打勾",
      "呼吸光环",
    ],
    visualTags: ["minimal", "neutral", "rail", "tactile", "dark-light"],
    interactions: ["click", "keyboard", "arrow-keys", "controlled-value", "loop", "reduced-motion"],
    caveat:
      "仅横向布局。标签最多两行并以省略号截断，步骤超过 6 个时请加宽容器或改用纵向列表。呼吸光环只在轨道可见且允许动效时渲染。",
  },
  stageHeight: 380,
};
