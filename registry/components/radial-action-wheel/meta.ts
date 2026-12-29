import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "radial-action-wheel",
  componentName: "RadialActionWheel",
  category: "ai-composer",
  name: { zh: "径向 AI 指令盘", en: "Radial AI Action Wheel" },
  description: {
    zh: "点击或长按打开指令盘。指针转动光弧并点亮当前扇区，松手即可确认，也支持方向键与回车。",
    en: "Click or hold to bloom a ring of AI actions. A rotating arc follows the pointer, with drag-to-select and keyboard navigation.",
  },
  dependencies: ["motion", "lucide-react"],
  usage: `import { PencilLine, FileText } from "lucide-react";
import { RadialActionWheel } from "@/components/cuekit/radial-action-wheel";

<RadialActionWheel
  label="Text actions"
  actions={[
    { id: "rewrite", label: "Rewrite", icon: <PencilLine /> },
    { id: "summarize", label: "Summarize", icon: <FileText /> },
  ]}
  onSelect={(action) => console.log(action.id)}
/>`,
  recreationPrompt: "Build a neutral React radial action menu with Tailwind v4 and Motion. Arrange six icon-and-label buttons around a marked dial, spring them outward in a short stagger, and draw a rotating specular arc and active wedge. Use pointer capture for hold-and-release selection and roving keyboard focus for the menu. Give selection a brief confirmation ring; make open and selection independently controllable and respect reduced motion.",
  props: [
    { name: "actions", type: "readonly RadialAction[]", description: { zh: "顺时针排列的指令，每项含唯一 id、短标签及可选图标。", en: "Clockwise actions with a unique ID, short label and optional icon." } },
    { name: "value", type: "string | null", description: { zh: "受控的已选指令 ID，null 表示尚未选择。", en: "Controlled selected action ID, or null for no selection." } },
    { name: "defaultValue", type: "string | null", defaultValue: "null", description: { zh: "初始选中项。", en: "Initial uncontrolled selection." } },
    { name: "onValueChange", type: "(id: string) => void", description: { zh: "确认指令时报告其 ID。", en: "Receives the ID of a confirmed action." } },
    { name: "onSelect", type: "(action: RadialAction) => void", description: { zh: "确认指令时将条目对象交给调用方。", en: "Delivers the confirmed action object to the host." } },
    { name: "open", type: "boolean", description: { zh: "受控展开状态。", en: "Controlled expansion state." } },
    { name: "defaultOpen", type: "boolean", defaultValue: "false", description: { zh: "初始展开状态。", en: "Initial uncontrolled expansion state." } },
    { name: "onOpenChange", type: "(open: boolean) => void", description: { zh: "请求展开或收起时触发。", en: "Receives requests to expand or close." } },
    { name: "label", type: "string", defaultValue: '"AI actions"', description: { zh: "中央触发器及菜单的可访问名称。", en: "Accessible name for the trigger and menu." } },
  ],
  discovery: {
    category: "input",
    useCases: ["编辑器内快速改写、翻译和总结", "触屏长按后滑动选择指令", "In-context AI writing actions", "Touch-friendly editor command shortcuts"],
    searchTerms: ["radial action wheel", "radial menu", "pie menu", "press and hold", "drag to select", "action petals", "AI quick actions", "径向菜单", "快捷指令盘", "扇区选择", "长按滑选", "转盘菜单", "写作指令"],
    visualTags: ["dial", "neutral", "spring", "dark-light"],
    interactions: ["click", "press-and-hold", "drag-to-select", "keyboard", "reduced-motion"],
    caveat: "Designed for up to six short labels in a square area. The host supplies the actions and executes them. All confirmation feedback is visual.",
  },
  stageHeight: 380,
};
