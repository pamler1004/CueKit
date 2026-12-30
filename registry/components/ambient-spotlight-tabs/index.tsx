"use client";

import * as React from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
  type AnimationPlaybackControls,
} from "motion/react";

const reduceMotionQuery = "(prefers-reduced-motion: reduce)";

function observeReducedMotion(notify: () => void) {
  const preference = window.matchMedia(reduceMotionQuery);
  preference.addEventListener("change", notify);
  return () => preference.removeEventListener("change", notify);
}

function readReducedMotion() {
  return window.matchMedia(reduceMotionQuery).matches;
}

export interface AmbientSpotlightTab {
  value: string;
  label: React.ReactNode;
  icon?: React.ReactNode;
  badge?: string | number;
  disabled?: boolean;
  /** Optional panel content rendered below the navigation bar */
  content?: React.ReactNode;
}

export interface AmbientSpotlightTabsProps {
  tabs: AmbientSpotlightTab[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string, tab: AmbientSpotlightTab) => void;
  ariaLabel?: string;
  className?: string;
  panelClassName?: string;
}

const INDICATOR_SPRING = { type: "spring" as const, stiffness: 440, damping: 33, mass: 0.78 };
const SPOTLIGHT_SPRING = { stiffness: 420, damping: 34, mass: 0.55 };
const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];
const EASE_IN: [number, number, number, number] = [0.4, 0, 1, 1];

