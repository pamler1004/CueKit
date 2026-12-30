"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CircleAlert, TriangleAlert } from "lucide-react";

export type ContextSegmentTone = "neutral" | "sky" | "amber" | "emerald" | "rose";
export type ContextMeterLevel = "ok" | "warn" | "critical";

export interface ContextMeterSegment {
  /** Stable key, also used by the controlled `value` state */
  key: string;
  label: string;
  tokens: number;
  /** Defaults to a neutral opacity tier derived from the segment position */
  tone?: ContextSegmentTone;
}

export interface ContextMeterProps {
  segments: ContextMeterSegment[];
  capacity: number;
  /** Usage ratio that turns the readout amber (default 0.8) */
  warnAt?: number;
  /** Usage ratio that turns the readout rose (default 0.92) */
  criticalAt?: number;
  /** Unit suffix rendered beside the totals, e.g. "tokens" */
  unit?: string;
  /** Optional heading rendered in the card header */
  title?: string;
  /** Controlled active segment key (hover / focus / arrow keys) */
  value?: string | null;
  defaultValue?: string | null;
  /** Fired on hover, focus, blur and arrow-key navigation */
  onValueChange?: (key: string | null) => void;
  className?: string;
}

const NEUTRAL_FILL = ["bg-foreground", "bg-foreground/72", "bg-foreground/48", "bg-foreground/30"];
const TONE_FILL: Record<Exclude<ContextSegmentTone, "neutral">, string> = {
  sky: "bg-sky-500",
  amber: "bg-amber-500",
  emerald: "bg-emerald-500",
  rose: "bg-rose-500",
};
const LEVEL_READOUT: Record<ContextMeterLevel, string> = {
  ok: "text-foreground",
  warn: "text-amber-700 dark:text-amber-400",
  critical: "text-rose-700 dark:text-rose-400",
};
const LEVEL_EXCESS: Record<ContextMeterLevel, string> = {
  ok: "bg-amber-500/40",
  warn: "bg-amber-500/40",
  critical: "bg-rose-500/40",
};

const TOOLTIP_WIDTH = 184;

/** 68400 -> "68.4k", 128000 -> "128k", 2500000 -> "2.5M" */
export function formatTokens(value: number): string {
  const abs = Math.abs(value);
  const compact = (divisor: number, suffix: string) => {
    const scaled = value / divisor;
    return `${Number.isInteger(scaled) ? scaled : scaled.toFixed(1)}${suffix}`;
  };
  if (abs >= 1_000_000) return compact(1_000_000, "M");
  if (abs >= 1_000) return compact(1_000, "k");
  return String(Math.round(value));
}

/** 68400 -> "68,400" */
function formatCount(value: number): string {
  return Math.round(value).toLocaleString("en-US");
}

