import { useMemo, useState, type ReactNode } from "react";
import { WandSparkles, Languages, AlignLeft, Folder, Settings, History } from "lucide-react";
import { CommandPalette, type PaletteCommand } from "./index";

type CommandId = "rewrite" | "summary" | "translate" | "files" | "history" | "settings";

const SPEC: { id: CommandId; group: "ai" | "nav" | "system"; shortcut: string; icon: ReactNode; keywords: string[] }[] = [
  { id: "rewrite", group: "ai", shortcut: "⌘ E", icon: <WandSparkles />, keywords: ["rewrite", "polish", "润色", "改写"] },
  { id: "summary", group: "ai", shortcut: "⌘ J", icon: <AlignLeft />, keywords: ["summary", "tldr", "总结", "摘要"] },
  { id: "translate", group: "ai", shortcut: "⌘ T", icon: <Languages />, keywords: ["translate", "english", "翻译"] },
  { id: "files", group: "nav", shortcut: "⌘ O", icon: <Folder />, keywords: ["workspace", "open", "工作区"] },
  { id: "history", group: "nav", shortcut: "⌘ Y", icon: <History />, keywords: ["history", "chats", "历史"] },
  { id: "settings", group: "system", shortcut: "⌘ ,", icon: <Settings />, keywords: ["settings", "preferences", "设置"] },
];

const COPY = {
  zh: {
    groups: { ai: "AI 快捷指令", nav: "导航", system: "系统" },
    labels: {
      rewrite: "润色选中文本",
      summary: "提取要点",
      translate: "翻译成英文",
      files: "打开工作区",
      history: "查看历史对话",
      settings: "偏好设置",
    },
    placeholder: "搜索命令…",
    empty: "没有匹配的命令",
    a11y: { list: "命令", dialog: "命令面板", close: "关闭命令面板" },
    legend: { move: "选择", run: "执行", esc: "清空" },
    open: "打开命令面板",
    recent: "最近执行",
    idle: "使用 ↑ ↓ 选择，按 Enter 执行",
  },
  en: {
    groups: { ai: "AI Actions", nav: "Navigation", system: "System" },
    labels: {
      rewrite: "Polish selection",
      summary: "Extract key points",
      translate: "Translate selection",
      files: "Open workspace",
      history: "Browse chat history",
      settings: "Preferences",
    },
    placeholder: "Search commands…",
    empty: "No matching commands",
    a11y: { list: "Commands", dialog: "Command palette", close: "Close command palette" },
    legend: { move: "Navigate", run: "Run", esc: "Clear" },
    open: "Open command palette",
    recent: "Recently run",
    idle: "Use ↑ ↓ to navigate, Enter to run",
  },
} as const;

const kbd = "inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-md border border-border/80 bg-card px-1 font-mono text-[10px] leading-none text-muted-foreground";

export default function Demo({ compact = false, locale = "zh" }: { compact?: boolean; locale?: "zh" | "en" }) {
  const t = COPY[locale];
  const [open, setOpen] = useState(false);
  const [log, setLog] = useState<CommandId[]>([]);

  const commands = useMemo<PaletteCommand[]>(
    () =>
      SPEC.map(({ id, group, shortcut, icon, keywords }) => ({
        id,
        group: t.groups[group],
        label: t.labels[id],
        shortcut,
        icon,
        keywords,
      })),
    [t],
  );

  function record(item: PaletteCommand) {
    setLog((previous) => [item.id as CommandId, ...previous.filter((id) => id !== item.id)].slice(0, 3));
  }

  const shared = {
    placeholder: t.placeholder,
    emptyText: t.empty,
    labels: t.a11y,
  };

  const legend = (
    <>
      <span className="inline-flex items-center gap-1">
        <kbd className={kbd}>↑</kbd>
        <kbd className={kbd}>↓</kbd>
        {t.legend.move}
      </span>
      <span className="inline-flex items-center gap-1">
        <kbd className={kbd}>↵</kbd>
        {t.legend.run}
      </span>
      <span className="ml-auto inline-flex items-center gap-1">
        <kbd className={kbd}>esc</kbd>
        {t.legend.esc}
      </span>
    </>
  );

  if (compact) return <CommandPalette commands={commands.slice(0, 3)} {...shared} />;

  return (
    <div className="flex w-full flex-col items-center gap-4 text-foreground">
      <CommandPalette commands={commands} onSelect={record} footer={legend} {...shared} />
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className="h-8 cursor-pointer rounded-full bg-foreground px-3.5 text-[13px] font-medium text-background transition-[opacity,transform] duration-150 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-safe:active:scale-[0.96]"
      >
        {t.open}
      </button>
      <CommandPalette
        commands={commands}
        mode="modal"
        open={open}
        onOpenChange={setOpen}
        onSelect={record}
        {...shared}
      />
      <p role="status" className="text-center text-xs text-muted-foreground">
        {log.length ? `${t.recent} · ${log.map((id) => t.labels[id]).join(" · ")}` : t.idle}
      </p>
    </div>
  );
}
