import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "floating-pill-navbar",
  componentName: "FloatingPillNavbar",
  category: "navigation",
  name: {
    zh: "悬浮胶囊导航",
    en: "Floating Pill Navbar",
  },
  description: {
    zh: "抬升的中性胶囊导航栏：柔和的 bg-muted/70 高亮即时跟随指针，当前路由由快阻尼弹簧实心胶囊标出。下滚时按实测宽度平滑收成“品牌标记 + 当前路由 + 快捷按钮”的紧凑态，回到顶部附近自动还原。",
    en: "An elevated neutral pill navbar with an instant pointer-following hover highlight and a spring-driven active pill. It morphs into a compact brand + active route + quick action state on scroll through measured widths, and restores near the top.",
  },
  dependencies: ["motion", "lucide-react"],
  usage: `import { FloatingPillNavbar } from "@/components/cuekit/floating-pill-navbar";

export function Example() {
  return (
    <FloatingPillNavbar
      defaultValue="overview"
      onValueChange={(value) => router.push(value)}
      brand={{ label: "Acme", onClick: () => router.push("/") }}
      action={{ label: "新建", onClick: createProject }}
      items={[
        { value: "overview", label: "概览" },
        { value: "activity", label: "动态" },
        { value: "members", label: "成员" },
      ]}
    />
  );
}`,
  recreationPrompt: `Create a standalone React 19 + Tailwind CSS v4 + Motion component named FloatingPillNavbar, strictly following CueKit's Design Constitution.
Requirements:
- items (value, label, optional icon) with controlled value / onValueChange or uncontrolled defaultValue. Roving tabindex with ArrowLeft, ArrowRight, Home, End.
- Optional brand (icon, label, href or onClick) and action (icon, label, onClick). In condensed mode the brand keeps only its mark and the action folds down to its icon.
- Condensing is driven by a controlled condensed prop or by condenseOnScroll + scrollRef (default: window) with hysteresis around condenseAt (56px).
- Folded items animate between width: "auto" and width: 0 through measured pixels with opacity; hidden items become inert. Never use a Framer layout projection on the bar: text must never be scaled.
- The active pill is positioned with getBoundingClientRect deltas and MotionValue x + width: spring stiffness 460, damping 34 for selection changes, and the same 260ms ease [0.22, 1, 0.36, 1] as the folds while the bar morphs.
- Hover highlight uses bg-muted/70 and snaps instantly under the pointer (no trailing spring); it fades on leave. A ResizeObserver re-measures after font swaps or resizes.
- Tokens: bg-card, border-border, bg-foreground for the active pill, text-background. Reduced motion uses duration 0. Remove scroll listeners and observers on unmount.`,
  props: [
    {
      name: "items",
      type: "PillNavItem[]",
      description: { zh: "路由项：value、label、icon", en: "Routes: value, label, icon" },
    },
    {
      name: "value",
      type: "string",
      description: { zh: "受控当前路由", en: "Controlled active route" },
    },
    {
      name: "defaultValue",
      type: "string",
      description: { zh: "非受控默认路由", en: "Initial route when uncontrolled" },
    },
    {
      name: "onValueChange",
      type: "(value: string) => void",
      description: { zh: "路由切换回调", en: "Fired when the active route changes" },
    },
    {
      name: "brand",
      type: "{ icon?; label?; href?; onClick? }",
      description: { zh: "左侧品牌区，紧凑态只保留标记", en: "Leading brand; keeps only its mark when condensed" },
    },
    {
      name: "action",
      type: '{ icon?; label; onClick?; "aria-label"? }',
      description: { zh: "右侧快捷按钮，紧凑态收成图标", en: "Trailing quick action; folds to its icon when condensed" },
    },
    {
      name: "condensed",
      type: "boolean",
      description: { zh: "受控紧凑态；缺省时由 condenseOnScroll 驱动", en: "Controlled condensed state; otherwise driven by condenseOnScroll" },
    },
    {
      name: "condenseOnScroll",
      type: "boolean",
      defaultValue: "false",
      description: { zh: "滚动超过阈值时自动进入紧凑态", en: "Condense automatically once scrolled past the threshold" },
    },
    {
      name: "scrollRef",
      type: "React.RefObject<HTMLElement | null>",
      description: { zh: "用于自动收起的滚动容器，缺省监听 window", en: "Scroll container for auto condensing, defaults to window" },
    },
    {
      name: "condenseAt",
      type: "number",
      defaultValue: "56",
      description: { zh: "触发紧凑态的滚动距离（px），带迟滞", en: "Scroll distance that triggers condensing (px), with hysteresis" },
    },
    {
      name: "ariaLabel",
      type: "string",
      defaultValue: '"主导航"',
      description: { zh: "nav 的无障碍名称", en: "Accessible name of the nav landmark" },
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
      "SaaS 工作台顶部的悬浮主导航",
      "滚动后收成品牌 + 当前页面的紧凑顶栏",
      "Floating pill navbar with pointer-following hover and a solid active pill",
      "Sticky site navigation that condenses on scroll and expands at the top",
    ],
    searchTerms: [
      "navbar",
      "navigation bar",
      "pill nav",
      "floating nav",
      "sticky header",
      "condensed nav",
      "shrink on scroll",
      "active pill",
      "hover highlight",
      "胶囊导航",
      "悬浮导航",
      "顶栏",
      "导航栏",
      "滚动收起",
      "紧凑态",
      "品牌标记",
    ],
    visualTags: ["minimal", "pill", "neutral", "elevated", "spring", "dark-light"],
    interactions: ["click", "hover", "scroll", "keyboard", "arrow-keys", "controlled-value", "reduced-motion"],
    caveat:
      "组件本身不负责吸顶定位：请在外层使用 sticky 或 fixed。自动收起只监听一个滚动容器（或 window），不会读取页面总滚动进度；路由到内容的映射由 onValueChange 的调用方处理。",
  },
  stageHeight: 440,
};
