import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "morphing-search-input",
  componentName: "MorphingSearchInput",
  category: "controls",
  name: {
    zh: "呼吸形变搜索框",
    en: "Morphing Search Input",
  },
  description: {
    zh: "精致的单行可呼吸展宽搜索与筛选框：静默态紧凑收敛并展示快捷键徽标，聚焦或键入时平滑展宽，非空时弹簧浮现清除按钮（清空后仍保持输入焦点）与等宽实时命中计数胶囊，支持 Esc 渐进清空/失焦。",
    en: "A precision single-line expandable search and filter input that rests compactly with a keycap shortcut hint, breathes wider smoothly on focus, springs in a focus-preserving clear button and tabular-nums match count pill, and supports Esc clear-then-blur.",
  },
  dependencies: ["motion", "lucide-react"],
  usage: `import { MorphingSearchInput } from "@/components/cuekit/morphing-search-input";

export function Example() {
  const [query, setQuery] = React.useState("");
  return (
    <MorphingSearchInput
      value={query}
      onValueChange={setQuery}
      placeholder="Search components..."
      shortcutHint="/"
      matchCount={query ? 4 : undefined}
      totalCount={12}
    />
  );
}`,
  recreationPrompt: `Create a standalone React 19 + Tailwind CSS v4 + Motion + Lucide component named MorphingSearchInput following CueKit's Design Constitution.
Requirements:
- Compact resting width (collapsedWidth) that smoothly expands to expandedWidth on focus or non-empty value using a fast-damped spring (stiffness 430, damping 34), automatically clamped via ResizeObserver to the host container width so there is zero horizontal overflow at 320px.
- Leading Search icon (or Loader2 spinner when loading=true), native role="searchbox" input, optional keycap shortcutHint ("/" or "⌘K") when idle and empty, optional live tabular-nums matchCount / totalCount pill when non-empty (subtle amber warning tint when 0 matches).
- Clear button (X) enters with a crisp spring (stiffness 460, damping 32) when non-empty, melts away on clear, and preserves focus in the input (onMouseDown preventDefault + inputRef.focus()).
- Pressing Escape clears text first while keeping focus; pressing Escape when empty blurs the input. Optional enableGlobalShortcut listener cleaned up on unmount.
- Controlled (value + onValueChange) and uncontrolled (defaultValue), prefers-reduced-motion compliance, and pure neutral CueKit semantic surface tokens.`,
  props: [
    {
      name: "value",
      type: "string",
      description: {
        zh: "受控搜索关键词",
        en: "Controlled search query value",
      },
    },
    {
      name: "defaultValue",
      type: "string",
      defaultValue: '""',
      description: {
        zh: "非受控初始关键词",
        en: "Initial query when uncontrolled",
      },
    },
    {
      name: "onValueChange",
      type: "(value: string) => void",
      description: {
        zh: "输入内容变化回调",
        en: "Callback invoked whenever the query changes",
      },
    },
    {
      name: "onSubmit",
      type: "(value: string) => void",
      description: {
        zh: "按下 Enter 提交检索时触发",
        en: "Fired when Enter is pressed inside the search input",
      },
    },
    {
      name: "shortcutHint",
      type: "string",
      defaultValue: '"/"',
      description: {
        zh: "空闲且为空时展示在右侧的快捷键提示（如 / 或 ⌘K）",
        en: "Keycap shortcut hint shown when unfocused and empty (e.g. '/' or '⌘K')",
      },
    },
    {
      name: "enableGlobalShortcut",
      type: "boolean",
      defaultValue: "false",
      description: {
        zh: "是否监听全局 / 或 ⌘K 快捷键自动聚焦",
        en: "Whether to register a window keydown listener for '/' or '⌘K'",
      },
    },
    {
      name: "matchCount / totalCount",
      type: "number",
      description: {
        zh: "非空时在右侧展示的实时命中数量与总数（font-mono tabular-nums）",
        en: "Optional live match count and total displayed in a tabular-nums pill",
      },
    },
    {
      name: "collapsedWidth / expandedWidth",
      type: "number",
      defaultValue: "228 / 340",
      description: {
        zh: "收起与展宽目标像素宽度（自动受限于外层容器宽度）",
        en: "Resting and expanded pixel widths, clamped automatically to host container width",
      },
    },
    {
      name: "loading",
      type: "boolean",
      defaultValue: "false",
      description: {
        zh: "异步检索中将左侧搜索图标切换为微旋转指示器",
        en: "Replaces the leading search icon with a subtle spinner while querying",
      },
    },
  ],
  discovery: {
    category: "input",
    useCases: [
      "工具栏、顶栏或侧栏中的紧凑型实时搜索与列表筛选输入",
      "AI 知识库、提示词模板或组件目录的即时关键词检索框",
      "Expandable single-line search input with live match count pill and focus-preserving clear button",
      "Accessible filter bar with keyboard shortcut keycap hint and Escape clear-then-blur",
    ],
    searchTerms: [
      "search input",
      "search bar",
      "filter input",
      "morphing search",
      "expandable search",
      "clear button",
      "match count",
      "shortcut",
      "搜索框",
      "筛选框",
      "形变搜索",
      "清除按钮",
      "快捷键",
      "实时计数",
    ],
    visualTags: ["minimal", "tactile", "input", "mono", "neutral", "spring", "dark-light"],
    interactions: ["focus-expand", "input", "clear", "keyboard", "shortcut", "reduced-motion"],
    caveat:
      "组件只负责输入、展宽动效、计数展示与回调，不内置模糊搜索算法或防抖请求；若页面存在多个搜索框，请仅在主搜索框上开启 enableGlobalShortcut。",
  },
  stageHeight: 320,
};
