"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, Copy, RotateCcw, Square, ThumbsDown, ThumbsUp } from "lucide-react";

export type FeedbackVote = "up" | "down" | null;

export interface StreamingActionsProps {
  streaming?: boolean;
  content?: string;
  onStop?: () => void;
  onRegenerate?: () => void;
  onFeedback?: (vote: FeedbackVote) => void;
  className?: string;
}

const SPRING = { type: "spring" as const, stiffness: 420, damping: 32 };

export function StreamingActions({
  streaming = false,
  content = "",
  onStop,
  onRegenerate,
  onFeedback,
  className = "",
}: StreamingActionsProps) {
  const [copied, setCopied] = React.useState(false);
  const [vote, setVote] = React.useState<FeedbackVote>(null);
  const [spinCount, setSpinCount] = React.useState(0);
  const reduced = Boolean(useReducedMotion());

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // Ignore restricted clipboard environments
    }
  };

  const handleVote = (next: "up" | "down") => {
    const resolved: FeedbackVote = vote === next ? null : next;
    setVote(resolved);
    onFeedback?.(resolved);
  };

  const handleRegenerate = () => {
    setSpinCount((c) => c + 1);
    onRegenerate?.();
  };

  return (
    <motion.div
      layout={!reduced}
      transition={SPRING}
      className={[
        "inline-flex items-center rounded-full border border-border bg-card p-1 shadow-[0_1px_2px_rgba(0,0,0,0.04)]",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        {streaming ? (
          <motion.div
            key="streaming"
            initial={reduced ? false : { opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduced ? undefined : { opacity: 0, scale: 0.92 }}
            transition={SPRING}
            className="flex items-center gap-2 pl-2.5 pr-0.5"
          >
            <span className="flex items-center gap-1" aria-hidden="true">
              {[0, 1, 2].map((i) => (
                <motion.span
                  key={i}
                  className="size-1 rounded-full bg-foreground/75"
                  animate={reduced ? undefined : { opacity: [0.3, 1, 0.3] }}
                  transition={
                    reduced
                      ? undefined
                      : { duration: 1, repeat: Infinity, delay: i * 0.16 }
                  }
                />
              ))}
            </span>
            <span className="text-xs text-muted-foreground">正在输出</span>
            <button
              type="button"
              onClick={onStop}
              className="inline-flex h-6 items-center gap-1 rounded-full bg-foreground px-2.5 text-[11px] font-medium text-background transition-opacity hover:opacity-90 active:scale-95"
            >
              <Square className="size-2.5 fill-current" />
              停止
            </button>
          </motion.div>
        ) : (
          <motion.div
            key="ready"
            initial={reduced ? false : { opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduced ? undefined : { opacity: 0, scale: 0.92 }}
            transition={SPRING}
            className="flex items-center gap-0.5"
          >
            <button
              type="button"
              onClick={handleCopy}
              aria-label="复制回答"
              className="inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground active:scale-95"
            >
              <AnimatePresence mode="popLayout" initial={false}>
                {copied ? (
                  <motion.span
                    key="copied"
                    initial={reduced ? false : { scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={reduced ? undefined : { scale: 0.5, opacity: 0 }}
                    className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400"
                  >
                    <Check className="size-3.5" />
                    已复制
                  </motion.span>
                ) : (
                  <motion.span
                    key="copy"
                    initial={reduced ? false : { scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={reduced ? undefined : { scale: 0.8, opacity: 0 }}
                    className="inline-flex items-center gap-1"
                  >
                    <Copy className="size-3.5" />
                    复制
                  </motion.span>
                )}
              </AnimatePresence>
            </button>

            <button
              type="button"
              onClick={handleRegenerate}
              aria-label="重新生成"
              className="inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground active:scale-95"
            >
              <motion.span
                animate={reduced ? undefined : { rotate: -spinCount * 360 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="inline-flex"
              >
                <RotateCcw className="size-3.5" />
              </motion.span>
              重试
            </button>

            <span className="mx-0.5 h-3.5 w-px bg-border" aria-hidden="true" />

            <motion.button
              type="button"
              whileTap={reduced ? undefined : { scale: 0.85 }}
              onClick={() => handleVote("up")}
              aria-label="有帮助"
              aria-pressed={vote === "up"}
              className={[
                "inline-flex size-7 items-center justify-center rounded-full transition-colors",
                vote === "up"
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              ].join(" ")}
            >
              <ThumbsUp className="size-3.5" />
            </motion.button>

            <motion.button
              type="button"
              whileTap={reduced ? undefined : { scale: 0.85 }}
              onClick={() => handleVote("down")}
              aria-label="没帮助"
              aria-pressed={vote === "down"}
              className={[
                "inline-flex size-7 items-center justify-center rounded-full transition-colors",
                vote === "down"
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              ].join(" ")}
            >
              <ThumbsDown className="size-3.5" />
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
