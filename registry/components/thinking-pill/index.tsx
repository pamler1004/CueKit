"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { AlertCircle, Check, Globe, Sparkles, Wrench } from "lucide-react";

export type ThinkingState = "idle" | "thinking" | "searching" | "tool" | "done" | "error";

/** Per-state copy overrides. Pass English (or any locale) strings to localize the defaults. */
export type ThinkingLabels = Partial<Record<ThinkingState, string>>;

export interface ThinkingPillProps {
  state?: ThinkingState;
  label?: string;
  /** Default copy per state. Ignored for a given render when `label` is set. */
  labels?: ThinkingLabels;
  elapsedSeconds?: number;
  onClick?: () => void;
  className?: string;
}

const DEFAULT_LABELS: Record<ThinkingState, string> = {
  idle: "就绪",
  thinking: "思考中",
  searching: "正在检索资料",
  tool: "调用工具中",
  done: "思考完成",
  error: "执行中断",
};

const ICON_SPRING = { type: "spring" as const, stiffness: 440, damping: 32 };

function ThinkingDots({ reduced }: { reduced: boolean }) {
  return (
    <span className="inline-flex items-center gap-[3px]" aria-hidden="true">
      {[0, 1, 2].map((index) => (
        <motion.span
          key={index}
          className="size-[4px] rounded-full bg-foreground/85"
          animate={
            reduced
              ? undefined
              : {
                  scale: [0.85, 1.25, 0.85],
                  opacity: [0.32, 1, 0.32],
                }
          }
          transition={
            reduced
              ? undefined
              : {
                  duration: 1.15,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: index * 0.16,
                }
          }
        />
      ))}
    </span>
  );
}

export function ThinkingPill({
  state = "thinking",
  label,
  labels,
  elapsedSeconds,
  onClick,
  className = "",
}: ThinkingPillProps) {
  const reduced = Boolean(useReducedMotion());
  const contentRef = React.useRef<HTMLSpanElement>(null);
  const [measuredWidth, setMeasuredWidth] = React.useState<number | null>(null);
  const isActive = state === "thinking" || state === "searching" || state === "tool";
  const text = label ?? labels?.[state] ?? DEFAULT_LABELS[state];

  // Measure natural inner width and tween outer width directly (ZERO CSS transform scale distortion on text!)
  React.useLayoutEffect(() => {
    const el = contentRef.current;
    if (!el) return;
    const update = () => {
      const next = Math.ceil(el.getBoundingClientRect().width);
      if (next > 0) setMeasuredWidth(next);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [state, text, elapsedSeconds]);

  const renderLeading = () => {
    switch (state) {
      case "thinking":
        return <ThinkingDots reduced={reduced} />;
      case "searching":
        return (
          <motion.span
            className="inline-flex text-sky-500"
            animate={reduced ? undefined : { rotate: 360 }}
            transition={reduced ? undefined : { duration: 4.5, repeat: Infinity, ease: "linear" }}
          >
            <Globe className="size-3.5" />
          </motion.span>
        );
      case "tool":
        return (
          <motion.span
            className="inline-flex text-amber-500"
            animate={reduced ? undefined : { rotate: [-10, 14, -10] }}
            transition={reduced ? undefined : { duration: 1.1, repeat: Infinity, ease: "easeInOut" }}
          >
            <Wrench className="size-3.5" />
          </motion.span>
        );
      case "done":
        return (
          <span className="inline-flex size-4 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
            <Check className="size-2.5 stroke-[2.6]" />
          </span>
        );
      case "error":
        return <AlertCircle className="size-3.5 text-rose-600 dark:text-rose-400" />;
      default:
        return <Sparkles className="size-3.5 text-muted-foreground" />;
    }
  };

  const Tag = onClick ? "button" : "div";

  return (
    <Tag
      type={onClick ? "button" : undefined}
      onClick={onClick}
      role="status"
      aria-live="polite"
      style={measuredWidth ? { width: measuredWidth } : undefined}
      className={[
        "inline-flex h-9 items-center overflow-hidden rounded-full border border-border bg-card text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)] select-none",
        reduced ? "" : "transition-[width,background-color,transform] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)]",
        onClick
          ? "cursor-pointer hover:bg-muted/60 active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <span
        ref={contentRef}
        className="inline-flex h-full shrink-0 items-center gap-2.5 px-3.5"
      >
        <span className="relative flex size-4 shrink-0 items-center justify-center">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={state}
              initial={reduced ? false : { opacity: 0, scale: 0.72 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={reduced ? undefined : { opacity: 0, scale: 0.72 }}
              transition={ICON_SPRING}
              className="inline-flex items-center justify-center"
            >
              {renderLeading()}
            </motion.span>
          </AnimatePresence>
        </span>

        {/* Constant 13px font size & line-height across ALL states — zero optical weight jump */}
        <span className="relative inline-flex items-center overflow-hidden">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={`${state}-${text}`}
              initial={reduced ? false : { opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? undefined : { opacity: 0, y: -5 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className={[
                "whitespace-nowrap text-[13px] font-medium leading-none tracking-[-0.005em]",
                isActive ? "cuekit-text-shimmer" : "text-foreground",
              ].join(" ")}
            >
              {text}
            </motion.span>
          </AnimatePresence>
        </span>

        {typeof elapsedSeconds === "number" && (
          <>
            <span className="h-3 w-px shrink-0 bg-border" aria-hidden="true" />
            <span className="inline-flex items-center whitespace-nowrap font-mono text-[12px] font-normal leading-none tabular-nums text-muted-foreground">
              {elapsedSeconds.toFixed(1)}s
            </span>
          </>
        )}
      </span>
    </Tag>
  );
}
