import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "command-palette",
  componentName: "CommandPalette",
  category: "controls",
  name: { zh: "命令面板", en: "Command Palette" },
  description: {
    zh: "即时搜索分组命令，用方向键移动高亮，按回车执行。可嵌入页面或作为模态框打开。",
    en: "Filter grouped commands, move the highlight with arrow keys and press Enter to run, inline or in a modal.",
  },
  dependencies: ["motion", "lucide-react"],
  usage: `import { useState } from "react";
import { CommandPalette } from "./command-palette";

export function Example() {
  const [open, setOpen] = useState(false);
  return <>
    <button onClick={() => setOpen(true)}>打开命令</button>
    <CommandPalette mode="modal" open={open} onOpenChange={setOpen}
      commands={[{ id: "print", label: "打印", group: "文件", onSelect: () => window.print() }]} />
  </>;
}`,
  recreationPrompt: "Create a React combobox and grouped listbox in a neutral Tailwind panel. Support inline and native modal dialog modes, controlled or local search, empty results, ArrowUp/Down wraparound, Enter, Escape, shortcut keycaps, an instant neutral selection row (bg-muted with a hairline inset ring, never a solid white bar), an optional footer hint bar, and a 220ms fade-scale entry for the modal. Honor reduced motion.",
  props: [
    { name: "commands", type: "readonly PaletteCommand[]", description: {
      zh: "每项含唯一 id、label，可选 group、keywords、icon、shortcut、onSelect", en: "Unique id and label, with optional group, keywords, icon, shortcut and onSelect.",
    } },
    { name: "mode", type: '"inline" | "modal"', defaultValue: '"inline"', description: { zh: "嵌入页面或打开原生对话框", en: "Embed or use a native dialog" } },
    { name: "open", type: "boolean", description: { zh: "受控模态框显隐", en: "Controlled modal visibility" } },
    { name: "defaultOpen", type: "boolean", defaultValue: "false", description: { zh: "初始模态框显隐", en: "Initial modal visibility" } },
    { name: "onOpenChange", type: "(open: boolean) => void", description: { zh: "模态框请求关闭", en: "Modal close request" } },
    { name: "value", type: "string", description: { zh: "受控搜索词", en: "Controlled search query" } },
    { name: "defaultValue", type: "string", defaultValue: '""', description: { zh: "初始搜索词", en: "Initial search query" } },
    { name: "onValueChange", type: "(value: string) => void", description: { zh: "搜索词变化", en: "Search query changed" } },
    { name: "onSelect", type: "(command: PaletteCommand) => void", description: { zh: "执行命令后触发", en: "Called after the command handler" } },
    { name: "placeholder", type: "string", description: { zh: "输入提示", en: "Search prompt" } },
    { name: "emptyText", type: "string", description: { zh: "无匹配结果时的提示", en: "Empty state message" } },
    { name: "labels", type: "Partial<{ list; dialog; close }>", description: { zh: "列表、对话框与关闭按钮的无障碍名称，默认中文", en: "Accessible names for the listbox, dialog and close button (Chinese by default)" } },
    { name: "footer", type: "ReactNode", description: { zh: "结果下方的提示栏，如键位说明", en: "Hint bar below results, e.g. a keyboard legend" } },
  ],
  discovery: {
    category: "controls",
    useCases: ["AI 编辑器快捷指令", "工作区快速跳转", "Search app actions", "Keyboard-driven navigation"],
    searchTerms: ["command palette", "cmd k", "⌘K", "quick actions", "keyboard shortcuts", "search commands", "combobox", "命令面板", "快捷指令", "快速搜索", "键盘导航", "快捷键", "分组菜单", "模态框"],
    visualTags: ["neutral", "minimal", "keycaps", "dark-light"],
    interactions: ["search", "keyboard", "select", "modal", "reduced-motion"],
    caveat: "按标签、分组和关键词做本地子串匹配。键帽仅作提示，全局快捷键由宿主注册。模态模式依赖原生 dialog。",
  },
  stageHeight: 520,
};
