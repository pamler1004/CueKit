"use client";

import * as React from "react";
import { animate, motion, useMotionValue } from "motion/react";

const reduceMotionQuery = "(prefers-reduced-motion: reduce)";

function observeReducedMotion(notify: () => void) {
  const preference = window.matchMedia(reduceMotionQuery);
  preference.addEventListener("change", notify);
  return () => preference.removeEventListener("change", notify);
}

function readReducedMotion() {
  return window.matchMedia(reduceMotionQuery).matches;
}

export interface PillNavItem {
  value: string;
  label: React.ReactNode;
  icon?: React.ReactNode;
}

export interface FloatingPillNavbarProps {
  items: PillNavItem[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Leading brand mark; the label folds away in condensed mode */
  brand?: { icon?: React.ReactNode; label?: React.ReactNode; href?: string; onClick?: () => void };
  /** Trailing quick action; folds down to its icon in condensed mode */
  action?: { icon?: React.ReactNode; label: React.ReactNode; onClick?: () => void; "aria-label"?: string };
  /** Controlled condensed mode. Leave undefined to drive it with `condenseOnScroll` */
  condensed?: boolean;
  /** Condense once the scroll container passes `condenseAt`, expand near the top */
  condenseOnScroll?: boolean;
  scrollRef?: React.RefObject<HTMLElement | null>;
  condenseAt?: number;
  ariaLabel?: string;
  className?: string;
}

type Box = { x: number; w: number };

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];
const PILL_SPRING = { type: "spring" as const, stiffness: 460, damping: 34, mass: 0.8 };

/** Folds to zero width through measured pixels, never through scale, so text keeps its shape. */
function Collapse({
  show,
  transition,
  className = "",
  children,
}: {
  show: boolean;
  transition: { width: { duration: number; ease: [number, number, number, number] }; opacity: { duration: number } };
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <motion.div
      initial={false}
      animate={{ width: show ? "auto" : 0, opacity: show ? 1 : 0 }}
      transition={transition}
      inert={!show}
      className={`shrink-0 overflow-hidden whitespace-nowrap ${className}`}
    >
      {children}
    </motion.div>
  );
}

