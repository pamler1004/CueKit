import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "folder-peek-card",
  componentName: "FolderPeekCard",
  category: "surfaces",
  name: { zh: "拟物扇形文件夹卡", en: "Folder Peek Card" },
  description: {
    zh: "极简编辑感文件夹容器。静止时呈中性带页签轮廓与等宽计数；悬停或点击时，毛玻璃前盖沿底部铰链前倾，内部 3 张迷你文档按错峰阻尼弹簧呈扇形升起。",
    en: "A tactile minimalist folder container with a sculpted tab and tabular count. Hovering or clicking gently hinges the frosted front flap forward while fanning 3 mini document sheets upward in a staggered spring arc.",
  },
  dependencies: ["motion"],
  usage: `import { FolderPeekCard } from "@/components/cuekit/folder-peek-card";

const docs = [
  { id: "1", title: "Motion Curves", meta: "24 KB", kind: "spec" as const },
  { id: "2", title: "OKLCH Neutrals", meta: "18 KB", kind: "doc" as const },
  { id: "3", title: "Frame Budget", meta: "42 KB", kind: "sheet" as const },
];

export function Example() {
  return (
    <FolderPeekCard
      title="Design Archive"
      subtitle="Hover to peek"
      items={docs}
      onItemSelect={(item) => console.log(item.id)}
    />
  );
}`,
  recreationPrompt: `用中性语义令牌构建拟物扇形文件夹卡片：SVG 雕刻后板 + 3 张错峰扇形文档纸张 + 底部铰链 rotateX 毛玻璃前盖，支持受控/非受控展开、文档点选与键盘 ESC 收起。
Build a standalone React + Motion tactile folder card with a sculpted SVG back tab, 3 layered mini preview sheets, and a frosted front flap hinged at the bottom edge inside 900px perspective. On hover/focus gently tilt the flap forward and peek the sheets; on click open wider and fan the sheets in a staggered spring arc so each sheet becomes selectable. Support controlled/uncontrolled open state, Escape to close, light/dark tokens, and prefers-reduced-motion.`,
  props: [
    { name: "title", type: "string", description: { zh: "文件夹名称。", en: "Folder display title." } },
    { name: "subtitle", type: "string", description: { zh: "标题下方的简短说明或提示。", en: "Optional caption below the folder title." } },
    { name: "items", type: "readonly FolderPeekItem[]", description: { zh: "内部文档列表（最多扇形展示前 3 张）。", en: "Documents inside the folder (top 3 fan out as preview sheets)." } },
    { name: "count", type: "number", description: { zh: "角标显示的文件总数，默认取 items.length。", en: "Displayed item count badge; defaults to items.length." } },
    { name: "icon", type: "ReactNode", description: { zh: "前盖右上角的辅助图标。", en: "Optional corner icon on the front flap." } },
    { name: "open", type: "boolean", description: { zh: "受控模式的展开状态。", en: "Controlled expanded state." } },
    { name: "defaultOpen", type: "boolean", defaultValue: "false", description: { zh: "非受控模式的初始展开状态。", en: "Initial open state in uncontrolled mode." } },
    { name: "onOpenChange", type: "(open: boolean) => void", description: { zh: "展开或合上时触发的回调。", en: "Callback fired when the folder opens or closes." } },
    { name: "onItemSelect", type: "(item: FolderPeekItem) => void", description: { zh: "文件夹展开后点击某张文档纸张时触发。", en: "Called when a fanned sheet is clicked while open." } },
    { name: "className", type: "string", description: { zh: "外层容器附加样式类。", en: "Additional layout classes for the outer wrapper." } },
  ],
  discovery: {
    category: "cards",
    useCases: ["知识库与提示词集合封面", "Agent 工作区附件分组预览", "Collection or workspace folder preview", "Interactive archive container with document peek"],
    searchTerms: ["folder", "peek", "fan", "documents", "archive", "macos", "flap", "hinge", "card", "文件夹", "扇形", "预览", "归档", "文档堆", "卡片"],
    visualTags: ["neutral", "tactile", "frosted-flap", "3d-hinge", "dark-light"],
    interactions: ["hover-peek", "click-fan", "item-select", "keyboard-escape", "reduced-motion"],
    caveat: "展开时内部文档会向上弹出约 56px，请保持组件顶部留白（内置 pt-14）以免被父级 overflow:hidden 裁切。 Fanned sheets rise ~56px above the folder silhouette; preserve top headroom (built-in pt-14) and avoid tight parent overflow clipping.",
  },
  stageHeight: 420,
  featured: true,
};
