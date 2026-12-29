"use client";

import * as React from "react";
import { Check, X } from "lucide-react";
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion } from "motion/react";

export type ScrollEdgeDockState = "idle" | "selection" | "saving" | "saved";

export interface DockAction {
  id: string;
  label: React.ReactNode;
  icon?: React.ReactNode;
  /** "danger" renders in the semantic destructive color */
  variant?: "default" | "danger";
  onClick: () => void;
}

export interface ScrollEdgeDockLabels {
  /** Name of the landmark */
  dock: string;
  /** Default idle copy when `idle.label` is omitted */
  idle: string;
  /** Default selection copy, e.g. "3 selected" */
  selected: (count: number) => string;
  /** Default saving copy */
  saving: string;
  /** Default saved copy */
  saved: string;
  /** Polite announcement while saving */
  savingLive: (percent: number) => string;
  dismiss: string;
  cancel: string;
}

export interface ScrollEdgeDockProps {
  /** Controlled state */
  state?: ScrollEdgeDockState;
  /** Initial state when uncontrolled */
  defaultState?: ScrollEdgeDockState;
  /** Fired whenever the dock requests a state change itself (dismiss, saved → idle) */
  onStateChange?: (state: ScrollEdgeDockState) => void;
  idle?: { icon?: React.ReactNode; label?: React.ReactNode; onClick?: () => void };
  selection?: { count: number; label?: React.ReactNode; actions?: DockAction[] };
  saving?: { progress?: number; label?: React.ReactNode; onCancel?: () => void };
  saved?: { label?: React.ReactNode; autoDismissMs?: number };
  labels?: Partial<ScrollEdgeDockLabels>;
  className?: string;
  /** Position the capsule from the host, e.g. fixed bottom-center */
  style?: React.CSSProperties;
}

const DEFAULT_LABELS: ScrollEdgeDockLabels = {
  dock: "操作坞",
  idle: "就绪",
  selected: (count) => `${count} 项已选中`,
  saving: "处理中",
  saved: "已保存",
  savingLive: (percent) => `处理中 ${percent}%`,
  dismiss: "取消选择",
  cancel: "取消",
};

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];
const EASE_IN: [number, number, number, number] = [0.4, 0, 1, 1];
const WIDTH_SPRING = { type: "spring" as const, stiffness: 440, damping: 34, mass: 0.85 };
/** Breathing room inside the capsule on each side (px) */
const PAD = 5;
const MIN_WIDTH = 44;
const SAVED_MS = 1800;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

type LayerRegistry = React.MutableRefObject<Map<ScrollEdgeDockState, HTMLDivElement>>;
type LayerTiming = { duration: number; ease: [number, number, number, number] };

/**
 * Every state renders centred on the capsule's midline, so entering and leaving
 * layers cross-fade in place while only the measured pixel width of the capsule animates.
 */
function DockLayer({
  stateKey,
  registry,
  enter,
  exit,
  className,
  children,
}: {
  stateKey: ScrollEdgeDockState;
  registry: LayerRegistry;
  enter: LayerTiming;
  exit: LayerTiming;
  className: string;
  children: React.ReactNode;
}) {
  const nodeRef = React.useRef<HTMLDivElement | null>(null);
  // Stable across renders, so React only detaches on a real unmount (or a same-key swap).
  const setRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      const previous = nodeRef.current;
      nodeRef.current = node;
      if (node) registry.current.set(stateKey, node);
      else if (previous && registry.current.get(stateKey) === previous) registry.current.delete(stateKey);
    },
    [registry, stateKey],
  );

  return (
    <motion.div
      ref={setRef}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0, transition: enter }}
      exit={{ opacity: 0, y: -5, transition: exit }}
      className={`absolute inset-y-0 left-1/2 flex w-max -translate-x-1/2 items-center ${className}`}
    >
      {children}
    </motion.div>
  );
}

