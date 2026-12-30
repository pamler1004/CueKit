import { useMemo, useState } from "react";
import { FolderOpen, Plus, RotateCcw } from "lucide-react";
import { FolderPeekCard, type FolderPeekItem } from "./index";

const COPY = {
  zh: {
    folderTitle: "设计系统档案",
    folderSubtitle: "悬停轻窥 · 点击展开",
    toggleOpen: "展开文件夹",
    toggleClose: "合上文件夹",
    addDoc: "新增文档",
    reset: "重置",
    selectedPrefix: "已选中",
    idleHint: "点击打开后可直接点选扇形文档",
    initialItems: [
      { id: "spec-1", title: "Motion 曲线基准", meta: "24 KB", kind: "spec" as const },
      { id: "doc-2", title: "中性色板 OKLCH", meta: "18 KB", kind: "doc" as const },
      { id: "sheet-3", title: "帧率压测报告", meta: "42 KB", kind: "sheet" as const },
    ],
    extraPrefix: "新增草案",
  },
  en: {
    folderTitle: "Design Archive",
    folderSubtitle: "Hover to peek · Click to fan",
    toggleOpen: "Open folder",
    toggleClose: "Close folder",
    addDoc: "Add sheet",
    reset: "Reset",
    selectedPrefix: "Selected",
    idleHint: "Click to open and select any fanned sheet",
    initialItems: [
      { id: "spec-1", title: "Motion Curves", meta: "24 KB", kind: "spec" as const },
      { id: "doc-2", title: "OKLCH Neutrals", meta: "18 KB", kind: "doc" as const },
      { id: "sheet-3", title: "Frame Budget", meta: "42 KB", kind: "sheet" as const },
    ],
    extraPrefix: "Draft Note",
  },
} as const;

export default function Demo({ compact = false, locale = "zh" }: { compact?: boolean; locale?: "zh" | "en" }) {
  const t = COPY[locale];
  const [open, setOpen] = useState(false);
  const [extraCount, setExtraCount] = useState(0);
  const [selectedTitle, setSelectedTitle] = useState<string | null>(null);

  const items: FolderPeekItem[] = useMemo(() => {
    const base: FolderPeekItem[] = t.initialItems.map((item) => ({ ...item }));
    for (let i = 1; i <= extraCount; i++) {
      base.unshift({
        id: `extra-${i}`,
        title: `${t.extraPrefix} ${String(i).padStart(2, "0")}`,
        meta: `${12 + i * 4} KB`,
        kind: i % 2 === 0 ? "spec" : "doc",
      });
    }
    return base;
  }, [extraCount, t]);

  if (compact) {
    return (
      <FolderPeekCard
        title={t.folderTitle}
        items={items.slice(0, 2)}
        count={items.length}
        icon={<FolderOpen size={15} strokeWidth={1.7} />}
        defaultOpen
        className="max-w-full pt-10!"
      />
    );
  }

  const folder = (
    <FolderPeekCard
      title={t.folderTitle}
      subtitle={t.folderSubtitle}
      items={items}
      count={items.length}
      icon={<FolderOpen size={15} strokeWidth={1.7} />}
      open={open}
      onOpenChange={setOpen}
      onItemSelect={(item) => setSelectedTitle(item.title)}
    />
  );

  return (
    <div className="flex w-full max-w-[440px] flex-col items-center gap-6">
      <div className="pt-4">{folder}</div>

      <div className="flex flex-col items-center gap-3">
        <div className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            aria-pressed={open}
            onClick={() => setOpen((prev) => !prev)}
            className="h-8 cursor-pointer rounded-full border border-border/80 bg-card px-3.5 text-[13px] font-medium text-foreground transition-[background-color,color,border-color,transform] duration-150 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96] aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background motion-reduce:active:scale-100"
          >
            {open ? t.toggleClose : t.toggleOpen}
          </button>

          <button
            type="button"
            onClick={() => {
              setExtraCount((c) => c + 1);
              setOpen(true);
            }}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-border/80 bg-card px-3.5 text-[13px] font-medium text-foreground transition-[background-color,transform] duration-150 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96] motion-reduce:active:scale-100"
          >
            <Plus size={14} strokeWidth={1.8} />
            <span>{t.addDoc}</span>
          </button>

          <button
            type="button"
            disabled={extraCount === 0 && !open && !selectedTitle}
            onClick={() => {
              setExtraCount(0);
              setOpen(false);
              setSelectedTitle(null);
            }}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-border/80 bg-card px-3.5 text-[13px] font-medium text-muted-foreground transition-[background-color,color,transform] duration-150 hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96] disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:active:scale-100"
          >
            <RotateCcw size={13} strokeWidth={1.7} />
            <span>{t.reset}</span>
          </button>
        </div>

        <p className="text-xs text-muted-foreground" aria-live="polite">
          {selectedTitle ? `${t.selectedPrefix}: ${selectedTitle}` : t.idleHint}
        </p>
      </div>
    </div>
  );
}
