import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "fluid-tabs",
  componentName: "FluidTabs",
  category: "navigation",
  name: {
    zh: "流体标签页",
    en: "Fluid Tabs",
  },
  description: {
    zh: "快阻尼滑动指示器的精密标签栏：鼠标划过时指示器向悬停项延展，点击后收拢到新标签，内容面板按切换方向交叉滑入。支持左右方向键、Home / End 与受控 / 非受控模式。",
    en: "A precision tab bar whose fast-damped indicator stretches toward the hovered tab, snaps to the chosen one, and cross-slides panels by travel direction. Arrow keys, Home/End, and controlled or uncontrolled value.",
  },
  dependencies: ["motion", "lucide-react"],
  usage: `import { FluidTabs } from "@/components/cuekit/fluid-tabs";

export function Example() {
  return (
    <FluidTabs
      defaultValue="overview"
      onValueChange={(value) => console.log(value)}
      tabs={[
        { value: "overview", label: "概览", content: <p>Overview panel</p> },
        { value: "activity", label: "动态", badge: 3, content: <p>Activity panel</p> },
        { value: "settings", label: "设置", content: <p>Settings panel</p> },
      ]}
    />
  );
}`,
  recreationPrompt: `Create a standalone React 19 + Tailwind CSS v4 + Motion component named FluidTabs, strictly following CueKit's Design Constitution (neutral OKLCH tokens, fast-damped motion, zero text distortion).
Requirements:
- Controlled (value + onValueChange) and uncontrolled (defaultValue) API. Roving tabindex with ArrowLeft, ArrowRight, ArrowUp, ArrowDown, Home, End; skips disabled tabs.
- Sliding indicator pill positioned with measured offsetLeft / offsetWidth, animated through MotionValue x + width with a spring (stiffness 460, damping 34). Never animate the indicator with a scale-based layout projection.
- stretchOnHover: while a non-active tab is hovered, the pill spans from the active tab's edge to the hovered tab, then springs onto the clicked tab.
- Tabpanel content cross-slide: the incoming panel enters from x: ±12px with opacity, the outgoing panel leaves toward the opposite side. Direction follows index travel.
- Respect prefers-reduced-motion (duration 0), clean up ResizeObserver and animation frames, and keep text crisp in light and dark themes using bg-muted, bg-card, border-border, text-foreground, text-muted-foreground.`,
  props: [
    {
      name: "tabs",
      type: "FluidTab[]",
      description: {
        zh: "标签定义：value、label、icon、badge、disabled，以及可选的 content 面板内容",
        en: "Tab definitions: value, label, icon, badge, disabled, and optional content panel",
      },
    },
    {
      name: "value",
      type: "string",
      description: { zh: "受控当前标签值", en: "Controlled active tab value" },
    },
    {
      name: "defaultValue",
      type: "string",
      description: { zh: "非受控默认标签值", en: "Initial value when uncontrolled" },
    },
    {
      name: "onValueChange",
      type: "(value: string, tab: FluidTab) => void",
      description: { zh: "标签切换回调", en: "Fired when the active tab changes" },
    },
    {
      name: "stretchOnHover",
      type: "boolean",
      defaultValue: "true",
      description: { zh: "悬停时指示器是否向悬停标签延展", en: "Stretch the indicator toward the hovered tab" },
    },
    {
      name: "ariaLabel",
      type: "string",
      defaultValue: '"标签页"',
      description: { zh: "tablist 的无障碍名称", en: "Accessible name of the tablist" },
    },
    {
      name: "className",
      type: "string",
      description: { zh: "根容器附加类名", en: "Extra class on the root" },
    },
    {
      name: "panelClassName",
      type: "string",
      description: { zh: "内容面板附加类名", en: "Extra class on the tabpanel" },
    },
  ],
  discovery: {
    category: "navigation",
    useCases: [
      "项目详情页的概览 / 动态 / 成员 / 设置切换",
      "结果面板在预览、源码、变更之间切换并按方向滑入",
      "Tab bar with a sliding indicator that stretches toward the hovered tab",
      "Keyboard-accessible tabs with controlled value and inline panels",
    ],
    searchTerms: [
      "tabs",
      "tab bar",
      "tablist",
      "tabpanel",
      "sliding indicator",
      "fluid tabs",
      "animated tabs",
      "direction aware",
      "cross slide",
      "标签页",
      "标签栏",
      "选项卡",
      "滑动指示器",
      "流体",
      "方向键",
      "切换",
    ],
    visualTags: ["minimal", "pill", "neutral", "spring", "tactile", "dark-light"],
    interactions: ["click", "hover", "keyboard", "arrow-keys", "controlled-value", "reduced-motion"],
    caveat:
      "面板按需挂载：只有当前标签（以及正在退场的上一个标签）在 DOM 中，输入框等需要保活的内容请在标签外自行持有状态。标签数量较多时标签栏可横向滚动，但延展悬停效果在 5 个以内最清晰。",
  },
  stageHeight: 400,
};
