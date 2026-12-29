"use client";

import * as React from "react";
import { Check, ChevronRight, MoreHorizontal } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

export interface BreadcrumbItem {
  id: string;
  label: React.ReactNode;
  /** Renders the crumb as a link instead of a button */
  href?: string;
  /** Show only an accessible label (pass an icon through `icon`) */
  iconOnly?: boolean;
  icon?: React.ReactNode;
}

export interface BreadcrumbMorphLabels {
  /** Nav landmark name */
  nav: string;
  /** Ellipsis pill name, receives the hidden count */
  expand: (count: number) => string;
  /** Hidden-levels listbox name */
  hidden: string;
  /** Appended to the current crumb */
  current: string;
}

export interface BreadcrumbMorphProps {
  items: BreadcrumbItem[];
  /** Id of the current (last) crumb. Defaults to the last item */
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string, index: number) => void;
  /** Maximum crumbs shown before intermediate levels condense (min 3) */
  maxVisible?: number;
  labels?: Partial<BreadcrumbMorphLabels>;
  className?: string;
}

const DEFAULT_LABELS: BreadcrumbMorphLabels = {
  nav: "面包屑导航",
  expand: (count) => `显示 ${count} 个隐藏层级`,
  hidden: "隐藏的层级",
  current: "（当前）",
};

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];
const EASE_IN: [number, number, number, number] = [0.4, 0, 1, 1];
const POPUP_SPRING = { type: "spring" as const, stiffness: 480, damping: 34, mass: 0.85 };

const levelPad = (index: number) => String(index + 1).padStart(2, "0");

