import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "breadcrumb-morph",
  componentName: "BreadcrumbMorph",
  category: "navigation",
  name: {
    zh: "形变面包屑",
    en: "Morphing Breadcrumb",
  },
  description: {
    zh: "路径变深时把中间层级平滑折叠成带计数的 … 胶囊，每一段都按实测宽度展开收起、文字不变形。点击胶囊弹出快阻尼弹簧浮层列出隐藏层级，支持方向键、Escape、外点击关闭与路径选择回调。",
    en: "Deep paths condense intermediate levels into a counted … pill through measured width, never a scaled layout. The pill opens a crisp spring popover of hidden levels with arrow keys, Escape, outside-click dismiss, and a selection callback.",
  },
  dependencies: ["motion", "lucide-react"],
  usage: `import { BreadcrumbMorph } from "@/components/cuekit/breadcrumb-morph";

export function Example() {
  return (
    <BreadcrumbMorph
      maxVisible={4}
      defaultValue="release"
      onValueChange={(id, index) => router.goTo(id, index)}
      items={[
        { id: "home", label: "首页", iconOnly: true },
        { id: "library", label: "素材库" },
        { id: "recordings", label: "录音" },
        { id: "2026", label: "2026" },
        { id: "tokyo", label: "东京" },
        { id: "release", label: "night-take-03.wav" },
      ]}
    />
  );
}`,
  recreationPrompt: `Create a standalone React 19 + Tailwind CSS v4 + Motion component named BreadcrumbMorph, strictly following CueKit's Design Constitution.
Requirements:
- items (id, label, optional icon, href, iconOnly), maxVisible (min 3), and a controlled value / onValueChange or uncontrolled defaultValue API.
- When items exceed maxVisible, keep the first crumb, the last (maxVisible - 2) crumbs, and replace the middle with an ellipsis pill that shows the hidden count in font-mono tabular-nums.
- Every crumb lives in its own motion.li animated between width: "auto" and width: 0 with opacity. Widths are measured pixels only: never wrap the list in a Framer layout projection, so labels never warp while the trail condenses or unfolds.
- The pill toggles a popover (role="listbox") listing the hidden levels with a two-digit level index. Enter/Space opens and focuses the first option, ArrowUp/ArrowDown/Home/End move, Escape closes and restores focus to the pill, Tab and outside pointerdown or focus dismiss.
- Popover enters with a spring (stiffness 480, damping 34) from the top-left origin and exits in 140ms. Options hover with bg-muted text-foreground and an inset ring, never a harsh solid highlight. aria-current="page" on the current crumb. Reduced motion uses duration 0.`,
  props: [
    {
      name: "items",
      type: "BreadcrumbItem[]",
      description: {
        zh: "路径层级：id、label、icon、href、iconOnly",
        en: "Trail levels: id, label, icon, href, iconOnly",
      },
    },
    {
      name: "maxVisible",
      type: "number",
      defaultValue: "4",
      description: { zh: "折叠前最多显示的层级数（最小 3）", en: "Maximum visible crumbs before condensing (min 3)" },
    },
    {
      name: "value",
      type: "string",
      description: { zh: "受控当前层级 id，默认为最后一项", en: "Controlled current crumb id, defaults to the last item" },
    },
    {
      name: "defaultValue",
      type: "string",
      description: { zh: "非受控初始层级 id", en: "Initial current id when uncontrolled" },
    },
    {
      name: "onValueChange",
      type: "(id: string, index: number) => void",
      description: { zh: "点击任意层级或隐藏层级后触发", en: "Fired after a visible or hidden level is chosen" },
    },
    {
      name: "labels",
      type: 'Partial<{ nav; expand; hidden; current }>',
      description: { zh: "无障碍文案，默认中文", en: "Accessible strings (Chinese by default)" },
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
      "文件管理器、网盘、素材库的深层路径导航",
      "文档站的分类 › 子分类 › 页面层级回溯",
      "Breadcrumb that condenses deep paths into a counted ellipsis pill",
      "File path navigation with a keyboard-navigable hidden-levels popover",
    ],
    searchTerms: [
      "breadcrumb",
      "breadcrumbs",
      "path",
      "trail",
      "hierarchy",
      "ellipsis",
      "overflow menu",
      "file path",
      "folder navigation",
      "面包屑",
      "路径导航",
      "层级",
      "省略号",
      "文件路径",
      "折叠",
      "形变",
    ],
    visualTags: ["minimal", "neutral", "pill", "popover", "dark-light"],
    interactions: ["click", "keyboard", "arrow-keys", "escape", "outside-click", "popover", "reduced-motion"],
    caveat:
      "浮层绝对定位在胶囊下方且左对齐，靠近视口底部或右侧时请自行留出空间（组件不做碰撞翻转）。单段标签超过 168px 会被截断；隐藏层级是“第一项之后、末尾 maxVisible-2 项之前”的固定区间。",
  },
  stageHeight: 440,
};
