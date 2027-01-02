"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { ChevronDown } from "lucide-react";

export interface SpringAccordionItem {
  id: string;
  title: string;
  subtitle?: string;
  badge?: string;
  content: React.ReactNode;
  disabled?: boolean;
}

export interface SpringAccordionProps {
  items: readonly SpringAccordionItem[];
  /** Single-item or multi-item expansion mode */
  type?: "single" | "multiple";
  /** Allow closing the last open item in single mode */
  collapsible?: boolean;
  /** Controlled open item id (single) or ids (multiple) */
  value?: string | string[];
  /** Uncontrolled initial open item id(s) */
  defaultValue?: string | string[];
  /** Fires whenever expanded items change */
  onValueChange?: (value: string | string[]) => void;
  /** Display monospace 01/02/03 telemetry index badges */
  showIndex?: boolean;
  /** Accessible label for the accordion group */
  ariaLabel?: string;
  className?: string;
}

const EASE_OPEN: [number, number, number, number] = [0.22, 1, 0.36, 1];
const EASE_CLOSE: [number, number, number, number] = [0.4, 0, 1, 1];

function toIdList(val: string | string[] | undefined): string[] {
  if (val === undefined) return [];
  if (Array.isArray(val)) return val.filter(Boolean);
  return val ? [val] : [];
}

interface MeasuredPanelProps {
  id: string;
  labelledBy: string;
  isOpen: boolean;
  reduced: boolean;
  children: React.ReactNode;
}

