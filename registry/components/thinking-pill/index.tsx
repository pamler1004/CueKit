"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { AlertCircle, Check, Globe, Sparkles, Wrench } from "lucide-react";

export type ThinkingState = "idle" | "thinking" | "searching" | "tool" | "done" | "error";

export interface ThinkingPillProps {
  state?: ThinkingState;
  label?: string;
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

const SPRING = { type: "spring" as const, stiffness: 420, damping: 32, mass: 0.85 };

function ThinkingDots({ reduced }: { reduced: boolean }) {
  return (
    <span className="inline-flex items-center gap-[3px]" aria-hidden="true">
      {[0, 1, 2].map((index) => (
        <motion.span
          key={index}
          className="size-[4.5px] rounded-full bg-foreground/80"
          animate={
            reduced
              ? undefined
              : {
                  scale: [0.8, 1.25, 0.8],
                  opacity: [0.35, 1, 0.35],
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
  elapsedSeconds,
  onClick,
  className = "",
}: ThinkingPillProps) {
  const reduced = Boolean(useReducedMotion());
  const isActive = state === "thinking" || state === "searching" || state === "tool";
  const text = label ?? DEFAULT_LABELS[state];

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
        return <AlertCircle className="size-3.5 text-rose-500" />;
      default:
        return <Sparkles className="size-3.5 text-muted-foreground" />;
    }
  };

  const Element = onClick ? motion.button : motion.div;

  return (
    <Element
      layout={!reduced}
      transition={SPRING}
      type={onClick ? "button" : undefined}
      onClick={onClick}
      role="status"
      aria-live="polite"
      className={[
        "inline-flex items-center gap-2.5 rounded-full border border-border bg-card px-3.5 py-1.5 text-[13px] font-medium text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)] select-none",
        onClick
          ? "cursor-pointer transition-colors hover:bg-accent/70 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <span className="relative flex size-4 shrink-0 items-center justify-center">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={state}
            initial={reduced ? false : { opacity: 0, scale: 0.65, filter: "blur(3px)" }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            exit={reduced ? undefined : { opacity: 0, scale: 0.65, filter: "blur(3px)" }}
            transition={SPRING}
            className="inline-flex items-center justify-center"
          >
            {renderLeading()}
          </motion.span>
        </AnimatePresence>
      </span>

      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={`${state}-${text}`}
          layout="position"
          initial={reduced ? false : { opacity: 0, y: 4, filter: "blur(2px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={reduced ? undefined : { opacity: 0, y: -4, filter: "blur(2px)" }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className={isActive ? "cuekit-text-shimmer whitespace-nowrap" : "whitespace-nowrap"}
        >
          {text}
        </motion.span>
      </AnimatePresence>

      {typeof elapsedSeconds === "number" && (
        <motion.span
          layout="position"
          className="border-l border-border/80 pl-2 font-mono text-[11px] tabular-nums text-muted-foreground"
        >
          {elapsedSeconds.toFixed(1)}s
        </motion.span>
      )}
    </Element>
  );
}