export function FloatingPillNavbar({
  items,
  value,
  defaultValue,
  onValueChange,
  brand,
  action,
  condensed: condensedProp,
  condenseOnScroll = false,
  scrollRef,
  condenseAt = 56,
  ariaLabel = "主导航",
  className = "",
}: FloatingPillNavbarProps) {
  const first = items[0]?.value ?? "";
  const [uncontrolled, setUncontrolled] = React.useState(defaultValue ?? first);
  const isControlled = value !== undefined;
  const current = isControlled ? (items.some((item) => item.value === value) ? value : first) : uncontrolled;
  const reduced = React.useSyncExternalStore(observeReducedMotion, readReducedMotion, () => true);

  const [autoCondensed, setAutoCondensed] = React.useState(false);
  const condensed = condensedProp ?? (condenseOnScroll && autoCondensed);

  const listRef = React.useRef<HTMLDivElement | null>(null);
  const itemRefs = React.useRef(new Map<string, HTMLButtonElement>());
  const pillX = useMotionValue(0);
  const pillWidth = useMotionValue(0);
  const hoverX = useMotionValue(0);
  const hoverWidth = useMotionValue(0);
  const hoverOpacity = useMotionValue(0);
  const hoveredRef = React.useRef<string | null>(null);
  const animatedOnce = React.useRef(false);
  const lastCondensed = React.useRef(condensed);

  const collapseTransition = reduced
    ? { width: { duration: 0, ease: EASE_OUT }, opacity: { duration: 0 } }
    : { width: { duration: 0.26, ease: EASE_OUT }, opacity: { duration: 0.18 } };

  const boxOf = React.useCallback((value: string): Box | null => {
    const list = listRef.current;
    const node = itemRefs.current.get(value);
    if (!list || !node) return null;
    const listRect = list.getBoundingClientRect();
    const rect = node.getBoundingClientRect();
    return { x: rect.left - listRect.left + list.scrollLeft, w: rect.width };
  }, []);

  // Active pill: a fast-damped spring for selection changes, and the same tween the
  // collapsing neighbours use when the bar morphs, so it stays glued to its item.
  React.useLayoutEffect(() => {
    const box = boxOf(current);
    if (!box) return;
    const morphed = lastCondensed.current !== condensed;
    lastCondensed.current = condensed;
    const instant = !animatedOnce.current || reduced;
    const transition = morphed
      ? { duration: collapseTransition.width.duration, ease: EASE_OUT }
      : PILL_SPRING;
    if (instant) {
      pillX.jump(box.x);
      pillWidth.jump(box.w);
    } else {
      animate(pillX, box.x, transition);
      animate(pillWidth, box.w, transition);
    }
    animatedOnce.current = true;

    // Hover highlight snaps to whatever sits under the pointer.
    if (hoveredRef.current) {
      const hover = boxOf(hoveredRef.current);
      const hidden = hoveredRef.current !== current && condensed;
      if (!hover || hidden) {
        hoveredRef.current = null;
        hoverOpacity.set(0);
      } else {
        hoverX.set(hover.x);
        hoverWidth.set(hover.w);
      }
    }
  }, [current, condensed, items, reduced, boxOf, pillX, pillWidth, hoverX, hoverWidth, hoverOpacity, collapseTransition.width.duration]);

  // ResizeObserver keeps the pill honest through font swaps and container resizes.
  React.useLayoutEffect(() => {
    const list = listRef.current;
    if (!list || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      const box = boxOf(current);
      if (!box) return;
      pillX.jump(box.x);
      pillWidth.jump(box.w);
      const hover = hoveredRef.current ? boxOf(hoveredRef.current) : null;
      if (hover) {
        hoverX.jump(hover.x);
        hoverWidth.jump(hover.w);
      }
    });
    observer.observe(list);
    return () => observer.disconnect();
  }, [current, boxOf, pillX, pillWidth, hoverX, hoverWidth]);

  // Scroll-linked condensing with a little hysteresis so it never flickers at the threshold.
  React.useEffect(() => {
    if (condensedProp !== undefined || !condenseOnScroll) return;
    const target = scrollRef?.current ?? (typeof window !== "undefined" ? window : null);
    if (!target) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const top = target === window ? window.scrollY : (target as HTMLElement).scrollTop;
      setAutoCondensed((previous) => (previous ? top > condenseAt * 0.4 : top > condenseAt));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    target.addEventListener("scroll", schedule, { passive: true });
    update();
    return () => {
      target.removeEventListener("scroll", schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [condensedProp, condenseOnScroll, scrollRef, condenseAt]);

  const select = (item: PillNavItem) => {
    if (item.value === current) return;
    if (!isControlled) setUncontrolled(item.value);
    onValueChange?.(item.value);
  };

  React.useLayoutEffect(() => {
    const list = listRef.current;
    const box = boxOf(current);
    if (!list || !box || condensed) return;
    if (box.x < list.scrollLeft) list.scrollLeft = box.x;
    else if (box.x + box.w > list.scrollLeft + list.clientWidth) {
      list.scrollLeft = box.x + box.w - list.clientWidth;
    }
  }, [boxOf, condensed, current]);

  const handleKeyDown = (event: React.KeyboardEvent, index: number) => {
    let nextIndex: number | null = null;
    if (event.key === "ArrowRight") nextIndex = (index + 1) % items.length;
    else if (event.key === "ArrowLeft") nextIndex = (index - 1 + items.length) % items.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = items.length - 1;
    if (nextIndex === null) return;
    event.preventDefault();
    const target = items[nextIndex];
    select(target);
    itemRefs.current.get(target.value)?.focus();
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse") return;
    for (const item of items) {
      const node = itemRefs.current.get(item.value);
      if (!node || node.offsetWidth === 0) continue;
      const rect = node.getBoundingClientRect();
      if (event.clientX >= rect.left && event.clientX <= rect.right && event.clientY >= rect.top && event.clientY <= rect.bottom) {
        if (hoveredRef.current !== item.value) {
          hoveredRef.current = item.value;
          hoverOpacity.set(1);
        }
        const box = boxOf(item.value);
        if (box) {
          hoverX.set(box.x);
          hoverWidth.set(box.w);
        }
        return;
      }
    }
    hoveredRef.current = null;
    hoverOpacity.set(0);
  };

  const focusRing =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

  const brandClass = `mx-0.5 flex h-9 shrink-0 cursor-pointer items-center rounded-full bg-foreground/[0.07] pr-1.5 text-[13px] font-medium text-foreground transition-colors hover:bg-foreground/[0.11] ${focusRing}`;
  const brandInner = (
    <>
      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-foreground text-background [&>svg]:size-3.5">
        {brand?.icon ?? <span className="size-2 rounded-full bg-background" />}
      </span>
      {brand?.label !== undefined && brand.label !== null && (
        <Collapse show={!condensed} transition={collapseTransition} className={brand.icon && typeof brand.label === "string" ? "max-[420px]:hidden @max-[390px]:hidden" : ""}>
          <span className="pl-2 pr-1.5">{brand.label}</span>
        </Collapse>
      )}
    </>
  );

  return (
    <motion.nav
      aria-label={ariaLabel}
      initial={reduced ? false : { opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.36, ease: EASE_OUT }}
      className={[
        "inline-flex max-w-full items-center overflow-hidden rounded-full border border-border/80 bg-card p-1 shadow-[0_1px_2px_rgba(0,0,0,0.05),0_8px_24px_rgba(0,0,0,0.06)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.4),0_8px_24px_rgba(0,0,0,0.35)]",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {brand &&
        (brand.href ? (
          <a href={brand.href} onClick={brand.onClick} aria-label={typeof brand.label === "string" ? brand.label : undefined} className={brandClass}>
            {brandInner}
          </a>
        ) : (
          <button type="button" onClick={brand.onClick} aria-label={typeof brand.label === "string" ? brand.label : undefined} className={brandClass}>
            {brandInner}
          </button>
        ))}

      <div
        ref={listRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={() => {
          hoveredRef.current = null;
          hoverOpacity.set(0);
        }}
        className="relative flex min-w-0 items-center overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <motion.span
          aria-hidden="true"
          style={{ left: 0, x: hoverX, width: hoverWidth, opacity: hoverOpacity }}
          className="pointer-events-none absolute inset-y-0 rounded-full bg-muted/70"
        />
        <motion.span
          aria-hidden="true"
          style={{ left: 0, x: pillX, width: pillWidth }}
          className="pointer-events-none absolute inset-y-0 rounded-full bg-foreground shadow-[0_1px_2px_rgba(0,0,0,0.2)]"
        />
        {items.map((item, index) => {
          const active = item.value === current;
          return (
            <Collapse
              key={item.value}
              show={active || !condensed}
              transition={collapseTransition}
              className="relative shrink-0 rounded-full"
            >
              <button
                ref={(node) => {
                  if (node) itemRefs.current.set(item.value, node);
                  else itemRefs.current.delete(item.value);
                }}
                type="button"
                aria-current={active ? "page" : undefined}
                tabIndex={condensed && !active ? -1 : 0}
                onClick={() => select(item)}
                onKeyDown={(event) => handleKeyDown(event, index)}
                className={[
                  "inline-flex h-9 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full px-2.5 text-[13px] transition-colors duration-200 sm:px-3.5",
                  focusRing,
                  active ? "text-background" : "text-muted-foreground hover:text-foreground",
                ].join(" ")}
              >
                {item.icon && <span className="inline-flex shrink-0 [&>svg]:size-4">{item.icon}</span>}
                <span>{item.label}</span>
              </button>
            </Collapse>
          );
        })}
      </div>

      {action && (
        <button
          type="button"
          onClick={action.onClick}
          aria-label={action["aria-label"] ?? (typeof action.label === "string" ? action.label : undefined)}
          className={`mx-0.5 inline-flex h-9 shrink-0 cursor-pointer items-center rounded-full border border-border bg-background text-[13px] font-medium text-foreground transition-colors hover:bg-muted active:scale-[0.96] ${action.icon ? "px-2" : "px-3.5"} ${focusRing}`}
        >
          {action.icon && <span className="flex size-5 shrink-0 items-center justify-center [&>svg]:size-4">{action.icon}</span>}
          <Collapse show={!condensed || !action.icon} transition={collapseTransition} className={action.icon && (action["aria-label"] || typeof action.label === "string") ? "max-[420px]:hidden @max-[390px]:hidden" : ""}>
            <span className={action.icon ? "pl-1.5 pr-1.5" : ""}>{action.label}</span>
          </Collapse>
        </button>
      )}
    </motion.nav>
  );
}

export default FloatingPillNavbar;