export function AmbientSpotlightTabs({
  tabs,
  value,
  defaultValue,
  onValueChange,
  ariaLabel = "Navigation tabs",
  className = "",
  panelClassName = "",
}: AmbientSpotlightTabsProps) {
  const firstEnabled = tabs.find((tab) => !tab.disabled)?.value ?? tabs[0]?.value ?? "";
  const [uncontrolled, setUncontrolled] = React.useState(defaultValue ?? firstEnabled);
  const isControlled = value !== undefined;
  const current = isControlled ? value : uncontrolled;

  const activeIndex = Math.max(
    0,
    tabs.findIndex((tab) => tab.value === current && !tab.disabled)
  );
  const activeTab = tabs[activeIndex];
  const hasPanels = tabs.some((tab) => tab.content !== undefined);

  const baseId = React.useId();
  const reduced = React.useSyncExternalStore(observeReducedMotion, readReducedMotion, () => true);
  const listRef = React.useRef<HTMLDivElement | null>(null);
  const tabRefs = React.useRef(new Map<string, HTMLButtonElement>());
  const animatedOnceRef = React.useRef(false);

  // Active hairline & ambient spotlight MotionValues
  const indicatorX = useMotionValue(0);
  const indicatorWidth = useMotionValue(0);
  const activeCenterX = useTransform(
    [indicatorX, indicatorWidth],
    ([x, w]) => (x as number) + (w as number) / 2
  );

  // Pointer-tracking hover spotlight (zero React re-renders on hover/move)
  const pointerX = useMotionValue(0);
  const smoothPointerX = useSpring(pointerX, SPOTLIGHT_SPRING);
  const hoverOpacity = useMotionValue(0);

  const xAnimRef = React.useRef<AnimationPlaybackControls | null>(null);
  const wAnimRef = React.useRef<AnimationPlaybackControls | null>(null);
  const hoverAnimRef = React.useRef<AnimationPlaybackControls | null>(null);

  const activeConeBg = useMotionTemplate`radial-gradient(112px 46px at ${activeCenterX}px 0px, color-mix(in oklch, var(--foreground) 11%, transparent) 0%, color-mix(in oklch, var(--foreground) 3.5%, transparent) 48%, transparent 78%)`;
  const activeTopEdgeBg = useMotionTemplate`radial-gradient(64px 2px at ${activeCenterX}px 0px, color-mix(in oklch, var(--foreground) 44%, transparent) 0%, transparent 80%)`;

  const hoverConeBg = useMotionTemplate`radial-gradient(94px 40px at ${smoothPointerX}px 0px, color-mix(in oklch, var(--foreground) 8.5%, transparent) 0%, color-mix(in oklch, var(--foreground) 2.5%, transparent) 48%, transparent 78%)`;
  const hoverTopEdgeBg = useMotionTemplate`radial-gradient(54px 2px at ${smoothPointerX}px 0px, color-mix(in oklch, var(--foreground) 30%, transparent) 0%, transparent 80%)`;

  const measureActive = React.useCallback(() => {
    const node = tabRefs.current.get(current);
    if (!node) return null;
    return { x: node.offsetLeft, w: node.offsetWidth };
  }, [current]);

  React.useLayoutEffect(() => {
    const rect = measureActive();
    if (!rect) return;

    xAnimRef.current?.stop();
    wAnimRef.current?.stop();

    if (!animatedOnceRef.current || reduced) {
      indicatorX.jump(rect.x);
      indicatorWidth.jump(rect.w);
    } else {
      xAnimRef.current = animate(indicatorX, rect.x, INDICATOR_SPRING);
      wAnimRef.current = animate(indicatorWidth, rect.w, INDICATOR_SPRING);
    }
    animatedOnceRef.current = true;

    const list = listRef.current;
    if (!list || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      const next = measureActive();
      if (!next) return;
      indicatorX.jump(next.x);
      indicatorWidth.jump(next.w);
    });
    observer.observe(list);
    return () => observer.disconnect();
  }, [indicatorWidth, indicatorX, measureActive, reduced, tabs]);

  React.useEffect(() => {
    return () => {
      xAnimRef.current?.stop();
      wAnimRef.current?.stop();
      hoverAnimRef.current?.stop();
    };
  }, []);

  const select = (tab: AmbientSpotlightTab) => {
    if (tab.disabled || tab.value === current) return;
    if (!isControlled) setUncontrolled(tab.value);
    onValueChange?.(tab.value, tab);
  };

  const handlePointerEnter = (event: React.PointerEvent<HTMLDivElement>) => {
    if (reduced || event.pointerType !== "mouse") return;
    const list = listRef.current;
    if (!list) return;
    const rect = list.getBoundingClientRect();
    const localX = event.clientX - rect.left + list.scrollLeft;
    pointerX.jump(localX);
    smoothPointerX.jump(localX);
    hoverAnimRef.current?.stop();
    hoverAnimRef.current = animate(hoverOpacity, 1, { duration: 0.22, ease: EASE_OUT });
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (reduced || event.pointerType !== "mouse") return;
    const list = listRef.current;
    if (!list) return;
    const rect = list.getBoundingClientRect();
    pointerX.set(event.clientX - rect.left + list.scrollLeft);
  };

  const handlePointerLeave = () => {
    if (reduced) return;
    hoverAnimRef.current?.stop();
    hoverAnimRef.current = animate(hoverOpacity, 0, { duration: 0.14, ease: EASE_IN });
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    const enabled = tabs
      .map((tab, idx) => (tab.disabled ? -1 : idx))
      .filter((idx) => idx >= 0);
    if (!enabled.length) return;
    const pos = enabled.indexOf(index);
    let nextIdx: number | null = null;

    if (event.key === "ArrowRight") {
      nextIdx = enabled[(pos + 1) % enabled.length];
    } else if (event.key === "ArrowLeft") {
      nextIdx = enabled[(pos - 1 + enabled.length) % enabled.length];
    } else if (event.key === "Home") {
      nextIdx = enabled[0];
    } else if (event.key === "End") {
      nextIdx = enabled[enabled.length - 1];
    }

    if (nextIdx === null) return;
    event.preventDefault();
    const target = tabs[nextIdx];
    select(target);
    tabRefs.current.get(target.value)?.focus();
  };

  const tabStop = tabs[activeIndex]?.disabled ? firstEnabled : current;

  return (
    <div className={["@container flex min-w-0 flex-col", className].filter(Boolean).join(" ")}>
      {/* Sculpted horizontal navigation bar with overhead radial spotlight */}
      <div
        ref={listRef}
        role="tablist"
        aria-label={ariaLabel}
        onPointerEnter={handlePointerEnter}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="relative flex max-w-full items-center gap-0.5 overflow-x-auto rounded-xl bg-muted/50 px-1.5 ring-1 ring-inset ring-foreground/[0.07] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {/* Active tab overhead ambient spotlight cone */}
        <motion.span
          aria-hidden="true"
          style={{ backgroundImage: activeConeBg }}
          className="pointer-events-none absolute inset-0 rounded-xl"
        />
        <motion.span
          aria-hidden="true"
          style={{ backgroundImage: activeTopEdgeBg }}
          className="pointer-events-none absolute inset-x-0 top-0 h-px"
        />

        {/* Pointer-tracking hover spotlight cone (zero React re-renders) */}
        {!reduced && (
          <>
            <motion.span
              aria-hidden="true"
              style={{ backgroundImage: hoverConeBg, opacity: hoverOpacity }}
              className="pointer-events-none absolute inset-0 rounded-xl"
            />
            <motion.span
              aria-hidden="true"
              style={{ backgroundImage: hoverTopEdgeBg, opacity: hoverOpacity }}
              className="pointer-events-none absolute inset-x-0 top-0 h-px"
            />
          </>
        )}

        {/* Whisper-soft base hairline track */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-foreground/[0.06]"
        />

        {/* Crisp fast-damped spring bottom hairline indicator */}
        <motion.span
          aria-hidden="true"
          style={{ left: 0, x: indicatorX, width: indicatorWidth }}
          className="pointer-events-none absolute bottom-0 z-10 h-[1.5px] rounded-full bg-foreground"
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
              className={[
                tabs.length <= 4 ? "@max-[370px]:min-w-0 @max-[370px]:flex-1 @max-[370px]:justify-center @max-[370px]:gap-0 @max-[370px]:px-1.5" : "",
                "relative z-10 inline-flex h-10 shrink-0 cursor-pointer select-none items-center gap-1.5 whitespace-nowrap px-3.5 text-[13px] transition-colors duration-150",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring active:scale-[0.97]",
                active
                  ? "font-medium text-foreground"
                  : "text-muted-foreground hover:text-foreground/90",
                tab.disabled ? "cursor-not-allowed opacity-40 hover:text-muted-foreground" : "",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              {tab.icon && (
                <span className={tabs.length <= 4 ? "inline-flex shrink-0 items-center [&>svg]:size-3.5 @max-[370px]:hidden" : "inline-flex shrink-0 items-center [&>svg]:size-3.5"}>
                  {tab.icon}
                </span>
              )}
              <span className="min-w-0 truncate" title={typeof tab.label === "string" ? tab.label : undefined}>{tab.label}</span>
              {tab.badge !== undefined && (
                <span
                  className={[
                    tabs.length <= 4 ? "@max-[370px]:hidden" : "",
                    "rounded-full px-1.5 py-0.5 font-mono text-[10.5px] leading-none tabular-nums transition-colors duration-150",
                    active
                      ? "bg-foreground/[0.09] text-foreground"
                      : "bg-foreground/[0.045] text-muted-foreground",
                  ].join(" ")}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Optional crossfading tab panel */}
      {hasPanels && (
        <div
          role="tabpanel"
          id={`${baseId}-panel`}
          aria-labelledby={activeTab ? `${baseId}-tab-${activeTab.value}` : undefined}
          tabIndex={0}
          className={[
            "mt-3 grid overflow-hidden rounded-xl bg-card p-4 text-[13px] text-foreground ring-1 ring-inset ring-foreground/[0.07] shadow-[0_1px_2px_rgba(0,0,0,0.03)]",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
            panelClassName,
          ]
            .filter(Boolean)
            .join(" ")}
        >
          <AnimatePresence mode="wait" initial={false}>
            {activeTab && (
              <motion.div
                key={activeTab.value}
                initial={reduced ? false : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={
                  reduced
                    ? undefined
                    : { opacity: 0, y: -3, transition: { duration: 0.13, ease: EASE_IN } }
                }
                transition={{ duration: 0.22, ease: EASE_OUT }}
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

export default AmbientSpotlightTabs;
