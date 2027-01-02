import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "curved-symbol-picker",
  componentName: "CurvedSymbolPicker",
  category: "controls",
  name: {
    zh: "曲面折边符号选择器",
    en: "Curved Symbol Picker",
  },
  description: {
    zh: "内置柱面透视视口的可搜索符号与图标选择器：滚动至上下边缘的行物理向内弯折、微缩并柔化淡出，顶部搜索栏与分类胶囊始终固定清晰，支持键盘方向键网格导航与受控/非受控值绑定。",
    en: "A compact searchable symbol and icon picker inside a cylindrical 3D viewport where rows scrolling into the top and bottom edges physically fold inward with rotateX perspective and opacity fade while the search bar stays pinned.",
  },
  dependencies: ["lucide-react"],
  usage: `import { CurvedSymbolPicker } from "@/components/cuekit/curved-symbol-picker";

export function Example() {
  const [symbol, setSymbol] = React.useState("star4");

  return (
    <CurvedSymbolPicker
      value={symbol}
      onValueChange={(id) => setSymbol(id)}
      viewportHeight={210}
      className="max-w-sm"
    />
  );
}`,
  recreationPrompt: `Create a standalone React + Tailwind CSS v4 + Lucide component named CurvedSymbolPicker strictly following CueKit's Design Constitution.
Requirements:
- A neutral rounded-2xl picker container (bg-card, border-border) with a pinned top search input (with clear button) and horizontally scrollable category filter pills.
- Below the header, render a scrollable grid viewport (perspective: 640px, overscroll-behavior: contain) with subtle top/bottom fade masks.
- Use a rAF-throttled scroll listener and ResizeObserver to apply direct DOM transforms (zero React re-renders per scroll frame) to each grid row entering the top or bottom 56px fold zone: rotateX up to +/-46deg, scale down to ~0.915, slight Y pull, and opacity fade down to 0.16.
- Provide a curated monochrome default library of ~54 crisp command key glyphs, geometric marks, directional arrows, and Lucide UI icons (no colored emoji soup), while accepting custom items.
- Support controlled (value + onValueChange) and uncontrolled (defaultValue) selection, ARIA role="grid" with ArrowUp/Down/Left/Right/Home/End keyboard navigation, responsive 5-col (<320px) / 6-col grid, prefers-reduced-motion (flat identity transforms), and complete listener/rAF cleanup.`,
  props: [
    {
      name: "items",
      type: "CurvedSymbolItem[]",
      defaultValue: "DEFAULT_CURVED_SYMBOLS",
      description: { zh: "可选符号/图标数据源，默认内置 54 个单色符号与图标", en: "Symbol/icon items list; defaults to 54 curated monochrome glyphs and icons" },
    },
    {
      name: "value / defaultValue",
      type: "string",
      description: { zh: "受控或非受控当前选中符号 ID", en: "Controlled or initial selected symbol id" },
    },
    {
      name: "onValueChange",
      type: "(id: string, item: CurvedSymbolItem) => void",
      description: { zh: "选中符号时触发的回调", en: "Callback fired when a symbol is selected" },
    },
    {
      name: "viewportHeight",
      type: "number",
      defaultValue: "200",
      description: { zh: "柱面滚动视口高度（px）", en: "Height of the cylindrical scroll viewport in px" },
    },
    {
      name: "showCategories",
      type: "boolean",
      defaultValue: "true",
      description: { zh: "是否显示搜索栏下方的分类胶囊", en: "Show category filter pills below search input" },
    },
    {
      name: "formatCategory",
      type: "(category: string) => string",
      description: { zh: "自定义分类名称格式化函数", en: "Formatter for category chip labels" },
    },
    {
      name: "labels",
      type: "Partial<CurvedSymbolPickerLabels>",
      description: { zh: "自定义搜索占位与空状态文案", en: "Override search placeholder and empty state text" },
    },
  ],
  discovery: {
    category: "controls",
    useCases: [
      "工作区图标、自定义指令前缀或标签符号的高质感选择弹层",
      "用单色几何符号与快捷键字形替代杂乱彩色 Emoji 的产品设置项",
      "Searchable 3D curved-edge symbol and icon grid picker for workspaces or slash commands",
      "Cylindrical folded-scroll glyph selector with keyboard grid navigation",
    ],
    searchTerms: [
      "curved scroll",
      "folded scroll",
      "symbol picker",
      "icon picker",
      "glyph picker",
      "3d scroll grid",
      "cylindrical picker",
      "emoji picker alternative",
      "折边滚动",
      "曲面滚动",
      "符号选择器",
      "图标选择器",
      "命令符号",
    ],
    visualTags: ["3d-perspective", "tactile", "minimal", "neutral", "grid", "dark-light"],
    interactions: ["scroll", "3d-fold", "search", "filter", "keyboard-grid", "controlled-value", "reduced-motion"],
    caveat:
      "3D 折边变形直接写入行节点 transform，在 prefers-reduced-motion 模式下自动降级为平坦滚动；自定义大列表（>300 项）建议接入虚拟滚动。",
  },
  stageHeight: 360,
};