export function ScrollEdgeDock({
  state,
  defaultState = "idle",
  onStateChange,
  idle,
  selection,
  saving,
  saved,
  className = "",
  style,
  labels,
}: ScrollEdgeDockProps) {
  const text = { ...DEFAULT_LABELS, ...labels };
  const reduced = Boolean(useReducedMotion());

  const [uncontrolled, setUncontrolled] = React.useState<ScrollEdgeDockState>(defaultState);
  const isControlled = state !== undefined;
  const current: ScrollEdgeDockState = isControlled ? state : uncontrolled;

  const request = (next: ScrollEdgeDockState) => {
    if (!isControlled) setUncontrolled(next);
    onStateChange?.(next);
  };

  // The confirmation is transient: it hands control back to idle on its own.
  const autoDismissMs = saved?.autoDismissMs ?? SAVED_MS;
  React.useEffect(() => {
    if (current !== "saved" || autoDismissMs <= 0) return;
    const timer = window.setTimeout(() => request("idle"), autoDismissMs);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current, autoDismissMs, isControlled, onStateChange]);

  // --- width: animated through measured pixels, never a scaled layout ----------
  const registry = React.useRef(new Map<ScrollEdgeDockState, HTMLDivElement>());
  const width = useMotionValue(MIN_WIDTH);
  const lastWidth = React.useRef<number | null>(null);

  const readWidth = React.useCallback(
    (node: HTMLElement) => {
      const next = Math.max(MIN_WIDTH, Math.ceil(node.offsetWidth) + PAD * 2);
      const previous = lastWidth.current;
      // Compare against the live value too: StrictMode remounts can hand the element a
      // fresh MotionValue while the cached measurement survives.
      if (previous === null || reduced || width.get() === next) {
        if (width.get() !== next) width.jump(next);
      } else if (previous !== next) animate(width, next, WIDTH_SPRING);
      lastWidth.current = next;
    },
    [reduced, width],
  );

  React.useLayoutEffect(() => {
    const node = registry.current.get(current);
    if (!node) return;
    readWidth(node);
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => readWidth(node));
    observer.observe(node);
    return () => observer.disconnect();
  }, [current, readWidth]);

  const progress = clamp(saving?.progress ?? 0, 0, 1);
  const percent = Math.round(progress * 100);
  const selectionCount = selection?.count ?? 0;
  const savedLabel = saved?.label ?? text.saved;

  const liveText =
    current === "selection"
      ? text.selected(selectionCount)
      : current === "saving"
        ? text.savingLive(percent)
        : current === "saved"
          ? String(savedLabel)
          : "";

  const timing = (enterMs: number): [LayerTiming, LayerTiming] =>
    reduced
      ? [{ duration: 0, ease: EASE_OUT }, { duration: 0, ease: EASE_IN }]
      : [{ duration: enterMs / 1000, ease: EASE_OUT }, { duration: 0.14, ease: EASE_IN }];

  const iconButtonClass =
    "inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96]";
  const actionButtonClass = (variant: DockAction["variant"] = "default") =>
    [
      "inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96]",
      variant === "danger"
        ? "text-rose-600 hover:bg-rose-500/10 dark:text-rose-400 dark:hover:bg-rose-400/10"
        : "bg-foreground text-background hover:bg-foreground/85",
    ].join(" ");

  const renderLayer = (key: ScrollEdgeDockState) => {
    const [enter, exit] = timing(key === "saved" ? 280 : 240);
    if (key === "idle") {
      return (
        <DockLayer key="idle" stateKey="idle" registry={registry} enter={enter} exit={exit} className="gap-2 px-2 text-[13px] text-muted-foreground">
          {idle?.icon && <span className="inline-flex shrink-0 [&>svg]:size-4">{idle.icon}</span>}
          {idle?.onClick ? (
            <button
              type="button"
              onClick={idle.onClick}
              className="-mx-1 h-8 cursor-pointer rounded-full px-2 font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {idle.label ?? text.idle}
            </button>
          ) : (
            <span className="whitespace-nowrap">{idle?.label ?? text.idle}</span>
          )}
        </DockLayer>
      );
    }
    if (key === "selection") {
      return (
        <DockLayer key="selection" stateKey="selection" registry={registry} enter={enter} exit={exit} className="gap-1.5 pl-2.5 pr-1.5">
          <span className="inline-flex size-4 shrink-0 items-center justify-center rounded-[5px] bg-foreground text-background">
            <Check className="size-3" strokeWidth={2.5} />
          </span>
          <span className="whitespace-nowrap text-[13px] font-medium text-foreground">
            {selection?.label ?? text.selected(selectionCount)}
          </span>
          <span className="mx-0.5 h-4 w-px shrink-0 bg-border" />
          {selection?.actions?.map((action) => (
            <button key={action.id} type="button" onClick={action.onClick} className={actionButtonClass(action.variant)}>
              {action.icon && <span className="inline-flex shrink-0 [&>svg]:size-3.5">{action.icon}</span>}
              {action.label}
            </button>
          ))}
          <button type="button" aria-label={text.dismiss} onClick={() => request("idle")} className={iconButtonClass}>
            <X className="size-4" />
          </button>
        </DockLayer>
      );
    }
    if (key === "saving") {
      return (
        <DockLayer key="saving" stateKey="saving" registry={registry} enter={enter} exit={exit} className="gap-2.5 pl-3.5 pr-3">
          <span className="inline-flex size-4 shrink-0 items-center justify-center text-muted-foreground">
            <svg viewBox="0 0 16 16" className="size-4 animate-spin motion-reduce:animate-none" aria-hidden="true">
              <circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" strokeOpacity={0.22} strokeWidth={1.8} />
              <path d="M14 8a6 6 0 0 0-6-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </span>
          <span className="whitespace-nowrap text-[13px] text-foreground">{saving?.label ?? text.saving}</span>
          <span className="h-1 w-14 shrink-0 overflow-hidden rounded-full bg-border">
            <motion.span
              initial={false}
              animate={{ width: `${percent}%` }}
              transition={reduced ? { duration: 0 } : { duration: 0.22, ease: "linear" }}
              className="block h-full rounded-full bg-foreground"
            />
          </span>
          <span className="w-9 shrink-0 text-right font-mono text-[12px] tabular-nums text-muted-foreground">{percent}%</span>
          {saving?.onCancel && (
            <button type="button" aria-label={text.cancel} onClick={saving.onCancel} className={iconButtonClass}>
              <X className="size-4" />
            </button>
          )}
        </DockLayer>
      );
    }
    return (
      <DockLayer key="saved" stateKey="saved" registry={registry} enter={enter} exit={exit} className="gap-2.5 pl-3 pr-4">
        <span className="inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:bg-emerald-400/15 dark:text-emerald-400">
          <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden="true">
            <motion.path
              d="M4.2 8.4l2.5 2.5 5.1-5.6"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={reduced ? false : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.32, ease: EASE_OUT, delay: 0.08 }}
            />
          </svg>
        </span>
        <span className="whitespace-nowrap text-[13px] font-medium text-foreground">{savedLabel}</span>
      </DockLayer>
    );
  };

  return (
    <motion.div
      role="region"
      aria-label={text.dock}
      initial={reduced ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.36, ease: EASE_OUT }}
      style={{ ...style, width }}
      className={[
        "relative inline-flex h-11 items-center overflow-hidden rounded-full border border-border/80 bg-card shadow-[0_1px_2px_rgba(0,0,0,0.06),0_8px_30px_rgba(0,0,0,0.12)] dark:border-border/70 dark:shadow-[0_1px_2px_rgba(0,0,0,0.45),0_8px_30px_rgba(0,0,0,0.5)]",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <AnimatePresence initial={false}>{renderLayer(current)}</AnimatePresence>
      <span className="sr-only" role="status" aria-live="polite">
        {liveText}
      </span>
    </motion.div>
  );
}

export default ScrollEdgeDock;
