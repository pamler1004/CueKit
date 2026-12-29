"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { useReducedMotion } from "motion/react";

export interface ImageAccordionItem {
  id: string;
  /** Optional formatted index (defaults to 01, 02, ...). */
  index?: string;
  title: string;
  subtitle?: string;
  tag?: string;
  /** Visual plate rendered behind the caption (SVG, canvas, or custom element). */
  artwork: ReactNode;
}

export interface ImageAccordionStripProps {
  items: readonly ImageAccordionItem[];
  /** Controlled active panel id (null collapses all panels evenly). */
  activeId?: string | null;
  /** Initial active panel id for uncontrolled mode. */
  defaultActiveId?: string | null;
  /** Fired whenever the active panel changes. */
  onActiveIdChange?: (id: string | null) => void;
  /** Expand panels on hover or only on explicit click/focus. */
  trigger?: "hover" | "click";
  /** Strip height in pixels. */
  height?: number;
  /** Gap between panels in pixels. */
  gap?: number;
  /** Relative flex-grow weight of the expanded panel. */
  expandedRatio?: number;
  /** Accessible label for the gallery strip. */
  ariaLabel?: string;
  className?: string;
}

export function ImageAccordionStrip({
  items,
  activeId: controlledActiveId,
  defaultActiveId = null,
  onActiveIdChange,
  trigger = "hover",
  height = 240,
  gap = 8,
  expandedRatio = 3.4,
  ariaLabel = "Interactive gallery accordion",
  className = "",
}: ImageAccordionStripProps) {
  const reduced = Boolean(useReducedMotion());
  const isControlled = controlledActiveId !== undefined;
  const [uncontrolledId, setUncontrolledId] = useState<string | null>(defaultActiveId);
  const activeId = isControlled ? controlledActiveId : uncontrolledId;

  const panelRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const stripRef = useRef<HTMLDivElement | null>(null);
  const weightsRef = useRef<number[]>([]);
  const velocitiesRef = useRef<number[]>([]);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);

  const setActive = useCallback(
    (nextId: string | null) => {
      if (!isControlled) {
        setUncontrolledId(nextId);
      }
      onActiveIdChange?.(nextId);
    },
    [isControlled, onActiveIdChange],
  );

  // Compute target flex-grow weights with smooth neighbor falloff
  const computeTargets = useCallback(
    (currentActiveId: string | null) => {
      const activeIdx = currentActiveId
        ? items.findIndex((item) => item.id === currentActiveId)
        : -1;
      return items.map((_, i) => {
        if (activeIdx < 0) return 1;
        const dist = Math.abs(i - activeIdx);
        if (dist === 0) return expandedRatio;
        if (dist === 1) return 1.05;
        return 0.78;
      });
    },
    [expandedRatio, items],
  );

  // Sync panel array length and run damped RAF spring when activeId or items change
  useEffect(() => {
    const targets = computeTargets(activeId);

    if (weightsRef.current.length !== items.length) {
      weightsRef.current = [...targets];
      velocitiesRef.current = new Array(items.length).fill(0);
      targets.forEach((w, i) => {
        const el = panelRefs.current[i];
        if (el) el.style.flexGrow = String(w);
      });
      return;
    }

    if (reduced) {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      weightsRef.current = [...targets];
      velocitiesRef.current.fill(0);
      targets.forEach((w, i) => {
        const el = panelRefs.current[i];
        if (el) el.style.flexGrow = String(w);
      });
      return;
    }

    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    lastTimeRef.current = 0;
    const stiffness = 240;
    const damping = 26;

    const step = (now: number) => {
      const dt =
        lastTimeRef.current === 0
          ? 1 / 60
          : Math.min(0.045, Math.max(0.004, (now - lastTimeRef.current) / 1000));
      lastTimeRef.current = now;

      let settled = true;
      for (let i = 0; i < targets.length; i++) {
        const target = targets[i];
        let value = weightsRef.current[i] ?? 1;
        let velocity = velocitiesRef.current[i] ?? 0;

        const force = (target - value) * stiffness;
        velocity = (velocity + force * dt) * Math.exp(-damping * dt);
        value += velocity * dt;

        if (Math.abs(target - value) < 0.004 && Math.abs(velocity) < 0.004) {
          value = target;
          velocity = 0;
        } else {
          settled = false;
        }

        weightsRef.current[i] = value;
        velocitiesRef.current[i] = velocity;

        const el = panelRefs.current[i];
        if (el) {
          el.style.flexGrow = value.toFixed(4);
        }
      }

      if (!settled) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(step);

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [activeId, computeTargets, items.length, reduced]);

  function handlePointerEnter(item: ImageAccordionItem, event: PointerEvent<HTMLButtonElement>) {
    if (trigger === "hover" && event.pointerType !== "touch") {
      setActive(item.id);
    }
  }

  function handleClick(item: ImageAccordionItem) {
    if (trigger === "click") {
      setActive(activeId === item.id ? null : item.id);
    } else {
      setActive(item.id);
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, idx: number) {
    if (items.length === 0) return;
    let nextIdx: number | null = null;
    if (event.key === "ArrowRight") {
      nextIdx = (idx + 1) % items.length;
    } else if (event.key === "ArrowLeft") {
      nextIdx = (idx - 1 + items.length) % items.length;
    } else if (event.key === "Home") {
      nextIdx = 0;
    } else if (event.key === "End") {
      nextIdx = items.length - 1;
    }
    if (nextIdx !== null) {
      event.preventDefault();
      const targetItem = items[nextIdx];
      if (targetItem) {
        setActive(targetItem.id);
        panelRefs.current[nextIdx]?.focus();
      }
    }
  }

  return (
    <div
      ref={stripRef}
      role="region"
      aria-label={ariaLabel}
      style={{ height, gap }}
      className={`flex w-full min-w-0 select-none items-stretch overflow-hidden ${className}`}
    >
      {items.map((item, idx) => {
        const isActive = activeId === item.id;
        const formattedIndex = item.index ?? String(idx + 1).padStart(2, "0");

        return (
          <button
            key={item.id}
            ref={(node) => {
              panelRefs.current[idx] = node;
            }}
            type="button"
            aria-pressed={isActive}
            aria-label={`${formattedIndex} ${item.title}`}
            onPointerEnter={(event) => handlePointerEnter(item, event)}
            onFocus={() => setActive(item.id)}
            onClick={() => handleClick(item)}
            onKeyDown={(event) => handleKeyDown(event, idx)}
            style={{ flexBasis: 0, minWidth: 0, flexGrow: isActive ? expandedRatio : 1 }}
            className={[
              "group/panel relative flex h-full min-w-0 flex-1 cursor-pointer overflow-hidden rounded-2xl border border-border/85 bg-card p-0 text-left text-foreground",
              "shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-[border-color,box-shadow] duration-200",
              isActive
                ? "border-foreground/25 shadow-[0_8px_24px_rgba(0,0,0,0.08)] dark:shadow-[0_10px_28px_rgba(0,0,0,0.45)]"
                : "hover:border-foreground/20",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
            ].join(" ")}
          >
            {/* Full-bleed SVG/visual art plate */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 overflow-hidden bg-muted/40"
            >
              <div
                className={[
                  "h-full w-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                  isActive ? "scale-[1.02]" : "scale-100 opacity-85",
                ].join(" ")}
              >
                {item.artwork}
              </div>
            </div>

            {/* Subtle top-left index badge visible on collapsed panels */}
            <div
              className={[
                "pointer-events-none absolute top-3 left-3 z-10 inline-flex h-6 items-center rounded-full border border-border/75 bg-background/80 px-2 font-mono text-[11px] font-medium tabular-nums text-foreground backdrop-blur-md",
                "transition-opacity duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                isActive ? "opacity-100" : "opacity-85",
              ].join(" ")}
            >
              {formattedIndex}
            </div>

            {/* Bottom frosted glass caption revealed smoothly on active panel */}
            <div
              className={[
                "pointer-events-none absolute inset-x-2.5 bottom-2.5 z-10 overflow-hidden rounded-xl border border-border/75 bg-background/80 px-3 py-2.5 backdrop-blur-md",
                "transition-[opacity,transform] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                isActive ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0",
              ].join(" ")}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-[13px] font-semibold tracking-[-0.015em] text-foreground">
                  {item.title}
                </span>
                {item.tag && (
                  <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.06em] text-muted-foreground">
                    {item.tag}
                  </span>
                )}
              </div>
              {item.subtitle && (
                <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                  {item.subtitle}
                </p>
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
}
