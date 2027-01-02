import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "expanding-pill-menu",
  componentName: "ExpandingPillMenu",
  category: "navigation",
  name: {
    zh: "胶囊展开导航菜单",
    en: "Expanding Pill Menu",
  },
  description: {
    zh: "紧凑悬浮胶囊导航栏，点击触发键后基于 ResizeObserver 实测宽高快阻尼弹簧形变为多列分组面板，文字全程零拉伸变形，支持滑块页签、外部点击与 Esc 收起复位焦点。",
    en: "A compact floating pill navbar that morphs in measured width and height via ResizeObserver into a multi-column grouped panel without stretching text, featuring a sliding active tab pill, rotating trigger icon, and Escape/outside-click focus restoration.",
  },
  dependencies: ["motion", "lucide-react"],
  usage: `import { ExpandingPillMenu } from "@/components/cuekit/expanding-pill-menu";

export function Example() {
  return (
    <ExpandingPillMenu
      defaultActiveTab="studio"
      tabs={[
        { value: "studio", label: "Studio" },
        { value: "models", label: "Models" },
        { value: "docs", label: "Docs" },
      ]}
      groups={[
        {
          id: "build",
          heading: "Build",
          items: [
            { id: "canvas", label: "Prompt Canvas", description: "Multi-step graph" },
            { id: "evals", label: "Eval Benchmarks", description: "Latency & drift" },
          ],
        },
      ]}
      onSelectItem={(item) => console.log("Navigate:", item.id)}
    />
  );
}`,
  recreationPrompt: `Create a standalone React + Tailwind CSS v4 + Motion + Lucide component named ExpandingPillMenu strictly following CueKit's Design Constitution.
Requirements:
- A floating neutral capsule navbar (h-11, bg-card, border-border, zero hardcoded colors) displaying optional brand mark, primary horizontal tabs with a sliding high-contrast active indicator (bg-foreground text-background, spring stiffness 460 damping 34), and a trailing size-8 trigger button whose Plus icon rotates 45deg into a close icon.
- Expanding morphs the capsule container in real measured pixel width and height using ResizeObserver + MotionValue + fast-damped spring (stiffness 430, damping 34, mass 0.85). Never use Framer layout projection on the outer shell so text never stretches or scales.
- Clamp both collapsed and expanded widths to the measured host container width so there is zero horizontal overflow at 320px; switch the grouped links grid from 2 columns to 1 column automatically on narrow widths.
- Support controlled/uncontrolled activeTab and open states, roving ArrowLeft/ArrowRight/Home/End keyboard navigation on tabs, outside pointerdown dismissal, and Escape collapse that restores focus to the trigger button.
- Respect prefers-reduced-motion (instant jump, no stagger) and clean up all observers and document listeners on unmount.`,
  props: [
    {
      name: "tabs",
      type: "PillMenuTab[]",
      description: { zh: "顶部胶囊内展示的主页签数组", en: "Primary tabs displayed in the top capsule bar" },
    },
    {
      name: "groups",
      type: "PillMenuGroup[]",
      description: { zh: "展开后呈现的多列分组导航项", en: "Grouped navigation sections revealed when expanded" },
    },
    {
      name: "activeTab / defaultActiveTab",
      type: "string",
      description: { zh: "受控或非受控当前激活页签值", en: "Controlled or initial active tab value" },
    },
    {
      name: "onActiveTabChange",
      type: "(value: string) => void",
      description: { zh: "页签切换时触发的回调", en: "Callback fired when active tab changes" },
    },
    {
      name: "open / defaultOpen",
      type: "boolean",
      defaultValue: "false",
      description: { zh: "受控或非受控展开状态", en: "Controlled or initial expanded panel state" },
    },
    {
      name: "onOpenChange",
      type: "(open: boolean) => void",
      description: { zh: "展开/收起状态变化回调", en: "Callback fired when the menu opens or collapses" },
    },
    {
      name: "onSelectItem",
      type: "(item: PillMenuLink, group: PillMenuGroup) => void",
      description: { zh: "点击分组菜单项时触发", en: "Fired when a grouped navigation item is selected" },
    },
    {
      name: "closeOnSelect",
      type: "boolean",
      defaultValue: "true",
      description: { zh: "点击菜单项后是否自动收起面板", en: "Automatically collapse after picking an item" },
    },
    {
      name: "brand",
      type: "React.ReactNode",
      description: { zh: "左侧可选品牌标识插槽", en: "Optional leading brand mark slot" },
    },
    {
      name: "footer",
      type: "React.ReactNode",
      description: { zh: "展开面板底部的可选元信息行", en: "Optional subtle footer row inside the expanded panel" },
    },
    {
      name: "labels",
      type: "Partial<ExpandingPillMenuLabels>",
      description: { zh: "自定义无障碍区域与按钮名称", en: "Override accessible landmark and button labels" },
    },
  ],
  discovery: {
    category: "navigation",
    useCases: [
      "顶部悬浮胶囊导航栏点击展开多列产品地图",
      "将紧凑标签切换栏与二级分组菜单合二为一的浮动入口",
      "Morphing floating pill navbar that expands into a grouped navigation panel",
      "Compact studio header capsule with sliding tab indicator and rotating plus trigger",
    ],
    searchTerms: [
      "expanding pill",
      "pill menu",
      "morphing nav",
      "floating navbar",
      "grouped menu",
      "glass tab menu",
      "capsule nav",
      "navigation dropdown",
      "胶囊导航",
      "展开菜单",
      "形变导航栏",
      "悬浮菜单",
      "多列导航",
      "标签栏展开",
    ],
    visualTags: ["minimal", "pill", "neutral", "elevated", "spring", "morph", "dark-light"],
    interactions: ["click", "expand-collapse", "sliding-tab", "keyboard", "escape-focus-restore", "reduced-motion"],
    caveat:
      "组件采用相对定位与实测尺寸过渡，不内置 fixed/sticky 吸顶；若作为全局顶栏浮层使用，请由外层容器控制定位层级（z-index）。",
  },
  stageHeight: 360,
};
