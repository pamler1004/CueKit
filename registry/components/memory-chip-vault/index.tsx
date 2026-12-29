"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion, type Transition } from "motion/react";
import { Brain, Pause, Play, Plus, Undo2, X } from "lucide-react";

export type MemoryState = "active" | "paused";

export interface MemoryItem {
  id: string;
  text: string;
  /** Group label, e.g. "偏好", "工作流", "项目". */
  category: string;
  /** Paused memories stay stored but are no longer injected into the prompt. Defaults to active. */
  state?: MemoryState;
}

/** Built-in UI copy (visible text + assistive labels). Override every key to localize. */
export interface MemoryChipVaultLabels {
  title: string;
  activeCount: (active: number, total: number) => string;
  all: string;
  pause: string;
  resume: string;
  forget: string;
  /** Banner copy for a memory that is about to be removed. */
  forgotten: (text: string) => string;
  undo: string;
  addMemory: string;
  addPlaceholder: string;
  empty: string;
  vault: string;
}

export interface MemoryChipVaultProps {
  /** Controlled memories. Omit to let the vault manage its own list. */
  memories?: readonly MemoryItem[];
  defaultMemories?: readonly MemoryItem[];
  /** Fires on every change: toggle, quick-add, forget and undo. */
  onMemoriesChange?: (memories: MemoryItem[]) => void;
  /** Fires once the undo window lapses without a restore. */
  onForget?: (id: string) => void;
  onAdd?: (memory: MemoryItem) => void;
  /** Filter tabs in display order. Derived from the memories when omitted. */
  categories?: readonly string[];
  /** Controlled active filter; null shows every category. */
  category?: string | null;
  defaultCategory?: string | null;
  onCategoryChange?: (category: string | null) => void;
  /** Category assigned to quick-added memories. Defaults to the active filter, then the first tab. */
  defaultAddCategory?: string;
  /** How long the undo banner stays after a forget. */
  recoveryMs?: number;
  labels?: Partial<MemoryChipVaultLabels>;
  className?: string;
}

const DEFAULT_LABELS: MemoryChipVaultLabels = {
  title: "长期记忆",
  activeCount: (active, total) => `${active}/${total} 生效`,
  all: "全部",
  pause: "暂停这条记忆",
  resume: "恢复这条记忆",
  forget: "遗忘这条记忆",
  forgotten: (text) => `已遗忘「${text}」`,
  undo: "撤销",
  addMemory: "添加记忆",
  addPlaceholder: "记一条新记忆，回车保存",
  empty: "这个分类下还没有记忆",
  vault: "长期记忆库",
};

const ENTER: Transition = { duration: 0.24, ease: [0.22, 1, 0.36, 1] };
const EXIT: Transition = { duration: 0.15, ease: [0.4, 0, 1, 1] };
const NOTHING: Transition = { duration: 0 };

interface PendingForget {
  item: MemoryItem;
  /** Position in the list at the time of removal, so undo puts it back where it was. */
  index: number;
  /** Bumped per forget so a new banner restarts its countdown. */
  key: number;
}

/** Icon button inside a chip. Hidden until hover unless `alwaysVisible` (e.g. the resume control). */
function chipActionClass(alwaysVisible: boolean, extra = "") {
  return [
    "flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-[opacity,background-color,color] duration-150",
    "hover:bg-card hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96]",
    "[@media(hover:hover)]:focus-visible:opacity-100",
    alwaysVisible ? "" : "[@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100",
    extra,
  ]
    .filter(Boolean)
    .join(" ");
}