export function BreadcrumbMorph({
  items,
  value,
  defaultValue,
  onValueChange,
  maxVisible = 4,
  className = "",
  labels,
}: BreadcrumbMorphProps) {
  const text = { ...DEFAULT_LABELS, ...labels };
  const reduced = Boolean(useReducedMotion());
  const baseId = React.useId();

  const [uncontrolled, setUncontrolled] = React.useState(defaultValue ?? items[items.length - 1]?.id ?? "");
  const isControlled = value !== undefined;
  const current = isControlled ? value : uncontrolled;

  const limit = Math.max(3, maxVisible);
  const collapsed = items.length > limit;
  const tailCount = limit - 2;
  const hiddenFrom = 1;
  const hiddenTo = collapsed ? Math.max(hiddenFrom, items.length - tailCount) : hiddenFrom;
  const hiddenCount = hiddenTo - hiddenFrom;
  const isHidden = (index: number) => index >= hiddenFrom && index < hiddenTo;

  const [open, setOpen] = React.useState(false);
  const triggerRef = React.useRef<HTMLButtonElement | null>(null);
  const popoverRef = React.useRef<HTMLDivElement | null>(null);
  const optionRefs = React.useRef<Array<HTMLButtonElement | null>>([]);

  const close = React.useCallback((restoreFocus = false) => {
    setOpen(false);
    if (restoreFocus) triggerRef.current?.focus();
  }, []);

  const select = (item: BreadcrumbItem, index: number) => {
    close(true);
    if (item.id === current) return;
    if (!isControlled) setUncontrolled(item.id);
    onValueChange?.(item.id, index);
  };

  // Outside press and focus-leaving dismiss
  React.useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (target && (popoverRef.current?.contains(target) || triggerRef.current?.contains(target))) return;
      setOpen(false);
    };
    const onFocusIn = (event: FocusEvent) => {
      const target = event.target as Node | null;
      if (target && popoverRef.current?.contains(target)) return;
      setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("focusin", onFocusIn);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("focusin", onFocusIn);
    };
  }, [open]);

  React.useEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(() => optionRefs.current[0]?.focus());
    return () => cancelAnimationFrame(frame);
  }, [open]);

  const crumbTransition = reduced
    ? { duration: 0 }
    : {
        width: { duration: 0.28, ease: EASE_OUT },
        opacity: { duration: 0.2 },
      };

  const crumbClass =
    "inline-flex h-8 items-center rounded-lg text-[13px] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

  const renderCrumb = (item: BreadcrumbItem, index: number) => {
    const isCurrent = item.id === current;
    const inner = (
      <>
        {item.icon && <span className="inline-flex shrink-0 [&>svg]:size-3.5">{item.icon}</span>}
        <span className={item.iconOnly ? "sr-only" : "max-w-[168px] truncate"}>{item.label}</span>
        {isCurrent && <span className="sr-only">{text.current}</span>}
      </>
    );
    const shape = item.iconOnly ? "size-8 justify-center" : "gap-1.5 px-2";
    const state = isCurrent
      ? "font-medium text-foreground"
      : "cursor-pointer text-muted-foreground hover:bg-muted hover:text-foreground";

    if (isCurrent) {
      return (
        <span aria-current="page" className={`${crumbClass} ${shape} ${state}`}>
          {inner}
        </span>
      );
    }
    if (item.href) {
      return (
        <a
          href={item.href}
          onClick={(event) => {
            event.preventDefault();
            select(item, index);
          }}
          className={`${crumbClass} ${shape} ${state}`}
        >
          {inner}
        </a>
      );
    }
    return (
      <button
        type="button"
        onClick={() => select(item, index)}
        className={`${crumbClass} ${shape} ${state}`}
      >
        {inner}
      </button>
    );
  };

  const hiddenItems = items.slice(hiddenFrom, hiddenTo);

  return (
    <nav aria-label={text.nav} className={["relative", className].filter(Boolean).join(" ")}>
      <ol className="flex items-center">
        <AnimatePresence initial={false}>
{items.map((item, index) => {
            const hidden = isHidden(index);
            return (
              <React.Fragment key={item.id}>
                {/* The ellipsis sits where the hidden levels begin, so it grows as they fold. */}
                {collapsed && index === hiddenFrom && hiddenCount > 0 && (
                  <motion.li
                    initial={{ width: 0, opacity: 0 }}
                    animate={{ width: "auto", opacity: 1 }}
                    exit={{ width: 0, opacity: 0 }}
                    transition={crumbTransition}
                    className="relative min-w-0 overflow-hidden"
                  >
                    <div className="flex items-center gap-1.5 whitespace-nowrap pr-1.5">
                      <ChevronRight className="size-3.5 shrink-0 text-muted-foreground/60" />
                      <button
                        ref={triggerRef}
                        type="button"
                        aria-expanded={open}
                        aria-controls={`${baseId}-levels`}
                        aria-label={text.expand(hiddenCount)}
                        onClick={() => setOpen((value) => !value)}
                        className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full border border-border bg-card px-2.5 text-muted-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96]"
                      >
                        <MoreHorizontal className="size-3.5" />
                        <span className="font-mono text-[11.5px] leading-none tabular-nums">{hiddenCount}</span>
                      </button>
                    </div>
                  </motion.li>
                )}
                <motion.li
                  aria-hidden={hidden || undefined}
                  inert={hidden}
                  initial={{ width: 0, opacity: 0 }}
                  animate={{ width: hidden ? 0 : "auto", opacity: hidden ? 0 : 1 }}
                  exit={{ width: 0, opacity: 0 }}
                  transition={crumbTransition}
                  className="min-w-0 overflow-hidden"
                >
                  <div className="flex items-center gap-1.5 whitespace-nowrap pr-1.5">
                    {index > 0 && <ChevronRight className="size-3.5 shrink-0 text-muted-foreground/60" />}
                    {renderCrumb(item, index)}
                  </div>
                </motion.li>
              </React.Fragment>
            );
          })}
        </AnimatePresence>
      </ol>

      <AnimatePresence>
        {open && collapsed && hiddenItems.length > 0 && (
          <motion.div
            ref={popoverRef}
            id={`${baseId}-levels`}
            role="listbox"
            aria-label={text.hidden}
            initial={{ opacity: 0, y: -6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1, transition: reduced ? { duration: 0 } : POPUP_SPRING }}
            exit={{ opacity: 0, y: -4, scale: 0.97, transition: { duration: 0.14, ease: EASE_IN } }}
            style={{ transformOrigin: "0 0" }}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                event.preventDefault();
                close(true);
              } else if (event.key === "Tab") {
                setOpen(false);
              }
            }}
            className="absolute left-9 top-[calc(100%+8px)] z-30 w-[232px] rounded-xl border border-border bg-popover p-1.5 text-popover-foreground shadow-[0_8px_30px_rgba(0,0,0,0.12)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.5)]"
          >
            {hiddenItems.map((item, offset) => {
              const index = hiddenFrom + offset;
              const isCurrent = item.id === current;
              return (
                <button
                  key={item.id}
                  ref={(node) => {
                    optionRefs.current[offset] = node;
                  }}
                  type="button"
                  role="option"
                  aria-selected={isCurrent}
                  tabIndex={-1}
                  onClick={() => select(item, index)}
                  onKeyDown={(event) => {
                    let next: number | null = null;
                    if (event.key === "ArrowDown") next = (offset + 1) % hiddenItems.length;
                    else if (event.key === "ArrowUp") next = (offset - 1 + hiddenItems.length) % hiddenItems.length;
                    else if (event.key === "Home") next = 0;
                    else if (event.key === "End") next = hiddenItems.length - 1;
                    if (next === null) return;
                    event.preventDefault();
                    optionRefs.current[next]?.focus();
                  }}
                  className="flex h-8 w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 text-left text-[13px] text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:bg-muted focus-visible:text-foreground focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-border/70"
                >
                  <span className="w-5 shrink-0 font-mono text-[11px] tabular-nums text-muted-foreground/70">
                    {levelPad(index)}
                  </span>
                  <span className="min-w-0 flex-1 truncate">{item.label}</span>
                  {isCurrent && <Check className="size-3.5 shrink-0" />}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}

export default BreadcrumbMorph;
