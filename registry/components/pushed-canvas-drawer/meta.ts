import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "pushed-canvas-drawer",
  componentName: "PushedCanvasDrawer",
  category: "navigation",
  name: {
    zh: "推拉画布抽屉导航",
    en: "Pushed Canvas Drawer",
  },
  description: {
    zh: "建筑感自包含舞台抽屉导航：展开时将主画布向侧方推开或向下沉降并微缩至 94.5%，露出底层错峰入场的目录面板；点击画布遮罩、按 Esc 或选中路由即平滑滑回全幅并恢复焦点。",
    en: "An architectural self-contained stage drawer that smoothly pushes or drops and scales the main canvas to 94.5% to reveal a staggered navigation panel, restoring cleanly on canvas click, Escape, or route selection.",
  },
  dependencies: ["motion", "lucide-react"],
  usage: `import { PushedCanvasDrawer } from "@/components/cuekit/pushed-canvas-drawer";

export function Example() {
  return (
    <PushedCanvasDrawer
      direction="side"
      defaultValue="overview"
      brand="Studio"
      items={[
        { id: "overview", label: "Overview", meta: "01" },
        { id: "archive", label: "Archive", meta: "02" },
        { id: "settings", label: "Settings", meta: "03" },
      ]}
      className="h-[360px]"
    >
      <div className="p-6">Main canvas content</div>
    </PushedCanvasDrawer>
  );
}`,
  recreationPrompt: `Create a standalone React + Tailwind CSS v4 + Motion + Lucide component named PushedCanvasDrawer strictly following CueKit's Design Constitution.
Requirements:
- Self-contained overflow-hidden rounded-2xl stage container (bg-muted/55) with an underlying navigation panel and a foreground elevated canvas surface (bg-card).
- Support direction: "side" | "top". In "side" mode, opening translates the canvas right by a responsive drawer width (clamped for 320px viewports) and scales it to 0.945 with origin left-center; in "top" mode, opening drops the canvas down by the ResizeObserver-measured top panel height and scales to 0.945 with origin center-top.
- Navigation links enter with restrained stagger (opacity + subtle translate), use neutral bg-card / ring-border active states (no neon accent), and support ArrowUp/ArrowDown (or ArrowLeft/ArrowRight in top mode), Home, and End keyboard navigation.
- Clicking the subtle depth scrim over the pushed canvas, pressing Escape, or selecting an item (when closeOnSelect is true) smoothly glides the canvas back and restores focus to the menu toggle button.
- Support controlled/uncontrolled open and value states, prefers-reduced-motion (disable scale/stagger), and clean up all observers and listeners on unmount.`,
  props: [
    {
      name: "items",
      type: "PushedDrawerItem[]",
      description: { zh: "底层抽屉中展示的导航项列表", en: "Navigation destinations shown in the revealed panel" },
    },
    {
      name: "direction",
      type: '"side" | "top"',
      defaultValue: '"side"',
      description: { zh: "画布推开方向：侧推或整页下沉", en: "Canvas displacement mode: side push or top drop" },
    },
    {
      name: "value / defaultValue",
      type: "string",
      description: { zh: "受控或非受控当前选中项 ID", en: "Controlled or initial active route id" },
    },
    {
      name: "onValueChange",
      type: "(id: string) => void",
      description: { zh: "选中导航项时触发", en: "Callback fired when a destination is picked" },
    },
    {
      name: "open / defaultOpen",
      type: "boolean",
      defaultValue: "false",
      description: { zh: "受控或非受控展开状态", en: "Controlled or initial open state" },
    },
    {
      name: "onOpenChange",
      type: "(open: boolean) => void",
      description: { zh: "抽屉开关状态变化回调", en: "Callback fired when drawer opens or closes" },
    },
    {
      name: "closeOnSelect",
      type: "boolean",
      defaultValue: "true",
      description: { zh: "选定目标后是否自动合回画布", en: "Automatically close drawer when an item is selected" },
    },
    {
      name: "brand",
      type: "React.ReactNode",
      description: { zh: "画布顶栏左侧品牌标题", en: "Leading brand label in the canvas header" },
    },
    {
      name: "headerEnd",
      type: "React.ReactNode",
      description: { zh: "画布顶栏右侧扩展区域", en: "Trailing slot in the canvas header" },
    },
    {
      name: "children",
      type: "React.ReactNode",
      description: { zh: "主画布承载的页面内容", en: "Main canvas content rendered inside the pushed frame" },
    },
  ],
  discovery: {
    category: "navigation",
    useCases: [
      "作品集或画廊类站点点击菜单将整页侧推缩放的沉浸式导航",
      "产品展示页顶部下拉沉降画布露出四格精选入口的导航切换",
      "Side-push canvas drawer navigation with subtle scale and depth scrim",
      "Top-drop stage navigation revealing destination cards above a recessed page",
    ],
    searchTerms: [
      "side push",
      "page drop",
      "pushed drawer",
      "canvas drawer",
      "scale drawer",
      "off-canvas nav",
      "stage navigation",
      "侧推导航",
      "整页下沉",
      "推拉抽屉",
      "画布导航",
      "缩放抽屉",
    ],
    visualTags: ["architectural", "minimal", "neutral", "depth", "drawer", "dark-light"],
    interactions: ["click", "push-scale", "stagger", "keyboard", "escape-focus-restore", "reduced-motion"],
    caveat:
      "组件为自包含舞台容器，请通过 className 为其提供明确高度（例如 h-[360px] 或 h-screen）；路由内容切换由外层依据 value 渲染 children。",
  },
  stageHeight: 410,
};