export function MemoryChipVault({
  memories: controlledMemories,
  defaultMemories,
  onMemoriesChange,
  onForget,
  onAdd,
  categories: categoriesProp,
  category: controlledCategory,
  defaultCategory = null,
  onCategoryChange,
  defaultAddCategory,
  recoveryMs = 4000,
  labels,
  className = "",
}: MemoryChipVaultProps) {
  const t = { ...DEFAULT_LABELS, ...labels };
  const [localMemories, setLocalMemories] = React.useState<readonly MemoryItem[]>(defaultMemories ?? []);
  const memories = controlledMemories ?? localMemories;
  const [localCategory, setLocalCategory] = React.useState<string | null>(defaultCategory);
  const category = controlledCategory === undefined ? localCategory : controlledCategory;
  const [draft, setDraft] = React.useState("");
  const [pending, setPending] = React.useState<PendingForget | null>(null);

  const pendingRef = React.useRef<PendingForget | null>(null);
  const forgetSeq = React.useRef(0);
  const addSeq = React.useRef(0);
  const baseId = React.useId();
  const reduced = Boolean(useReducedMotion());

  // Latest-value refs: handlers read current data without re-binding timers or listeners.
  const memoriesRef = React.useRef(memories);
  React.useEffect(() => {
    memoriesRef.current = memories;
  }, [memories]);
  const callbacksRef = React.useRef({ onForget, onAdd });
  React.useEffect(() => {
    callbacksRef.current = { onForget, onAdd };
  }, [onForget, onAdd]);

  const categories = categoriesProp ?? Array.from(new Set(memories.map((item) => item.category)));
  const visible = category === null ? memories : memories.filter((item) => item.category === category);
  const activeTotal = memories.filter((item) => item.state !== "paused").length;

  const updateMemories = (next: MemoryItem[]) => {
    if (controlledMemories === undefined) setLocalMemories(next);
    onMemoriesChange?.(next);
  };

  const selectCategory = (next: string | null) => {
    if (next === category) return;
    if (controlledCategory === undefined) setLocalCategory(next);
    onCategoryChange?.(next);
  };

  /** Only one banner is ever pending: a new forget commits the previous one right away. */
  const commitPending = React.useCallback(() => {
    const current = pendingRef.current;
    pendingRef.current = null;
    setPending(null);
    if (current) callbacksRef.current.onForget?.(current.item.id);
  }, []);

  const forget = (id: string) => {
    const list = memoriesRef.current;
    const index = list.findIndex((item) => item.id === id);
    if (index === -1) return;
    commitPending();
    const entry: PendingForget = { item: list[index], index, key: forgetSeq.current + 1 };
    forgetSeq.current += 1;
    pendingRef.current = entry;
    setPending(entry);
    updateMemories(list.filter((item) => item.id !== id));
  };

  const undo = () => {
    const entry = pendingRef.current;
    if (!entry) return;
    pendingRef.current = null;
    setPending(null);
    const list = memoriesRef.current;
    if (list.some((item) => item.id === entry.item.id)) return;
    const at = Math.min(entry.index, list.length);
    updateMemories([...list.slice(0, at), entry.item, ...list.slice(at)]);
  };

  const toggle = (id: string) => {
    updateMemories(
      memoriesRef.current.map((item) =>
        item.id === id ? { ...item, state: item.state === "paused" ? "active" : "paused" } : item,
      ),
    );
  };

  // The countdown is bound to the banner itself, so it starts, restarts and cleans up with it.
  React.useEffect(() => {
    if (!pending) return;
    const timer = window.setTimeout(commitPending, recoveryMs);
    return () => window.clearTimeout(timer);
  }, [pending, recoveryMs, commitPending]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    const target = defaultAddCategory ?? category ?? categories[0] ?? "";
    addSeq.current += 1;
    const item: MemoryItem = { id: `${baseId}-${addSeq.current}`, text, category: target, state: "active" };
    updateMemories([...memoriesRef.current, item]);
    callbacksRef.current.onAdd?.(item);
    setDraft("");
  };

  return (
    <section
      aria-label={t.vault}
      className={[
        "@container w-full max-w-md rounded-2xl border border-border/70 bg-card text-card-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)]",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div className="flex items-center gap-2 px-3.5 pt-3 pb-2">
        <Brain aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
        <h3 className="m-0 min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-foreground">{t.title}</h3>
        <span aria-live="polite" className="shrink-0 font-mono text-[11px] leading-4 text-muted-foreground tabular-nums">
          {t.activeCount(activeTotal, memories.length)}
        </span>
      </div>

      <div className="flex items-center gap-1 overflow-x-auto px-3 pb-2.5" role="group" aria-label={t.title}>
        {[null, ...categories].map((item) => {
          const active = category === item;
          const count = item === null ? memories.length : memories.filter((memory) => memory.category === item).length;
          return (
            <button
              key={item ?? "*"}
              type="button"
              aria-pressed={active}
              onClick={() => selectCategory(item)}
              className={[
                "inline-flex h-7 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-[12px] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96]",
                active ? "bg-foreground font-medium text-background" : "text-muted-foreground hover:bg-muted hover:text-foreground",
              ].join(" ")}
            >
              {item ?? t.all}
              <span className={["font-mono text-[11px] tabular-nums", active ? "opacity-70" : "opacity-60"].join(" ")}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      <ul className="mx-2.5 m-0 list-none p-1" aria-label={t.title}>
        <AnimatePresence initial={false}>
          {visible.map((item) => {
            const active = item.state !== "paused";
            return (
              <motion.li
                key={item.id}
                layout={reduced ? false : "position"}
                initial={reduced ? false : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0, transition: ENTER }}
                exit={{ opacity: 0, height: 0, marginBottom: 0, transition: reduced ? NOTHING : EXIT }}
                className={[
                  "group mb-1 flex h-8 items-center gap-2 overflow-hidden rounded-lg pr-1 pl-2.5 transition-colors duration-150",
                  active ? "bg-muted/50" : "bg-transparent ring-1 ring-inset ring-border",
                ].join(" ")}
              >
                <span aria-hidden="true" className="shrink-0 text-[11px] leading-4 text-muted-foreground">
                  {item.category}
                </span>
                <span
                  aria-hidden="true"
                  className={["size-1.5 shrink-0 rounded-full", active ? "bg-emerald-500" : "border border-muted-foreground/60"].join(" ")}
                />
                <span className={["min-w-0 flex-1 truncate text-[13px]", active ? "text-foreground" : "text-muted-foreground"].join(" ")}>
                  {item.text}
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={active}
                  aria-label={`${active ? t.pause : t.resume}: ${item.text}`}
                  onClick={() => toggle(item.id)}
                  className={chipActionClass(!active)}
                >
                  {active ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
                </button>
                <button
                  type="button"
                  aria-label={`${t.forget}: ${item.text}`}
                  onClick={() => forget(item.id)}
                  className={chipActionClass(false, "hover:text-rose-600 dark:hover:text-rose-400")}
                >
                  <X className="size-3.5" />
                </button>
              </motion.li>
            );
          })}

          {visible.length === 0 && (
            <motion.li
              key="empty"
              initial={reduced ? false : { opacity: 0 }}
              animate={{ opacity: 1, transition: ENTER }}
              exit={{ opacity: 0, transition: reduced ? NOTHING : EXIT }}
              className="px-2 py-1.5 text-[12.5px] text-muted-foreground"
            >
              {t.empty}
            </motion.li>
          )}
        </AnimatePresence>
      </ul>

      <AnimatePresence initial={false}>
        {pending && (
          <motion.div
            key={pending.key}
            role="status"
            initial={reduced ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1, transition: ENTER }}
            exit={{ height: 0, marginBottom: 0, opacity: 0, transition: reduced ? NOTHING : EXIT }}
            className="mb-1 overflow-hidden px-2.5"
          >
            <div className="relative flex h-8 items-center gap-2 overflow-hidden rounded-lg bg-foreground pr-1 pl-3 text-background">
              {!reduced && (
                <motion.span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-px origin-left bg-background/40"
                  initial={{ scaleX: 1 }}
                  animate={{ scaleX: 0 }}
                  transition={{ duration: recoveryMs / 1000, ease: "linear" }}
                />
              )}
              <Undo2 aria-hidden="true" className="size-3.5 shrink-0" />
              <span className="min-w-0 flex-1 truncate text-[12.5px]">{t.forgotten(pending.item.text)}</span>
              <button
                type="button"
                onClick={undo}
                className="inline-flex h-6 shrink-0 cursor-pointer items-center rounded-full bg-background px-2.5 text-[12px] font-medium text-foreground transition-[background-color,transform] duration-150 hover:bg-background/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96]"
              >
                {t.undo}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <form
        onSubmit={handleSubmit}
        className="mx-2.5 mb-2.5 flex h-9 items-center gap-2 rounded-xl bg-muted/50 pr-2 pl-2.5 ring-1 ring-inset ring-transparent transition-[background-color,box-shadow] duration-150 focus-within:bg-muted focus-within:ring-ring/50"
      >
        <Plus aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
        <input
          value={draft}
          aria-label={t.addMemory}
          placeholder={t.addPlaceholder}
          onChange={(event) => setDraft(event.target.value)}
          className="h-8 min-w-0 flex-1 bg-transparent text-[13px] text-foreground outline-none placeholder:text-muted-foreground"
        />
        <kbd aria-hidden="true" className="hidden shrink-0 font-mono text-[10.5px] text-muted-foreground @min-[19rem]:inline">
          ↵
        </kbd>
      </form>
    </section>
  );
}
