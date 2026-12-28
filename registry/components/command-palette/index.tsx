"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Search, X } from "lucide-react";

export interface PaletteCommand {
  id: string;
  label: string;
  group?: string;
  keywords?: string[];
  shortcut?: string;
  icon?: ReactNode;
  onSelect?: () => void;
}

export interface CommandPaletteProps {
  commands: readonly PaletteCommand[];
  mode?: "inline" | "modal";
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  onSelect?: (command: PaletteCommand) => void;
  placeholder?: string;
  emptyText?: string;
}

export function CommandPalette({
  commands, mode = "inline", open, defaultOpen = false, onOpenChange,
  value, defaultValue = "", onValueChange, onSelect,
  placeholder = "搜索命令…", emptyText = "没有匹配的命令",
}: CommandPaletteProps) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [localOpen, setOpen] = useState(defaultOpen);
  const [localValue, setValue] = useState(defaultValue);
  const [selected, setSelected] = useState<string>();
  const modal = mode === "modal";
  const shown = !modal || (open ?? localOpen);
  const query = value ?? localValue;
  const needle = query.trim().toLowerCase();
  const groups = new Map<string, PaletteCommand[]>();
  for (const command of commands) {
    const group = command.group ?? "";
    if (![command.label, group, ...(command.keywords ?? [])].join(" ").toLowerCase().includes(needle)) continue;
    if (!groups.has(group)) groups.set(group, []);
    groups.get(group)!.push(command);
  }
  const results = [...groups.values()].flat();
  const active = results.find(item => item.id === selected) ?? results[0];
  const activeId = active ? id + "-" + active.id : undefined;

  useEffect(() => {
    const element = dialog.current;
    if (!modal || !shown || !element) return;
    element.showModal();
    return () => element.close();
  }, [modal, shown]);

  useEffect(() => {
    const container = list.current;
    const option = container?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!container || !option) return;
    const bounds = container.getBoundingClientRect();
    const row = option.getBoundingClientRect();
    if (row.top < bounds.top) container.scrollTop += row.top - bounds.top;
    else if (row.bottom > bounds.bottom) container.scrollTop += row.bottom - bounds.bottom;
  }, [activeId, shown, query]);

  function close() {
    if (open === undefined) setOpen(false);
    onOpenChange?.(false);
  }

  function change(next: string) {
    if (value === undefined) setValue(next);
    setSelected(undefined);
    onValueChange?.(next);
  }

  function execute(item: PaletteCommand) {
    item.onSelect?.();
    onSelect?.(item);
    if (modal) close();
  }

  const panel = (
    <div className="w-full max-w-[400px] overflow-hidden rounded-2xl border border-border bg-card text-[13px] text-foreground shadow-sm">
      <div className="flex h-13 items-center gap-2.5 border-b border-border px-3.5">
        <Search aria-hidden className="size-4 shrink-0 text-muted-foreground" />
        <input
          role="combobox" aria-label={placeholder} aria-autocomplete="list" aria-expanded={shown}
          aria-controls={id} aria-activedescendant={activeId} autoComplete="off"
          className="h-8 min-w-0 flex-1 rounded-lg bg-transparent px-1 outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
          value={query} placeholder={placeholder} onChange={event => change(event.target.value)}
          onKeyDown={event => {
            if (event.nativeEvent.isComposing) return;
            if (event.key === "Escape" && !modal) {
              if (query) { event.stopPropagation(); change(""); }
              return;
            }
            if (!active) return;
            if (event.key === "Enter") {
              event.preventDefault();
              execute(active);
            } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
              event.preventDefault();
              const step = event.key === "ArrowDown" ? 1 : -1;
              setSelected(results[(results.indexOf(active) + step + results.length) % results.length].id);
            }
          }}
        />
        {modal && (
          <button type="button" aria-label="关闭命令面板" onClick={close}
            className="grid size-8 place-items-center rounded-full hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring motion-safe:transition-transform motion-safe:duration-150 motion-safe:active:scale-[0.96]">
            <X aria-hidden className="size-4" />
          </button>
        )}
      </div>
      <motion.div layoutScroll ref={list} id={id} role="listbox" aria-label="命令"
        className="max-h-[min(48dvh,320px)] overflow-y-auto overscroll-contain p-1.5">
        {[...groups].map(([group, entries]) => (
          <div key={group} role={group ? "group" : "presentation"} aria-label={group || undefined}>
            {group && <div aria-hidden className="px-3 pt-2.5 pb-1.5 text-xs text-muted-foreground">{group}</div>}
            {entries.map(item => {
              const current = item === active;
              return (
                <div key={item.id} id={id + "-" + item.id} role="option" aria-selected={current}
                  onPointerMove={event => { if (event.pointerType === "mouse") setSelected(item.id); }}
                  onMouseDown={event => event.preventDefault()} onClick={() => execute(item)}
                  className={'relative isolate flex h-10 cursor-pointer items-center gap-2.5 rounded-lg px-3.5 ' + (current ? "text-background" : "text-foreground")}>
                  {current && (
                    <motion.span aria-hidden layoutId={reduce ? undefined : id + "-highlight"}
                      transition={{ type: "spring", stiffness: 440, damping: 32 }}
                      className="absolute inset-0 -z-10 rounded-lg bg-foreground" />
                  )}
                  {item.icon && <span aria-hidden className="shrink-0 [&>svg]:size-4">{item.icon}</span>}
                  <span className="min-w-0 flex-1 truncate">{item.label}</span>
                  {item.shortcut && <kbd className="rounded-md border border-current/20 px-1.5 py-0.5 font-mono text-[11px] tabular-nums">{item.shortcut}</kbd>}
                </div>
              );
            })}
          </div>
        ))}
      </motion.div>
      {!active && <p role="status" className="px-4 pt-3 pb-7 text-center text-muted-foreground">{emptyText}</p>}
    </div>
  );

  if (!modal) return panel;
  return (
    <dialog ref={dialog} aria-label="命令面板"
      onCancel={event => { event.preventDefault(); close(); }}
      onClick={event => { if (event.target === event.currentTarget) close(); }}
      className="fixed inset-0 m-auto w-[min(400px,92vw)] rounded-2xl bg-transparent p-0 shadow-lg backdrop:bg-foreground/15 backdrop:backdrop-blur-sm">
      {shown && panel}
    </dialog>
  );
}