function MeasuredPanel({
  id,
  labelledBy,
  isOpen,
  reduced,
  children,
}: MeasuredPanelProps) {
  const innerRef = React.useRef<HTMLDivElement | null>(null);
  const [height, setHeight] = React.useState<number>(0);

  React.useLayoutEffect(() => {
    const el = innerRef.current;
    if (!el) return;

    const measure = () => {
      const next = Math.ceil(el.getBoundingClientRect().height);
      setHeight(next);
    };
    measure();

    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [children, isOpen]);

  return (
    <motion.div
      id={id}
      role="region"
      aria-labelledby={labelledBy}
      aria-hidden={!isOpen}
      inert={!isOpen ? true : undefined}
      initial={false}
      animate={{
        height: isOpen ? height : 0,
        opacity: isOpen ? 1 : 0,
      }}
      transition={
        reduced
          ? { duration: 0 }
          : isOpen
            ? {
                height: { duration: 0.28, ease: EASE_OPEN },
                opacity: { duration: 0.22, ease: EASE_OPEN },
              }
            : {
                height: { duration: 0.18, ease: EASE_CLOSE },
                opacity: { duration: 0.12, ease: EASE_CLOSE },
              }
      }
      className="overflow-hidden will-change-[height,opacity]"
    >
      <div ref={innerRef} className="w-full min-w-0 px-3.5 pb-3.5 pt-0.5">
        <div className="border-t border-border/60 pt-3 text-[13px] leading-relaxed text-muted-foreground">
          {children}
        </div>
      </div>
    </motion.div>
  );
}

export function SpringAccordion({
  items,
  type = "single",
  collapsible = true,
  value: controlledValue,
  defaultValue,
  onValueChange,
  showIndex = true,
  ariaLabel = "Accordion",
  className = "",
}: SpringAccordionProps) {
  const reduced = Boolean(useReducedMotion());
  const uid = React.useId();
  const isControlled = controlledValue !== undefined;

  const [uncontrolled, setUncontrolled] = React.useState<string[]>(() => {
    const initial = toIdList(defaultValue);
    if (type === "single") return initial.slice(0, 1);
    return initial;
  });

  const openIds = React.useMemo(() => {
    const raw = isControlled ? toIdList(controlledValue) : uncontrolled;
    return type === "single" ? raw.slice(0, 1) : raw;
  }, [controlledValue, isControlled, type, uncontrolled]);

  const triggerRefs = React.useRef<Array<HTMLButtonElement | null>>([]);

  const toggleItem = React.useCallback(
    (itemId: string) => {
      const isCurrentlyOpen = openIds.includes(itemId);
      let nextIds: string[];

      if (type === "single") {
        if (isCurrentlyOpen) {
          nextIds = collapsible ? [] : openIds;
        } else {
          nextIds = [itemId];
        }
      } else {
        nextIds = isCurrentlyOpen
          ? openIds.filter((id) => id !== itemId)
          : [...openIds, itemId];
      }

      if (!isControlled) {
        setUncontrolled(nextIds);
      }
      onValueChange?.(type === "single" ? (nextIds[0] ?? "") : nextIds);
    },
    [collapsible, isControlled, onValueChange, openIds, type]
  );

  const focusNextHeader = (currentIndex: number, step: 1 | -1 | "home" | "end") => {
    const enabledIndices = items
      .map((item, idx) => (item.disabled ? -1 : idx))
      .filter((idx) => idx >= 0);
    if (enabledIndices.length === 0) return;

    let targetIdx: number;
    if (step === "home") {
      targetIdx = enabledIndices[0];
    } else if (step === "end") {
      targetIdx = enabledIndices[enabledIndices.length - 1];
    } else {
      const pos = enabledIndices.indexOf(currentIndex);
      const nextPos =
        pos === -1
          ? 0
          : (pos + step + enabledIndices.length) % enabledIndices.length;
      targetIdx = enabledIndices[nextPos];
    }

    triggerRefs.current[targetIdx]?.focus();
  };

  const handleHeaderKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      focusNextHeader(index, 1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      focusNextHeader(index, -1);
    } else if (event.key === "Home") {
      event.preventDefault();
      focusNextHeader(index, "home");
    } else if (event.key === "End") {
      event.preventDefault();
      focusNextHeader(index, "end");
    }
  };

  return (
    <div
      role="region"
      aria-label={ariaLabel}
      className={[
        "flex w-full max-w-full min-w-0 flex-col gap-2",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {items.map((item, idx) => {
        const isOpen = openIds.includes(item.id);
        const triggerId = `${uid}-trigger-${item.id}`;
        const panelId = `${uid}-panel-${item.id}`;
        const indexLabel = String(idx + 1).padStart(2, "0");

        return (
          <div
            key={item.id}
            data-state={isOpen ? "open" : "closed"}
            className={[
              "w-full min-w-0 overflow-hidden rounded-2xl transition-all duration-200",
              isOpen
                ? "bg-card ring-1 ring-inset ring-foreground/15 shadow-[0_6px_18px_-12px_color-mix(in_oklch,var(--foreground)_22%,transparent)]"
                : "bg-card/75 ring-1 ring-inset ring-border/80 shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:bg-card hover:ring-foreground/14",
              item.disabled ? "opacity-45" : "",
            ].join(" ")}
          >
            <h3 className="m-0 flex w-full min-w-0">
              <button
                ref={(node) => {
                  triggerRefs.current[idx] = node;
                }}
                id={triggerId}
                type="button"
                disabled={item.disabled}
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggleItem(item.id)}
                onKeyDown={(e) => handleHeaderKeyDown(e, idx)}
                className={[
                  "flex min-h-[48px] w-full min-w-0 cursor-pointer items-center justify-between gap-3 px-3.5 py-2.5 text-left transition-colors duration-150",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                  "disabled:cursor-not-allowed active:scale-[0.995]",
                ].join(" ")}
              >
                <span className="flex min-w-0 flex-1 items-center gap-2.5">
                  {showIndex && (
                    <span
                      className={[
                        "inline-flex h-6 min-w-[26px] shrink-0 items-center justify-center rounded-md px-1 font-mono text-[11px] font-medium tabular-nums ring-1 ring-inset transition-colors duration-150",
                        isOpen
                          ? "bg-foreground text-background ring-foreground/20"
                          : "bg-muted text-muted-foreground ring-border/70",
                      ].join(" ")}
                    >
                      {indexLabel}
                    </span>
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13.5px] font-medium text-foreground">
                      {item.title}
                    </span>
                    {item.subtitle && (
                      <span className="mt-0.5 block truncate text-[11.5px] text-muted-foreground">
                        {item.subtitle}
                      </span>
                    )}
                  </span>
                </span>

                <span className="flex shrink-0 items-center gap-2">
                  {item.badge && (
                    <span className="rounded-md bg-muted/85 px-1.5 py-0.5 font-mono text-[11px] tabular-nums text-muted-foreground ring-1 ring-inset ring-border/70">
                      {item.badge}
                    </span>
                  )}
                  <span
                    aria-hidden="true"
                    className={[
                      "flex size-7 shrink-0 items-center justify-center rounded-lg transition-colors duration-150",
                      isOpen
                        ? "bg-muted text-foreground"
                        : "text-muted-foreground",
                    ].join(" ")}
                  >
                    <ChevronDown
                      className={[
                        "size-4 transition-transform duration-200",
                        isOpen ? "rotate-180" : "",
                      ].join(" ")}
                    />
                  </span>
                </span>
              </button>
            </h3>

            <MeasuredPanel
              id={panelId}
              labelledBy={triggerId}
              isOpen={isOpen}
              reduced={reduced}
            >
              {item.content}
            </MeasuredPanel>
          </div>
        );
      })}
    </div>
  );
}

export default SpringAccordion;
