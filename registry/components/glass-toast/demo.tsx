import { useMemo, useRef, useState } from "react";
import { GlassToastStack, type GlassToastItem, type GlassToastLabels, type GlassToastVariant } from "./index";

type Kind = "copied" | "synced" | "storage" | "failed" | "exporting" | "archived" | "restored" | "draft";
type Entry = { id: string; kind: Kind; withUndo?: boolean };

const KIND_VARIANT: Record<Kind, GlassToastVariant> = {
  copied: "default",
  synced: "success",
  storage: "warning",
  failed: "error",
  exporting: "loading",
  archived: "default",
  restored: "success",
  draft: "default",
};

const COPY = {
  zh: {
    titles: {
      copied: "已复制分享链接",
      synced: "更改已同步到云端",
      storage: "存储空间即将用完",
      failed: "同步失败，请检查网络",
      exporting: "正在导出文档…",
      archived: "对话已归档",
      restored: "对话已恢复",
      draft: "草稿已保存",
    },
    triggers: [
      ["copied", "普通"],
      ["synced", "成功"],
      ["storage", "警告"],
      ["failed", "错误"],
      ["exporting", "加载中"],
      ["archived", "可撤销"],
    ],
    undo: "撤销",
    clear: "清空",
    empty: "暂无通知",
    toolbar: "添加通知",
    labels: undefined as Partial<GlassToastLabels> | undefined,
  },
  en: {
    titles: {
      copied: "Share link copied",
      synced: "Changes synced to the cloud",
      storage: "Storage is almost full",
      failed: "Sync failed. Check your connection.",
      exporting: "Exporting document…",
      archived: "Conversation archived",
      restored: "Conversation restored",
      draft: "Draft saved",
    },
    triggers: [
      ["copied", "Default"],
      ["synced", "Success"],
      ["storage", "Warning"],
      ["failed", "Error"],
      ["exporting", "Loading"],
      ["archived", "With undo"],
    ],
    undo: "Undo",
    clear: "Clear all",
    empty: "No notifications",
    toolbar: "Add a notification",
    labels: {
      region: "Notifications",
      expand: "Expand notifications",
      collapse: "Collapse notifications",
      dismiss: (title: string) => `Dismiss ${title}`,
      variants: { default: "Notice", success: "Success", warning: "Warning", error: "Error", loading: "Loading" },
    } as Partial<GlassToastLabels>,
  },
} as const;

const INITIAL: Entry[] = [
  { id: "synced-0", kind: "synced" },
  { id: "draft-0", kind: "draft" },
];

const button =
  "h-8 cursor-pointer rounded-full border border-border/80 bg-card px-3.5 text-[13px] text-foreground transition-[background-color,opacity,transform] duration-150 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-card motion-safe:active:scale-[0.96] disabled:active:scale-100";

export default function Demo({ compact = false, locale = "zh" }: { compact?: boolean; locale?: "zh" | "en" }) {
  const t = COPY[locale];
  const [entries, setEntries] = useState<Entry[]>(INITIAL);
  const serial = useRef(0);

  function add(kind: Kind, withUndo = false) {
    const next: Entry = { id: `${kind}-${++serial.current}`, kind, withUndo };
    setEntries((list) => [next, ...list].slice(0, 4));
  }
  const dismiss = (id: string) => setEntries((list) => list.filter((item) => item.id !== id));

  // Titles are derived at render time so switching language re-labels live toasts instantly.
  const items = useMemo<GlassToastItem[]>(
    () =>
      entries.map(({ id, kind, withUndo }) => ({
        id,
        title: t.titles[kind],
        variant: KIND_VARIANT[kind],
        action: withUndo ? { label: t.undo, onClick: () => add("restored") } : undefined,
      })),
    [entries, t],
  );

  const stack = <GlassToastStack items={items} onDismiss={dismiss} labels={t.labels} />;
  if (compact) return stack;

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-6 text-foreground">
      <div className="relative flex min-h-[248px] w-full items-start justify-center">
        {stack}
        {!items.length && (
          <span className="absolute self-center text-[13px] text-muted-foreground">{t.empty}</span>
        )}
      </div>
      <div className="flex flex-wrap justify-center gap-2" role="group" aria-label={t.toolbar}>
        {t.triggers.map(([kind, name]) => (
          <button key={kind} type="button" className={button} onClick={() => add(kind, kind === "archived")}>
            {name}
          </button>
        ))}
        <button type="button" className={button} disabled={!items.length} onClick={() => setEntries([])}>
          {t.clear}
        </button>
      </div>
    </div>
  );
}
