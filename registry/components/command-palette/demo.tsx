import { useState } from "react";
import { WandSparkles, Languages, AlignLeft, Folder, Settings, History } from "lucide-react";
import { CommandPalette, type PaletteCommand } from "./index";

const commands: PaletteCommand[] = [
  { id: "rewrite", group: "AI 快捷指令", label: "润色选中文本", keywords: ["rewrite"], shortcut: "⌘ E", icon: <WandSparkles /> },
  { id: "summary", group: "AI 快捷指令", label: "提取要点", keywords: ["summary"], shortcut: "⌘ J", icon: <AlignLeft /> },
  { id: "translate", group: "AI 快捷指令", label: "翻译成英文", keywords: ["translate"], shortcut: "⌘ T", icon: <Languages /> },
  { id: "files", group: "导航", label: "打开工作区", keywords: ["workspace"], shortcut: "⌘ O", icon: <Folder /> },
  { id: "history", group: "导航", label: "查看历史对话", keywords: ["history"], shortcut: "⌘ Y", icon: <History /> },
  { id: "settings", group: "系统操作", label: "偏好设置", keywords: ["settings"], shortcut: "⌘ ,", icon: <Settings /> },
];

export default function Demo({ compact = false }: { compact?: boolean }) {
  const [open, setOpen] = useState(false);
  const [log, setLog] = useState<string[]>([]);
  function record(item: PaletteCommand) {
    setLog(previous => [item.label, ...previous].slice(0, 3));
  }
  if (compact) return <CommandPalette commands={commands.slice(0, 3)} />;
  return (
    <div className="flex w-full flex-col items-center gap-4 text-foreground">
      <CommandPalette commands={commands} onSelect={record} />
      <button type="button" aria-haspopup="dialog" onClick={() => setOpen(true)}
        className="h-8 rounded-full bg-foreground px-3.5 text-[13px] text-background focus-visible:ring-2 focus-visible:ring-ring motion-safe:transition-transform motion-safe:duration-150 motion-safe:active:scale-[0.96]">
        打开命令面板
      </button>
      <CommandPalette commands={commands} mode="modal" open={open} onOpenChange={setOpen} onSelect={record} />
      <p role="status" className="text-center text-xs text-muted-foreground">
        {log.length ? "最近执行 · " + log.join(" · ") : "使用 ↑ ↓ 选择，按 Enter 执行"}
      </p>
    </div>
  );
}
