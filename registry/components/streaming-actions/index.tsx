"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, Copy, RotateCcw, Square, ThumbsDown, ThumbsUp } from "lucide-react";

export type FeedbackVote = "up" | "down" | null;

/** Built-in UI copy (visible text + assistive labels). Override every key to localize. */
export interface StreamingActionsLabels {
  streaming: string;
  stop: string;
  copy: string;
  copied: string;
  regenerate: string;
  helpful: string;
  notHelpful: string;
}

export interface StreamingActionsProps {
  streaming?: boolean;
  content?: string;
  onStop?: () => void;
  onRegenerate?: () => void;
  onFeedback?: (vote: FeedbackVote) => void;
  /** Overrides the built-in (Chinese) copy, e.g. with English strings. */
  labels?: Partial<StreamingActionsLabels>;
  className?: string;
}

const DEFAULT_LABELS: StreamingActionsLabels = {
  streaming: "正在输出",
  stop: "停止",
  copy: "复制",
  copied: "已复制",
  regenerate: "重试",
  helpful: "有帮助",
  notHelpful: "没帮助",
};

export function StreamingActions({
  streaming = false,
  content = "",
  onStop,
  onRegenerate,
  onFeedback,
  labels,
  className = "",
}: StreamingActionsProps) {
  const t = { ...DEFAULT_LABELS, ...labels };
  const [copied, setCopied] = React.useState(false);
  const copyTimer = React.useRef<number | null>(null);
  const [vote, setVote] = React.useState<FeedbackVote>(null);
  const [spinCount, setSpinCount] = React.useState(0);
  const contentRef = React.useRef<HTMLDivElement>(null);
  const [width, setWidth] = React.useState<number | null>(null);
  const reduced = Boolean(useReducedMotion());

  // Reset transient "copied" state safely if the pill unmounts mid-timeout.
  React.useEffect(
    () => () => {
      if (copyTimer.current !== null) window.clearTimeout(copyTimer.current);
    },
    [],
  );

  React.useLayoutEffect(() => {
    const el = contentRef.current;
    if (!el) return;
    const update = () => {
      const next = Math.ceil(el.getBoundingClientRect().width);
      if (next > 0) setWidth(next);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [streaming, copied]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      if (copyTimer.current !== null) window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => {
        copyTimer.current = null;
        setCopied(false);
      }, 1500);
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
    <div
      style={width ? { width } : undefined}
      className={[
        "inline-flex h-9 items-center overflow-hidden rounded-full border border-border bg-card shadow-[0_1px_2px_rgba(0,0,0,0.04)]",
        reduced ? "" : "transition-[width] duration-220 ease-[cubic-bezier(0.22,1,0.36,1)]",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div ref={contentRef} className="inline-flex h-full shrink-0 items-center p-1">
        <AnimatePresence mode="wait" initial={false}>
          {streaming ? (
            <motion.div
              key="streaming"
              initial={reduced ? false : { opacity: 0, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? undefined : { opacity: 0, y: -3 }}
              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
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
              <span className="whitespace-nowrap text-xs leading-none text-muted-foreground">
                {t.streaming}
              </span>
              <button
                type="button"
                onClick={onStop}
                className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-full bg-foreground px-2.5 text-xs font-medium leading-none text-background transition-opacity hover:opacity-90 active:scale-[0.96]"
              >
                <Square className="size-2.5 fill-current" />
                {t.stop}
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="ready"
              initial={reduced ? false : { opacity: 0, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? undefined : { opacity: 0, y: -3 }}
              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="flex items-center gap-0.5"
            >
              <button
                type="button"
                onClick={handleCopy}
                aria-label={t.copy}
                className="inline-flex h-7 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-xs leading-none text-muted-foreground transition-colors hover:bg-muted hover:text-foreground active:scale-[0.96]"
              >
                {copied ? (
                  <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                    <Check className="size-3.5" />
                    {t.copied}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1">
                    <Copy className="size-3.5" />
                    {t.copy}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={handleRegenerate}
                aria-label={t.regenerate}
                className="inline-flex h-7 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-xs leading-none text-muted-foreground transition-colors hover:bg-muted hover:text-foreground active:scale-[0.96]"
              >
                <motion.span
                  animate={reduced ? undefined : { rotate: -spinCount * 360 }}
                  transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                  className="inline-flex"
                >
                  <RotateCcw className="size-3.5" />
                </motion.span>
                {t.regenerate}
              </button>

              <span className="mx-0.5 h-3.5 w-px bg-border" aria-hidden="true" />

              <button
                type="button"
                onClick={() => handleVote("up")}
                aria-label={t.helpful}
                aria-pressed={vote === "up"}
                className={[
                  "inline-flex size-7 cursor-pointer items-center justify-center rounded-full transition-[background-color,color,transform] duration-150 active:scale-[0.9]",
                  vote === "up"
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                ].join(" ")}
              >
                <ThumbsUp className="size-3.5" />
              </button>

              <button
                type="button"
                onClick={() => handleVote("down")}
                aria-label={t.notHelpful}
                aria-pressed={vote === "down"}
                className={[
                  "inline-flex size-7 cursor-pointer items-center justify-center rounded-full transition-[background-color,color,transform] duration-150 active:scale-[0.9]",
                  vote === "down"
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                ].join(" ")}
              >
                <ThumbsDown className="size-3.5" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
