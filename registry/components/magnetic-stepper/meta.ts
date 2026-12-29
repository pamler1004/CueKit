import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "magnetic-stepper",
  componentName: "MagneticStepper",
  category: "controls",
  name: {
    zh: "磁阻微调步进器",
    en: "Magnetic Stepper",
  },
  description: {
    zh: "融合机械按键与水平拖曳微调的精密仪器数字步进器：等宽滚动数字配合底部光学微刻度尺实时联动，越过上下限时触发对数弹性阻尼与弹簧复位，支持 Shift 粗/细步进与完整 spinbutton 键盘导航。",
    en: "A precision instrument numeric stepper combining tactile click detents with horizontal drag-scrubbing on the readout well. Features rolling tabular-nums digits, a synchronized micro-tick optical ruler, logarithmic rubber-band bounds, Shift step modifiers, and full spinbutton keyboard access.",
  },
  dependencies: ["motion", "lucide-react"],
  usage: `import { MagneticStepper } from "@/components/cuekit/magnetic-stepper";

export function Example() {
  return (
    <MagneticStepper
      defaultValue={24}
      min={0}
      max={120}
      step={1}
      shiftStep={10}
      unit="px"
      label="Blur radius"
    />
  );
}`,
  recreationPrompt: `Create a standalone React 19 + Tailwind CSS v4 + Motion + Lucide component named MagneticStepper following CueKit's Design Constitution.
Requirements:
- Flanking tactile decrement (−) and increment (+) detent buttons (active:scale-[0.95], hold-to-repeat) around a central drag-scrubbable readout well.
- Rolling font-mono tabular-nums digits keyed from the units column right-to-left with fast direction-aware vertical transitions (AnimatePresence popLayout) and optional unit suffix (px, ms, K).
- Subtle precision micro-tick optical ruler along the bottom of the readout well masked at both edges and driven 1:1 by a MotionValue transform with zero React re-renders during pixel scrubbing.
- Logarithmic rubber-band overscroll resistance when scrubbing past min/max with crisp spring snap-back (stiffness 450, damping 32) on release.
- Controlled (value + onValueChange) and uncontrolled (defaultValue), Shift coarse/fine step support, full role="spinbutton" ARIA attributes and Arrow/PageUp/PageDown/Home/End keyboard navigation, prefers-reduced-motion compliance, and full cleanup.`,
  props: [
    {
      name: "value",
      type: "number",
      description: {
        zh: "受控当前数值",
        en: "Controlled numeric value",
      },
    },
    {
      name: "defaultValue",
      type: "number",
      defaultValue: "24",
      description: {
        zh: "非受控初始数值",
        en: "Initial value when uncontrolled",
      },
    },
    {
      name: "onValueChange",
      type: "(value: number) => void",
      description: {
        zh: "数值变更回调",
        en: "Callback invoked when the value changes",
      },
    },
    {
      name: "min",
      type: "number",
      defaultValue: "0",
      description: {
        zh: "允许的下限值（越界触发对数阻尼回弹）",
        en: "Minimum bound (triggers logarithmic rubber-band resistance)",
      },
    },
    {
      name: "max",
      type: "number",
      defaultValue: "100",
      description: {
        zh: "允许的上限值（越界触发对数阻尼回弹）",
        en: "Maximum bound (triggers logarithmic rubber-band resistance)",
      },
    },
    {
      name: "step",
      type: "number",
      defaultValue: "1",
      description: {
        zh: "常规单步增减量",
        en: "Base step increment",
      },
    },
    {
      name: "shiftStep",
      type: "number",
      defaultValue: "step * 10",
      description: {
        zh: "按住 Shift 时的步进量（可设为大步粗调或小数精调）",
        en: "Step increment while holding Shift (supports coarse or fine values)",
      },
    },
    {
      name: "fineStep",
      type: "number",
      description: {
        zh: "可选按住 Alt / Option 时的精细步进量",
        en: "Optional fine step increment while holding Alt / Option",
      },
    },
    {
      name: "unit",
      type: "string",
      description: {
        zh: "显示在数值右侧的等宽单位后缀（如 px、ms、K）",
        en: "Optional monospace unit suffix (e.g. px, ms, K)",
      },
    },
    {
      name: "precision",
      type: "number",
      description: {
        zh: "固定小数位数；省略时根据 step 自动推断",
        en: "Fixed decimal places; automatically inferred from step if omitted",
      },
    },
    {
      name: "sensitivity",
      type: "number",
      defaultValue: "12",
      description: {
        zh: "水平拖动每步进一档所需的像素距离",
        en: "Horizontal drag distance in pixels per step increment",
      },
    },
    {
      name: "label",
      type: "string",
      defaultValue: '"Numeric stepper"',
      description: {
        zh: "spinbutton 与增减按钮的无障碍名称",
        en: "Accessible label for the spinbutton and detent buttons",
      },
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: {
        zh: "禁用按键、拖动与键盘交互",
        en: "Disables buttons, scrubbing, and keyboard input",
      },
    },
    {
      name: "className",
      type: "string",
      description: {
        zh: "容器附加样式类",
        en: "Additional classes on the outer container",
      },
    },
  ],
  discovery: {
    category: "controls",
    useCases: [
      "AI 模型参数（Temperature、Context Window、延迟预算）的精密旋钮式数值微调",
      "设计工具属性栏中支持点击与水平拖曳的像素/角度/间距输入器",
      "Precision numeric stepper with scrubbable value well, micro-tick ruler, and elastic bounds",
      "Accessible spinbutton control with rolling tabular digits and Shift coarse/fine stepping",
    ],
    searchTerms: [
      "stepper",
      "number input",
      "scrub",
      "scrubbable",
      "spinbutton",
      "numeric",
      "counter",
      "dial",
      "ruler",
      "rubber band",
      "magnetic",
      "步进器",
      "微调",
      "数值输入",
      "拖动调节",
      "刻度尺",
      "阻尼",
    ],
    visualTags: ["minimal", "tactile", "instrument", "mono", "neutral", "spring", "dark-light"],
    interactions: ["click", "drag-scrub", "rubber-band", "rolling-digits", "keyboard", "shift-modifier", "reduced-motion"],
    caveat:
      "中央数值槽支持水平拖曳与键盘步进，但未内置直接键入任意数字的文本框；若业务需要一次性输入大跨度精确值，建议在旁边提供快捷预设或普通数字输入框。",
  },
  stageHeight: 320,
  featured: true,
};
