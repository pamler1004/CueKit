"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, X } from "lucide-react";

export interface ExpandableBentoItem {
  id: string;
  title: string;
  subtitle: string;
  badge?: ReactNode;
  metric?: string;
  metricLabel?: string;
  icon?: ReactNode;
  /** Optional inline graphic inside the collapsed bento tile. */
  preview?: ReactNode;
  /** Rich detail content rendered inside the expanded modal sheet. */
  details: ReactNode;
  /** Span 2 columns on wider grids when set to 2. */
  colSpan?: 1 | 2;
}

export interface ExpandableBentoCardProps {
  items: readonly ExpandableBentoItem[];
  /** Controlled expanded item id. */
  activeId?: string | null;
  /** Initial expanded item id for uncontrolled mode. */
  defaultActiveId?: string | null;
  /** Fired when an item opens or closes. */
  onActiveIdChange?: (id: string | null) => void;
  /** Grid column count on desktop/wide viewports. */
  columns?: 2 | 3;
  /** Accessible label for the close button. */
  closeLabel?: string;
  className?: string;
}

const MODAL_SPRING = { type: "spring" as const, stiffness: 430, damping: 34, mass: 0.72 };
const BACKDROP_EASE = [0.22, 1, 0.36, 1] as const;

export function ExpandableBentoCard({
  items,
  activeId: controlledActiveId,
  defaultActiveId = null,
  onActiveIdChange,
  columns = 2,
  closeLabel = "Close details",
  className = "",
}: ExpandableBentoCardProps) {
  const reduced = Boolean(useReducedMotion());
  const titleId = useId();
  const isControlled = controlledActiveId !== undefined;
  const [uncontrolledId, setUncontrolledId] = useState<string | null>(defaultActiveId);
  const activeId = isControlled ? controlledActiveId : uncontrolledId;

  const [originOffset, setOriginOffset] = useState<{ x: number; y: number }>({ x: 0, y: 12 });
  const triggerMapRef = useRef<Map<string, HTMLButtonElement | null>>(new Map());
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const lastOpenedIdRef = useRef<string | null>(null);

  const activeItem = activeId ? items.find((item) => item.id === activeId) ?? null : null;

  const setOpenId = useCallback(
    (nextId: string | null) => {
      if (!isControlled) {
        setUncontrolledId(nextId);
      }
      onActiveIdChange?.(nextId);
    },
    [isControlled, onActiveIdChange],
  );

  const openItem = useCallback(
    (item: ExpandableBentoItem, buttonEl: HTMLButtonElement | null) => {
      if (buttonEl && typeof window !== "undefined") {
        const rect = buttonEl.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = Math.max(-36, Math.min(36, (cx - window.innerWidth / 2) * 0.14));
        const dy = Math.max(-28, Math.min(28, (cy - window.innerHeight / 2) * 0.14));
        setOriginOffset({ x: dx, y: dy });
      } else {
        setOriginOffset({ x: 0, y: 12 });
      }
      lastOpenedIdRef.current = item.id;
      setOpenId(item.id);
    },
    [setOpenId],
  );

  const closeItem = useCallback(() => {
    const returnId = activeId ?? lastOpenedIdRef.current;
    setOpenId(null);
    if (returnId) {
      requestAnimationFrame(() => {
        triggerMapRef.current.get(returnId)?.focus();
      });
    }
  }, [activeId, setOpenId]);

  useEffect(() => {
    if (!activeItem) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 20);

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        closeItem();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [activeItem, closeItem]);

  const gridColsClass =
    columns === 3 ? "grid-cols-1 sm:grid-cols-3" : "grid-cols-1 sm:grid-cols-2";

  return (
    <>
      <div className={`grid w-full gap-3 ${gridColsClass} ${className}`}>
        {items.map((item) => {
          const isSelected = activeId === item.id;
          const spanClass = item.colSpan === 2 ? "sm:col-span-2" : "";
          return (
            <button
              key={item.id}
              ref={(node) => {
                triggerMapRef.current.set(item.id, node);
              }}
              type="button"
              aria-haspopup="dialog"
              aria-expanded={isSelected}
              onClick={(event) => openItem(item, event.currentTarget)}
              className={[
                "group/bento relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border border-border/85 bg-card p-4 text-left text-foreground",
                "shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-[border-color,box-shadow,transform,background-color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
                "hover:border-foreground/25 hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)] dark:hover:shadow-[0_10px_28px_rgba(0,0,0,0.4)]",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.985] motion-reduce:active:scale-100",
                spanClass,
              ].join(" ")}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  {item.icon && (
                    <span className="grid size-8 shrink-0 place-items-center rounded-xl border border-border/80 bg-muted/70 text-foreground">
                      {item.icon}
                    </span>
                  )}
                  {item.badge && (
                    <span className="inline-flex h-6 items-center rounded-full border border-border/80 bg-muted/60 px-2.5 text-[11px] font-medium text-muted-foreground">
                      {item.badge}
                    </span>
                  )}
                </div>

                <span
                  aria-hidden
                  className="grid size-7 shrink-0 place-items-center rounded-full border border-border/75 bg-background/80 text-muted-foreground transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/bento:translate-x-0.5 group-hover/bento:-translate-y-0.5 group-hover/bento:text-foreground motion-reduce:transform-none"
                >
                  <ArrowUpRight size={14} strokeWidth={1.7} />
                </span>
              </div>

              {item.preview && <div className="mt-3">{item.preview}</div>}

              <div className="mt-3">
                <div className="text-[14px] font-semibold tracking-[-0.02em] text-foreground">
                  {item.title}
                </div>
                <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-muted-foreground">
                  {item.subtitle}
                </p>
              </div>

              {item.metric && (
                <div className="mt-3 flex items-baseline justify-between border-t border-border/70 pt-2.5">
                  <span className="text-[11px] text-muted-foreground">{item.metricLabel}</span>
                  <span className="font-mono text-[13px] font-semibold tabular-nums text-foreground">
                    {item.metric}
                  </span>
                </div>
              )}
            </button>
          );
        })}
      </div>

      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {activeItem && (
              <div
                className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
                role="presentation"
              >
                {/* Frosted backdrop */}
                <motion.div
                  aria-hidden
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: reduced ? 0.1 : 0.2, ease: BACKDROP_EASE }}
                  onClick={closeItem}
                  className="fixed inset-0 bg-background/72 backdrop-blur-md"
                />

                {/* Expanded detail sheet — clean opacity + scale reveal with zero layout text warping */}
                <motion.div
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby={titleId}
                  initial={
                    reduced
                      ? { opacity: 0 }
                      : {
                          opacity: 0,
                          scale: 0.95,
                          x: originOffset.x,
                          y: originOffset.y,
                        }
                  }
                  animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
                  exit={
                    reduced
                      ? { opacity: 0, transition: { duration: 0.1 } }
                      : {
                          opacity: 0,
                          scale: 0.96,
                          y: 8,
                          transition: { duration: 0.16, ease: [0.4, 0, 1, 1] },
                        }
                  }
                  transition={reduced ? { duration: 0.12 } : MODAL_SPRING}
                  className={[
                    "relative z-10 w-full max-w-[520px] overflow-hidden rounded-2xl border border-border bg-card p-6 text-foreground",
                    "shadow-[0_16px_48px_rgba(0,0,0,0.14)] dark:shadow-[0_24px_64px_rgba(0,0,0,0.62)]",
                  ].join(" ")}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      {activeItem.icon && (
                        <div className="grid size-10 shrink-0 place-items-center rounded-xl border border-border/80 bg-muted/75 text-foreground">
                          {activeItem.icon}
                        </div>
                      )}
                      <div>
                        {activeItem.badge && (
                          <div className="mb-1 inline-flex h-5 items-center rounded-full border border-border/80 bg-muted/65 px-2 text-[11px] font-medium text-muted-foreground">
                            {activeItem.badge}
                          </div>
                        )}
                        <h2
                          id={titleId}
                          className="text-[18px] font-semibold tracking-[-0.025em] text-foreground"
                        >
                          {activeItem.title}
                        </h2>
                      </div>
                    </div>

                    <button
                      ref={closeButtonRef}
                      type="button"
                      onClick={closeItem}
                      aria-label={closeLabel}
                      className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full border border-border/80 bg-background text-muted-foreground transition-[background-color,color,transform] duration-150 hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.94] motion-reduce:active:scale-100"
                    >
                      <X size={15} strokeWidth={1.8} />
                    </button>
                  </div>

                  <p className="mt-2.5 text-[13px] leading-relaxed text-muted-foreground">
                    {activeItem.subtitle}
                  </p>

                  {activeItem.metric && (
                    <div className="mt-4 flex items-center justify-between rounded-xl border border-border/80 bg-muted/45 px-3.5 py-2.5">
                      <span className="text-xs text-muted-foreground">
                        {activeItem.metricLabel}
                      </span>
                      <span className="font-mono text-sm font-semibold tabular-nums text-foreground">
                        {activeItem.metric}
                      </span>
                    </div>
                  )}

                  <div className="mt-4 border-t border-border/75 pt-4 text-[13px] leading-relaxed text-foreground/90">
                    {activeItem.details}
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
}
