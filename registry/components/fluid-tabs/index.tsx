"use client";

import * as React from "react";
import { AnimatePresence, animate, motion, useMotionValue } from "motion/react";

const reduceMotionQuery = "(prefers-reduced-motion: reduce)";

function observeReducedMotion(notify: () => void) {
  const preference = window.matchMedia(reduceMotionQuery);
  preference.addEventListener("change", notify);
  return () => preference.removeEventListener("change", notify);
}

function readReducedMotion() {
  return window.matchMedia(reduceMotionQuery).matches;
}

export interface FluidTab {
  value: string;
  label: React.ReactNode;
  icon?: React.ReactNode;
  badge?: string | number;
  disabled?: boolean;
  /** Panel content rendered inside the tabpanel while this tab is active */
  content?: React.ReactNode;
}

export interface FluidTabsProps {
  tabs: FluidTab[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string, tab: FluidTab) => void;
  /** Stretch the indicator from the active tab toward the hovered tab (default true) */
  stretchOnHover?: boolean;
  ariaLabel?: string;
  className?: string;
  panelClassName?: string;
}

type Span = { x: number; w: number };

const INDICATOR_SPRING = { type: "spring" as const, stiffness: 460, damping: 34, mass: 0.8 };
const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];
const EASE_IN: [number, number, number, number] = [0.4, 0, 1, 1];

const panelVariants = {
  enter: (_direction: number) => ({
    opacity: 1,
    x: 0,
    transition: { duration: 0.28, ease: EASE_OUT },
  }),
  exit: (_direction: number) => ({
    opacity: 0,
    x: -12 * _direction,
    transition: { duration: 0.16, ease: EASE_IN },
  }),
  hidden: (_direction: number) => ({
    opacity: 0,
    x: 12 * _direction,
  }),
};

