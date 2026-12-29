"use client";

import * as React from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import { motion, useInView, useReducedMotion } from "motion/react";

const colors = {
  online: "bg-emerald-500",
  away: "bg-amber-500",
  busy: "bg-rose-500",
  offline: "bg-muted-foreground",
  info: "bg-sky-500",
};

export interface StatusOption {
  value: string;
  label: string;
  tone: keyof typeof colors;
  description?: string;
}

export interface StatusDotPickerProps {
  options: readonly StatusOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  ariaLabel?: string;
  disabled?: boolean;
  className?: string;
}

function Dot({ tone, pulse = false }: { tone: StatusOption["tone"]; pulse?: boolean }) {
  return (
    <span aria-hidden className={`relative size-2.5 shrink-0 rounded-full ${colors[tone]}`}>
      {pulse && tone !== "offline" && (
        <motion.span
          className="absolute inset-0 rounded-full bg-inherit"
          animate={{ scale: [1, 2.1], opacity: [0.48, 0] }}
          transition={{ duration: 1.65, repeat: Infinity, ease: "easeOut" }}
        />
      )}
    </span>
  );
}

export function StatusDotPicker({
  options, value, defaultValue, onValueChange, ariaLabel = "Status", disabled = false, className = "",
}: StatusDotPickerProps) {
  const [local, setLocal] = React.useState(defaultValue);
  const [active, setActive] = React.useState<number | null>(null);
  const trigger = React.useRef<HTMLButtonElement>(null);
  const list = React.useRef<HTMLDivElement>(null);
  const id = React.useId();
  const reduced = useReducedMotion();
  const visible = useInView(trigger);
  const index = Math.max(0, options.findIndex((item) => item.value === (value ?? local)));
  const current = options[index];
  const open = active !== null && !disabled && !!current;
  const highlight = Math.min(active ?? index, options.length - 1);

  React.useLayoutEffect(() => {
    if (!open) {
      setActive(null);
      return;
    }
    const button = trigger.current!;
    const menu = list.current!;
    // The top layer escapes clipping in cards, drawers and scroll containers.
    if (!menu.matches(":popover-open")) menu.showPopover();
    function position() {
      const rect = button.getBoundingClientRect();
      const below = window.innerHeight - rect.bottom - 16;
      const above = rect.top - 16;
      const up = below < menu.scrollHeight && above > below;
      menu.style.maxHeight = Math.max(0, up ? above : below) + "px";
      menu.style.top = (up ? rect.top - 8 - menu.offsetHeight : rect.bottom + 8) + "px";
      const left = rect.left + (rect.width - menu.offsetWidth) / 2;
      menu.style.left = Math.max(8, Math.min(left, window.innerWidth - menu.offsetWidth - 8)) + "px";
    }
    function outside(event: PointerEvent) {
      if (!event.composedPath().includes(button) && !event.composedPath().includes(menu)) setActive(null);
    }
    position();
    const observer = new ResizeObserver(position);
    observer.observe(button);
    observer.observe(menu);
    window.addEventListener("scroll", position, true);
    document.addEventListener("pointerdown", outside);
    window.addEventListener("resize", position);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", position, true);
      document.removeEventListener("pointerdown", outside);
      window.removeEventListener("resize", position);
    };
  }, [open]);

  React.useLayoutEffect(() => {
    if (!open) return;
    const row = document.getElementById(`${id}-${highlight}`);
    row?.scrollIntoView({ block: "nearest" });
  }, [highlight, id, open]);

  function select(next: number) {
    const option = options[next];
    if (!option) return;
    setActive(null);
    if (value === undefined) setLocal(option.value);
    if (option.value !== current.value) onValueChange?.(option.value);
    trigger.current?.focus({ preventScroll: true });
  }

  if (!current) return null;
  return (
    <>
      <button
        type="button"
        ref={trigger}
        role="combobox"
        aria-label={`${ariaLabel}, ${current.label}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        aria-activedescendant={open ? `${id}-${highlight}` : undefined}
        disabled={disabled}
        className={`inline-flex h-10 max-w-full cursor-pointer items-center gap-3 rounded-full border border-border bg-card px-4 text-[14px] font-medium text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition duration-150 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 motion-safe:active:scale-[0.96] ${className}`}
        onClick={(event) => {
          event.currentTarget.focus({ preventScroll: true });
          setActive(open ? null : index);
        }}
        onBlur={() => setActive(null)}
        onKeyDown={(event) => {
          switch (event.key) {
            case "ArrowDown": setActive(open ? (highlight + 1) % options.length : index); break;
            case "ArrowUp": setActive(open ? (highlight + options.length - 1) % options.length : index); break;
            case "Home": setActive(0); break;
            case "End": setActive(options.length - 1); break;
            case "Escape":
              if (!open) return;
              event.stopPropagation();
              setActive(null);
              break;
            case "Enter":
            case " ":
              if (open) select(highlight);
              else setActive(index);
              break;
            default: return;
          }
          event.preventDefault();
        }}
      >
        <Dot tone={current.tone} pulse={visible && !reduced && !disabled} />
        <span className="grid min-w-0 text-left">
          {options.map((option, i) => (
            <span key={option.value} className={`col-start-1 row-start-1 truncate ${i !== index ? "invisible" : ""}`}>{option.label}</span>
          ))}
        </span>
        <ChevronsUpDown aria-hidden className="size-4 shrink-0 text-muted-foreground" />
      </button>
      <motion.div
        ref={list} popover="manual" id={id} role="listbox" aria-label={ariaLabel}
        inert={!open}
        aria-hidden={!open}
        initial={false}
        animate={{ opacity: open ? 1 : 0, y: open || reduced ? 0 : -6 }}
        transition={reduced ? { duration: 0 } : open
          ? { type: "spring", stiffness: 450, damping: 33 }
          : { duration: 0.15, ease: [0.4, 0, 1, 1] }}
        onAnimationComplete={() => {
          const menu = list.current;
          if (menu?.inert && menu.matches(":popover-open")) menu.hidePopover();
        }}
        className="fixed inset-auto m-0 w-64 max-w-[calc(100vw-1rem)] overflow-y-auto overscroll-contain rounded-2xl border-none bg-transparent p-0 text-foreground shadow-[0_8px_30px_rgba(0,0,0,0.10)]"
        onMouseDown={(event) => event.preventDefault()}
      >
        <div className="space-y-0.5 rounded-2xl border border-border bg-card p-1.5">
          {options.map((option, i) => (
            <div
              key={option.value} id={`${id}-${i}`} role="option" aria-selected={i === index}
              onPointerMove={(event) => { if (event.pointerType === "mouse") setActive(i); }}
              onClick={() => select(i)}
              className={`flex min-h-9 cursor-pointer items-center gap-3 rounded-lg px-3.5 py-2 text-[13px] text-foreground hover:bg-muted hover:ring-1 hover:ring-inset hover:ring-border/70 ${
                i === highlight || i === index ? "bg-muted ring-1 ring-inset ring-border/70" : ""
              }`}
            >
              <Dot tone={option.tone} />
              <span className="min-w-0 flex-1 break-words">
                <span className="block font-medium">{option.label}</span>
                {option.description && <span className="block text-xs text-muted-foreground">{option.description}</span>}
              </span>
              {i === index && <Check aria-hidden className="size-4 shrink-0" />}
            </div>
          ))}
        </div>
      </motion.div>
    </>
  );
}
