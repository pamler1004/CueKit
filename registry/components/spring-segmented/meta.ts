import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "spring-segmented",
  componentName: "SpringSegmented",
  category: "controls",
  name: {
    zh: "弹簧分段选择器",
    en: "Spring Segmented Control",
  },
  description: {
    zh: "带快阻尼共享弹簧滑块与左右方向键导航的高质感分段切换器，支持图标、等宽计数徽章与受控/非受控模式。",
    en: "A crisp segmented control with a taut shared-layout spring thumb, arrow-key navigation, optional icons, and tabular count badges.",
  },
  dependencies: ["motion"],
  usage: `import { SpringSegmented } from "@/components/cuekit/spring-segmented";

export function Example() {
  return (
    <SpringSegmented
      defaultValue="reason"
      options={[
        { value: "fast", label: "极速" },
        { value: "reason", label: "深度推理" },
        { value: "creative", label: "创意" },
      ]}
    />
  );
}`,
  recreationPrompt: `Create a standalone React + Tailwind CSS v4 + Motion component named SpringSegmented strictly following CueKit's Design Constitution.
Requirements:
- Supports controlled (value + onValueChange) and uncontrolled (defaultValue) modes, plus optional icon and tabular count badge per option.
- Uses Framer Motion layoutId shared spring indicator (stiffness 450, damping 34) that glides cleanly beneath the active option without jitter.
- Full WAI-ARIA radiogroup/tablist keyboard support: ArrowLeft, ArrowRight, Home, End move focus and selection cleanly; skips disabled options.
- Respects prefers-reduced-motion and uses semantic OKLCH neutral tokens (bg-muted, bg-card, border-border, text-foreground, text-muted-foreground).`,
  props: [
    {
      name: "options",
      type: "SegmentedOption[]",
      description: { zh: "选项列表（value、label、icon、badge、disabled）", en: "Array of selectable segment options" },
    },
    {
      name: "value",
      type: "string",
      description: { zh: "受控当前选中值", en: "Controlled active value" },
    },
    {
      name: "defaultValue",
      type: "string",
      description: { zh: "非受控默认选中值", en: "Initial value when uncontrolled" },
    },
    {
      name: "onValueChange",
      type: "(value: string) => void",
      description: { zh: "选项切换回调", en: "Fired when active option changes" },
    },
    {
      name: "size",
      type: '"sm" | "md"',
      defaultValue: '"md"',
      description: { zh: "控件高度规格（h-8 或 h-9）", en: "Control height size" },
    },
    {
      name: "fullWidth",
      type: "boolean",
      defaultValue: "false",
      description: { zh: "是否平分父容器宽度", en: "Stretch options evenly across container width" },
    },
  ],
  discovery: {
    category: "controls",
    useCases: [
      "模型档位（极速 / 推理 / 专家）、视图切换（网格 / 列表 / 代码）的分段器",
      "带共享弹簧滑块与键盘导航的选项切换栏",
      "Spring-animated segmented tab control with keyboard navigation and count badges",
    ],
    searchTerms: [
      "segmented",
      "tabs",
      "switcher",
      "radio",
      "spring",
      "selector",
      "分段",
      "选择器",
      "切换",
      "标签栏",
      "滑块",
      "弹簧",
      "模型档位",
    ],
    visualTags: ["minimal", "pill", "spring", "tactile", "neutral", "dark-light"],
    interactions: ["click", "keyboard", "arrow-keys", "layout-spring", "reduced-motion"],
    caveat: "建议单组分段不超过 5 项且标签保持简短；选项过多时应改用下拉选择器或命令面板。",
  },
  stageHeight: 320,
  featured: true,
};
