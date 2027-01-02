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
  /** Accessible names for the listbox, modal dialog and close button. */
  labels?: Partial<CommandPaletteLabels>;
  /** Optional hint bar under the results, e.g. keyboard legend. */
  footer?: ReactNode;
}

export interface CommandPaletteLabels {
  list: string;
  dialog: string;
  close: string;
}

const DEFAULT_LABELS: CommandPaletteLabels = {
  list: "命令",
  dialog: "命令面板",
  close: "关闭命令面板",
};

export function CommandPalette({
  commands,
  mode = "inline",
  open,
  defaultOpen = false,
  onOpenChange,
  value,
  defaultValue = "",
  onValueChange,
  onSelect,
  placeholder = "搜索命令…",
  emptyText = "没有匹配的命令",
  labels,
  footer,
}: CommandPaletteProps) {
  const text = { ...DEFAULT_LABELS, ...labels };
  const reduced = useReducedMotion();
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const list = useRef<HTMLDivElement>(null);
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
    if (![command.label, group, ...(command.keywords ?? [])].join(" ").toLowerCase().includes(needle)) {
      continue;
    }
    if (!groups.has(group)) groups.set(group, []);
    groups.get(group)!.push(command);
  }
  const results = [...groups.values()].flat();
  const active = results.find((item) => item.id === selected) ?? results[0];
  const activeId = active ? `${id}-${active.id}` : undefined;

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
    <div className="w-full max-w-[420px] overflow-hidden rounded-2xl border border-border/80 bg-card text-[13px] text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_30px_rgba(0,0,0,0.07)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.3),0_12px_36px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.04)]">
      <div className="flex h-12 items-center gap-2.5 border-b border-border/80 px-3.5">
        <Search aria-hidden className="size-4 shrink-0 text-muted-foreground" />
        <input
          role="combobox"
          aria-label={placeholder}
          aria-autocomplete="list"
          aria-expanded={shown}
          aria-controls={id}
          aria-activedescendant={activeId}
          autoComplete="off"
          className="h-8 min-w-0 flex-1 bg-transparent text-[13.5px] text-foreground outline-none placeholder:text-muted-foreground/75"
          value={query}
          placeholder={placeholder}
          onChange={(event) => change(event.target.value)}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing) return;
            if (event.key === "Escape" && !modal) {
              if (query) {
                event.stopPropagation();
                change("");
              }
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
          <button
            type="button"
            aria-label={text.close}
            onClick={close}
            className="grid size-7 cursor-pointer place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X aria-hidden className="size-4" />
          </button>
        )}
      </div>

      {/* Crisp, instant neutral surface selection (Raycast/Linear feel — never blinding white flash or floaty lag!) */}
      <div
        ref={list}
        id={id}
        role="listbox"
        aria-label={text.list}
        className="max-h-[min(48dvh,320px)] overflow-y-auto overscroll-contain p-1.5"
      >
        {[...groups].map(([group, entries], groupIndex) => (
          <div
            key={group}
            role={group ? "group" : "presentation"}
            aria-label={group || undefined}
            className={groupIndex > 0 ? "mt-1.5" : undefined}
          >
            {group && (
              <div
                aria-hidden
                className="px-2.5 pb-1 pt-1.5 text-[11px] font-medium tracking-wide text-muted-foreground/80"
              >
                {group}
              </div>
            )}
            {entries.map((item) => {
              const current = item === active;
              return (
                <div
                  key={item.id}
                  id={`${id}-${item.id}`}
                  role="option"
                  aria-selected={current}
                  onPointerEnter={(event) => {
                    if (event.pointerType === "mouse") setSelected(item.id);
                  }}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => execute(item)}
                  className={[
                    "flex h-9 cursor-pointer items-center gap-2.5 rounded-lg px-2.5 transition-[background-color,color] duration-75 select-none",
                    current
                      ? "bg-muted text-foreground ring-1 ring-inset ring-border/70"
                      : "text-muted-foreground hover:text-foreground",
                  ].join(" ")}
                >
                  {item.icon && (
                    <span
                      aria-hidden
                      className={[
                        "inline-flex shrink-0 items-center [&>svg]:size-4",
                        current ? "text-foreground" : "text-muted-foreground/80",
                      ].join(" ")}
                    >
                      {item.icon}
                    </span>
                  )}
                  <span className="min-w-0 flex-1 truncate font-medium leading-none">
                    {item.label}
                  </span>
                  {item.shortcut && (
                    <kbd
                      className={[
                        "inline-flex h-5 items-center rounded-md border px-1.5 font-mono text-[11px] leading-none tabular-nums",
                        current
                          ? "border-border bg-background text-foreground/85"
                          : "border-border/70 bg-muted/50 text-muted-foreground",
                      ].join(" ")}
                    >
                      {item.shortcut}
                    </kbd>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {!active && (
        <p role="status" className="px-4 pb-7 pt-4 text-center text-xs text-muted-foreground">
          {emptyText}
        </p>
      )}

      {footer && (
        <div className="flex h-9 items-center gap-3 border-t border-border/80 bg-muted/40 px-3.5 text-[11px] text-muted-foreground">
          {footer}
        </div>
      )}
    </div>
  );

  if (!modal) return panel;
  return (
    <dialog
      ref={dialog}
      aria-label={text.dialog}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
      className="fixed inset-0 m-auto w-[min(420px,92vw)] overflow-visible rounded-2xl bg-transparent p-0 backdrop:bg-foreground/35 backdrop:backdrop-blur-xs dark:backdrop:bg-background/70"
    >
      {shown && (
        <motion.div
          initial={reduced ? false : { opacity: 0, scale: 0.98, y: 6 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        >
          {panel}
        </motion.div>
      )}
    </dialog>
  );
}