export function ContextMeter({
  segments,
  capacity,
  warnAt = 0.8,
  criticalAt = 0.92,
  unit = "tokens",
  title,
  value,
  defaultValue = null,
  onValueChange,
  className = "",
}: ContextMeterProps) {
  const reduced = Boolean(useReducedMotion());
  const [internalActive, setInternalActive] = React.useState<string | null>(defaultValue);
  const activeKey = value !== undefined ? value : internalActive;
  const rootRef = React.useRef<HTMLDivElement>(null);
  const trackRef = React.useRef<HTMLDivElement>(null);
  const segmentRefs = React.useRef<Array<HTMLButtonElement | null>>([]);
  const [trackWidth, setTrackWidth] = React.useState(0);

  const setActive = React.useCallback(
    (key: string | null) => {
      if (value === undefined) setInternalActive(key);
      onValueChange?.(key);
    },
    [value, onValueChange],
  );

  React.useLayoutEffect(() => {
    const node = trackRef.current;
    if (!node) return;
    const measure = () => {
      const next = node.getBoundingClientRect().width;
      setTrackWidth((prev) => (prev === next ? prev : next));
    };
    measure();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", measure);
      return () => window.removeEventListener("resize", measure);
    }
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const spring = reduced
    ? ({ duration: 0 } as const)
    : ({ type: "spring", stiffness: 440, damping: 33 } as const);

  const safeCapacity = capacity > 0 ? capacity : 1;
  const shares = segments.map((segment) => {
    const tokens = Math.max(0, segment.tokens);
    const share = (tokens / safeCapacity) * 100;
    return tokens > 0 && share < 0.04 ? 0.04 : share;
  });
  const starts = shares.map((_, index) => Math.min(100, shares.slice(0, index).reduce((sum, item) => sum + item, 0)));
  const total = segments.reduce((sum, segment) => sum + Math.max(0, segment.tokens), 0);
  const ratio = total / safeCapacity;
  const usedPct = Math.min(100, ratio * 100);
  const level: ContextMeterLevel = ratio > criticalAt ? "critical" : ratio > warnAt ? "warn" : "ok";
  const excessPct =
    level === "ok" ? 0 : Math.max(0, usedPct - (level === "critical" ? criticalAt : warnAt) * 100);
  const lastUsedIndex = shares.reduce((last, share, index) => (share > 0 ? index : last), -1);

  const activeIndex = activeKey ? segments.findIndex((segment) => segment.key === activeKey) : -1;
  const active = activeIndex >= 0 ? segments[activeIndex] : null;
  const activePct = activeIndex >= 0 ? shares[activeIndex] : 0;
  // Segment centers in px: `starts` and `shares` are both percentages of the track.
  const centerPx = (((activeIndex >= 0 ? starts[activeIndex] : 0) + activePct / 2) / 100) * trackWidth;
  const tooltipLeft = Math.max(
    TOOLTIP_WIDTH / 2 + 4,
    Math.min(Math.max(TOOLTIP_WIDTH / 2 + 4, trackWidth - TOOLTIP_WIDTH / 2 - 4), centerPx),
  );
  const caretOffset = Math.max(
    -(TOOLTIP_WIDTH / 2 - 16),
    Math.min(TOOLTIP_WIDTH / 2 - 16, centerPx - tooltipLeft),
  );

  const handleBlur = (event: React.FocusEvent<HTMLButtonElement>) => {
    if (!rootRef.current?.contains(event.relatedTarget)) setActive(null);
  };

  const handleTrackKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const count = segments.length;
    if (!count) return;
    const current = activeIndex >= 0 ? activeIndex : -1;
    let next: number | null = null;
    if (event.key === "ArrowRight") next = (current + 1) % count;
    else if (event.key === "ArrowLeft") next = current <= 0 ? count - 1 : current - 1;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = count - 1;
    else if (event.key === "Escape") {
      setActive(null);
      return;
    } else return;

    event.preventDefault();
    const target = segments[next];
    if (!target) return;
    setActive(target.key);
    segmentRefs.current[next]?.focus();
  };

  return (
    <div
      ref={rootRef}
      data-level={level}
      className={[
        "relative w-full rounded-2xl border border-border bg-card font-sans text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)]",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div className="p-4">
        <div className="flex items-center gap-3">
          <span className="min-w-0 flex-1 truncate text-[13px] font-medium text-foreground">{title}</span>
          <span
            className={[
              "inline-flex shrink-0 items-center gap-1.5 font-mono text-[12px] font-medium leading-none tabular-nums transition-colors duration-200",
              LEVEL_READOUT[level],
            ].join(" ")}
          >
            {level === "warn" && <TriangleAlert className="size-3.5" aria-hidden="true" />}
            {level === "critical" && <CircleAlert className="size-3.5" aria-hidden="true" />}
            {(ratio * 100).toFixed(1)}%
          </span>
        </div>

        <div className="mt-2 flex items-baseline gap-1.5">
          <span className="font-mono text-[22px] font-semibold leading-none tracking-tight tabular-nums">
            {formatTokens(total)}
          </span>
          <span className="font-mono text-[13px] leading-none tabular-nums text-muted-foreground">
            / {formatTokens(safeCapacity)}
          </span>
          <span className="ml-auto text-[12px] text-muted-foreground">{unit}</span>
        </div>
      </div>

      <div className="px-4 pb-4">
        <div className="relative mt-1">
          <AnimatePresence>
            {active && (
              <motion.div
                key="context-tooltip"
                role="tooltip"
                initial={reduced ? { opacity: 0, left: tooltipLeft } : { opacity: 0, y: 4, left: tooltipLeft }}
                animate={{ opacity: 1, y: 0, left: tooltipLeft }}
                exit={{ opacity: 0, y: 0, transition: { duration: reduced ? 0 : 0.14, ease: [0.4, 0, 1, 1] } }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                style={{ x: "-50%", width: TOOLTIP_WIDTH }}
                className="pointer-events-none absolute bottom-full z-20 mb-3 rounded-xl border border-border bg-popover px-3 py-2 text-popover-foreground shadow-[0_8px_30px_rgba(0,0,0,0.12)]"
              >
                <span
                  aria-hidden="true"
                  style={{ marginLeft: caretOffset }}
                  className="absolute -bottom-[5px] left-1/2 size-2 -translate-x-1/2 rotate-45 border-b border-r border-border bg-popover"
                />
                <div className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className={[
                      "size-2 shrink-0 rounded-full",
                      active.tone && active.tone !== "neutral"
                        ? TONE_FILL[active.tone]
                        : NEUTRAL_FILL[Math.min(activeIndex, NEUTRAL_FILL.length - 1)],
                    ].join(" ")}
                  />
                  <span className="truncate text-[12.5px] font-medium">{active.label}</span>
                  <span className="ml-auto shrink-0 font-mono text-[12.5px] font-semibold tabular-nums">
                    {activePct.toFixed(1)}%
                  </span>
                </div>
                <div className="mt-1 flex items-baseline justify-between gap-2">
                  <span className="font-mono text-[12px] tabular-nums">
                    {formatCount(active.tokens)}
                  </span>
                  <span className="text-[11.5px] text-muted-foreground">{unit}</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div
            ref={trackRef}
            role="group"
            aria-label={title}
            onKeyDown={handleTrackKeyDown}
            onPointerLeave={(event) => { if (event.pointerType === "mouse") setActive(null); }}
            className="relative h-2.5 w-full rounded-full bg-muted"
          >
            {segments.map((segment, index) => {
              const start = starts[index];
              const share = shares[index];
              const isActive = activeKey === segment.key;
              const fill =
                segment.tone && segment.tone !== "neutral"
                  ? TONE_FILL[segment.tone]
                  : NEUTRAL_FILL[Math.min(index, NEUTRAL_FILL.length - 1)];
              return (
                <motion.button
                  key={segment.key}
                  type="button"
                  ref={(element) => {
                    segmentRefs.current[index] = element;
                  }}
                  aria-label={`${segment.label}: ${formatCount(segment.tokens)} ${unit}, ${share.toFixed(1)}%`}
                  onPointerEnter={(event) => { if (event.pointerType === "mouse") setActive(segment.key); }}
                  onClick={() => setActive(segment.key)}
                  onFocus={() => setActive(segment.key)}
                  onBlur={handleBlur}
                  initial={false}
                  animate={{
                    left: `${start}%`,
                    width: `${Math.min(share, 100 - start)}%`,
                    opacity: activeKey && !isActive ? 0.4 : 1,
                  }}
                  transition={spring}
                  className={[
                    "absolute inset-y-0 cursor-crosshair rounded-[3px] outline-none",
                    "before:absolute before:-inset-x-1.5 before:-inset-y-2 before:content-['']",
                    "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-card",
                    fill,
                    index === 0 ? "rounded-l-full" : "",
                    index === lastUsedIndex ? "rounded-r-full" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                />
              );
            })}

            <motion.span
              aria-hidden="true"
              initial={false}
              animate={{ width: `${excessPct}%`, opacity: level === "ok" ? 0 : 1 }}
              transition={spring}
              className={`pointer-events-none absolute inset-y-0 right-0 rounded-r-full ${LEVEL_EXCESS[level]}`}
            />

            {[warnAt, criticalAt].map((threshold) => (
              <span
                key={threshold}
                aria-hidden="true"
                style={{ left: `${threshold * 100}%` }}
                className="pointer-events-none absolute inset-y-[3px] w-px -translate-x-1/2 bg-card"
              />
            ))}
          </div>

          <div className="relative mt-1.5 h-4 font-mono text-[11px] leading-4 tabular-nums text-muted-foreground/80">
            {[warnAt, criticalAt].map((threshold) => (
              <span
                key={threshold}
                aria-hidden="true"
                style={{ left: `${threshold * 100}%` }}
                className="absolute -translate-x-1/2"
              >
                {Math.round(threshold * 100)}%
              </span>
            ))}
          </div>
        </div>

        <ul className="mt-2.5 flex flex-wrap gap-x-1 gap-y-0.5">
          {segments.map((segment, index) => {
            const isActive = activeKey === segment.key;
            const fill =
              segment.tone && segment.tone !== "neutral"
                ? TONE_FILL[segment.tone]
                : NEUTRAL_FILL[Math.min(index, NEUTRAL_FILL.length - 1)];
            return (
              <li key={segment.key}>
                <button
                  type="button"
                  aria-label={`${segment.label}: ${formatCount(segment.tokens)} ${unit}, ${shares[index].toFixed(1)}%`}
                  onPointerEnter={(event) => { if (event.pointerType === "mouse") setActive(segment.key); }}
                  onClick={() => setActive(segment.key)}
                  onFocus={() => setActive(segment.key)}
                  onBlur={handleBlur}
                  className={[
                    "inline-flex min-h-7 cursor-pointer items-center gap-1.5 rounded-md px-1.5 text-[12px] outline-none transition-colors duration-150 hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring",
                    isActive ? "bg-muted" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                >
                  <span aria-hidden="true" className={`size-2 rounded-full ${fill}`} />
                  <span
                    className={`transition-colors duration-150 ${isActive ? "text-foreground" : "text-muted-foreground"}`}
                  >
                    {segment.label}
                  </span>
                  <span className="font-mono tabular-nums text-foreground">{formatTokens(segment.tokens)}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