export function FluidTabs({
  tabs,
  value,
  defaultValue,
  onValueChange,
  stretchOnHover = true,
  ariaLabel = "标签页",
  className = "",
  panelClassName = "",
}: FluidTabsProps) {
  const firstEnabled = tabs.find((tab) => !tab.disabled)?.value ?? tabs[0]?.value ?? "";
  const [uncontrolled, setUncontrolled] = React.useState(defaultValue ?? firstEnabled);
  const isControlled = value !== undefined;
  const current = isControlled ? value : uncontrolled;

  const activeIndex = Math.max(
    0,
    tabs.findIndex((tab) => tab.value === current && !tab.disabled),
  );
  const activeTab = tabs[activeIndex];
  const hasPanels = tabs.some((tab) => tab.content !== undefined);

  const baseId = React.useId();
  const reduced = React.useSyncExternalStore(observeReducedMotion, readReducedMotion, () => true);
  const listRef = React.useRef<HTMLDivElement | null>(null);
  const tabRefs = React.useRef(new Map<string, HTMLButtonElement>());
  const indicatorX = useMotionValue(0);
  const indicatorWidth = useMotionValue(0);
  const animatedOnce = React.useRef(false);
  const [hovered, setHovered] = React.useState<string | null>(null);

  // Direction is derived from the index delta and read by the panel variants.
  const directionRef = React.useRef(1);
  const previousIndexRef = React.useRef(activeIndex);
  const hasNavigatedRef = React.useRef(false);
  if (previousIndexRef.current !== activeIndex) {
    directionRef.current = activeIndex > previousIndexRef.current ? 1 : -1;
    previousIndexRef.current = activeIndex;
    hasNavigatedRef.current = true;
  }

  const measure = React.useCallback((): Span | null => {
    const values = [current];
    if (hovered && hovered !== current) values.push(hovered);
    const nodes = values
      .map((item) => tabRefs.current.get(item))
      .filter((node): node is HTMLButtonElement => Boolean(node));
    if (!nodes.length) return null;
    const left = Math.min(...nodes.map((node) => node.offsetLeft));
    const right = Math.max(...nodes.map((node) => node.offsetLeft + node.offsetWidth));
    return { x: left, w: right - left };
  }, [current, hovered]);

  // The indicator is positioned with measured pixel values (offsetLeft / offsetWidth),
  // so every instance stays isolated without shared layout ids or text distortion.
  React.useLayoutEffect(() => {
    const span = measure();
    if (!span) return;
    const transition = animatedOnce.current && !reduced ? INDICATOR_SPRING : { duration: 0 };
    animate(indicatorX, span.x, transition);
    animate(indicatorWidth, span.w, transition);
    animatedOnce.current = true;

    const list = listRef.current;
    if (!list || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      const next = measure();
      if (!next) return;
      indicatorX.jump(next.x);
      indicatorWidth.jump(next.w);
    });
    observer.observe(list);
    return () => observer.disconnect();
  }, [measure, tabs, reduced, indicatorX, indicatorWidth]);

  React.useEffect(() => {
    if (!stretchOnHover) setHovered(null);
  }, [stretchOnHover]);

  const select = (tab: FluidTab) => {
    if (tab.disabled || tab.value === current) return;
    if (!isControlled) setUncontrolled(tab.value);
    onValueChange?.(tab.value, tab);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    const enabled = tabs
      .map((tab, idx) => (tab.disabled ? -1 : idx))
      .filter((idx) => idx >= 0);
    if (!enabled.length) return;
    const position = enabled.indexOf(index);
    let nextIndex: number | null = null;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      nextIndex = enabled[(position + 1) % enabled.length];
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      nextIndex = enabled[(position - 1 + enabled.length) % enabled.length];
    } else if (event.key === "Home") {
      nextIndex = enabled[0];
    } else if (event.key === "End") {
      nextIndex = enabled[enabled.length - 1];
    }
    if (nextIndex === null) return;
    event.preventDefault();
    const target = tabs[nextIndex];
    select(target);
    tabRefs.current.get(target.value)?.focus();
  };

  const tabStop = tabs[activeIndex]?.disabled ? firstEnabled : current;

  return (
    <div className={["@container flex min-w-0 flex-col", className].filter(Boolean).join(" ")}>
      <div
        ref={listRef}
        role="tablist"
        aria-label={ariaLabel}
        onPointerLeave={() => setHovered(null)}
        className="relative flex max-w-full items-center gap-0.5 overflow-x-auto rounded-full border border-border/80 bg-muted/70 p-1 shadow-[inset_0_1px_2px_rgba(0,0,0,0.04)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <motion.span
          aria-hidden="true"
          style={{ left: 0, x: indicatorX, width: indicatorWidth }}
          className="pointer-events-none absolute inset-y-1 rounded-full border border-border/80 bg-card shadow-[0_1px_2px_rgba(0,0,0,0.06),0_1px_1px_rgba(0,0,0,0.03)] dark:bg-foreground/[0.09] dark:shadow-[0_1px_2px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.06)]"
        />
        {tabs.map((tab, index) => {
          const active = tab.value === current;
          return (
            <button
              key={tab.value}
              ref={(node) => {
                if (node) tabRefs.current.set(tab.value, node);
                else tabRefs.current.delete(tab.value);
              }}
              type="button"
              role="tab"
              id={`${baseId}-tab-${tab.value}`}
              aria-selected={active}
              aria-controls={hasPanels ? `${baseId}-panel` : undefined}
              tabIndex={tab.value === tabStop ? 0 : -1}
              disabled={tab.disabled}
              onClick={() => select(tab)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              onPointerEnter={(event) => {
                if (event.pointerType !== "mouse" || tab.disabled) return;
                setHovered(stretchOnHover ? tab.value : null);
              }}
              className={[
                tabs.length <= 4 ? "@max-[370px]:min-w-0 @max-[370px]:flex-1 @max-[370px]:justify-center @max-[370px]:gap-0 @max-[370px]:px-1.5" : "",
                "relative inline-flex h-8 shrink-0 cursor-pointer select-none items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-[13px] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                active
                  ? "font-medium text-foreground"
                  : "text-muted-foreground hover:text-foreground",
                tab.disabled ? "cursor-not-allowed opacity-40 hover:text-muted-foreground" : "",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              {tab.icon && <span className={tabs.length <= 4 ? "inline-flex shrink-0 items-center [&>svg]:size-3.5 @max-[370px]:hidden" : "inline-flex shrink-0 items-center [&>svg]:size-3.5"}>{tab.icon}</span>}
              <span className="min-w-0 truncate" title={typeof tab.label === "string" ? tab.label : undefined}>{tab.label}</span>
              {tab.badge !== undefined && (
                <span
                  className={[
                    tabs.length <= 4 ? "@max-[370px]:hidden" : "",
                    "rounded-full px-1.5 py-0.5 font-mono text-[10.5px] leading-none tabular-nums",
                    active
                      ? "bg-muted text-foreground dark:bg-foreground/[0.1]"
                      : "bg-background/70 text-muted-foreground dark:bg-foreground/[0.06]",
                  ].join(" ")}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {hasPanels && (
        <div
          role="tabpanel"
          id={`${baseId}-panel`}
          aria-labelledby={activeTab ? `${baseId}-tab-${activeTab.value}` : undefined}
          tabIndex={0}
          className={[
            "mt-3 grid overflow-hidden rounded-xl border border-border/80 bg-card p-4 text-[13px] text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
            panelClassName,
          ]
            .filter(Boolean)
            .join(" ")}
        >
          <AnimatePresence custom={directionRef.current} initial={false}>
            {activeTab && (
              <motion.div
                key={activeTab.value}
                custom={directionRef.current}
                variants={panelVariants}
                initial={hasNavigatedRef.current && !reduced ? "hidden" : false}
                animate="enter"
                exit="exit"
                className="[grid-area:1/1]"
              >
                {activeTab.content}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}

export default FluidTabs;
