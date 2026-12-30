"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  AlertTriangle,
  Check,
  ChevronDown,
  Copy,
  LoaderCircle,
  RotateCw,
  Terminal,
} from "lucide-react";

const reduceMotionQuery = "(prefers-reduced-motion: reduce)";

function observeReducedMotion(notify: () => void) {
  const preference = window.matchMedia(reduceMotionQuery);
  preference.addEventListener("change", notify);
  return () => preference.removeEventListener("change", notify);
}

function readReducedMotion() {
  return window.matchMedia(reduceMotionQuery).matches;
}

export type ToolCallStatus = "running" | "success" | "error";

/** Built-in UI copy (visible text + assistive labels). Override every key to localize. */
export interface ToolCallCardLabels {
  running: string;
  failed: string;
  retry: string;
  input: string;
  output: string;
  copy: string;
  copied: string;
  /** Placeholder payload shown while the tool is still running and no output exists yet. */
  waiting: string;
}

export interface ToolCallCardProps {
  name: string;
  status?: ToolCallStatus;
  latencyMs?: number;
  input?: unknown;
  output?: unknown;
  defaultOpen?: boolean;
  onRetry?: () => void;
  /** Overrides the built-in (Chinese) copy, e.g. with English strings. */
  labels?: Partial<ToolCallCardLabels>;
  className?: string;
}

const DEFAULT_LABELS: ToolCallCardLabels = {
  running: "运行中",
  failed: "失败",
  retry: "重试",
  input: "参数 Input",
  output: "返回 Output",
  copy: "复制",
  copied: "已复制",
  waiting: "等待返回中…",
};

function formatJson(value: unknown): string {
  if (typeof value === "string") return value;
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}

export function ToolCallCard({
  name,
  status = "success",
  latencyMs,
  input,
  output,
  defaultOpen = false,
  onRetry,
  labels,
  className = "",
}: ToolCallCardProps) {
  const t = { ...DEFAULT_LABELS, ...labels };
  const [open, setOpen] = React.useState(defaultOpen);
  const [tab, setTab] = React.useState<"input" | "output">(output !== undefined ? "output" : "input");
  const [copied, setCopied] = React.useState(false);
  const copyTimer = React.useRef<number | null>(null);
  const tabId = React.useId();
  const reduced = React.useSyncExternalStore(observeReducedMotion, readReducedMotion, () => true);

  const payloadText = formatJson(tab === "input" ? input ?? {} : output ?? (status === "running" ? "Waiting for response..." : {}));

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(payloadText);
      setCopied(true);
      if (copyTimer.current !== null) window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => {
        copyTimer.current = null;
        setCopied(false);
      }, 1400);
    } catch {
      // Clipboard unavailable in restricted context
    }
  };

  // Reset transient "copied" state safely if the card unmounts mid-timeout.
  React.useEffect(
    () => () => {
      if (copyTimer.current !== null) window.clearTimeout(copyTimer.current);
    },
    [],
  );

  return (
    <div
      className={[
        "relative w-full max-w-md overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-[0_1px_2px_rgba(0,0,0,0.03)]",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {status === "running" && !reduced && (
        <motion.div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-foreground/60 to-transparent"
          animate={{ x: ["-100%", "100%"] }}
          transition={{ duration: 1.4, repeat: Infinity, ease: "linear" }}
        />
      )}

      <div className="flex items-center justify-between gap-2 px-3.5 py-2.5">
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((prev) => !prev)}
          className="flex min-h-8 min-w-0 flex-1 cursor-pointer items-center gap-2.5 rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="flex size-6 shrink-0 items-center justify-center rounded-lg border border-border/80 bg-muted/60">
            {status === "running" ? (
              <LoaderCircle className={["size-3.5 text-foreground", reduced ? "" : "animate-spin"].join(" ")} />
            ) : status === "error" ? (
              <AlertTriangle className="size-3.5 text-rose-500" />
            ) : (
              <Terminal className="size-3.5 text-foreground/80" />
            )}
          </span>

          <span className="min-w-0 flex-1">
            <span className="block truncate font-mono text-[12.5px] font-medium text-foreground">
              {name}
            </span>
          </span>

          <span className="flex shrink-0 items-center gap-2 leading-none">
            {status === "success" && (
              <span className="inline-flex h-5 items-center gap-1 rounded-full bg-emerald-500/12 px-2 text-[11px] font-medium leading-none text-emerald-700 dark:text-emerald-400">
                <Check className="size-2.5 stroke-[2.8]" />
                OK
              </span>
            )}
            {status === "running" && (
              <span className="inline-flex h-5 items-center rounded-full bg-muted px-2 text-[11px] font-medium leading-none text-muted-foreground">
                {t.running}
              </span>
            )}
            {status === "error" && (
              <span className="inline-flex h-5 items-center rounded-full bg-rose-500/12 px-2 text-[11px] font-medium leading-none text-rose-600 dark:text-rose-400">
                {t.failed}
              </span>
            )}
            {typeof latencyMs === "number" && status !== "running" && (
              <span className="inline-flex items-center font-mono text-[11.5px] leading-none tabular-nums text-muted-foreground">
                {latencyMs}ms
              </span>
            )}
            <ChevronDown
              className={[
                "size-4 text-muted-foreground transition-transform duration-200",
                open ? "rotate-180" : "",
              ].join(" ")}
            />
          </span>
        </button>

        {status === "error" && onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full border border-border bg-background px-2 text-[11px] font-medium text-foreground transition-colors hover:bg-muted active:scale-95"
          >
            <RotateCw className="size-2.5" />
            {t.retry}
          </button>
        )}
      </div>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="tool-inspector"
            initial={reduced ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={reduced ? undefined : { height: 0, opacity: 0 }}
            transition={reduced ? { duration: 0 } : { duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-border/70 bg-muted/30"
          >
            <div className="flex items-center justify-between gap-2 px-3.5 pt-2.5">
              <div className="inline-flex rounded-lg border border-border/70 bg-background/80 p-0.5">
                {(["input", "output"] as const).map((item) => {
                  const active = tab === item;
                  return (
                    <button
                      key={item}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setTab(item)}
                      className={[
                        "relative min-h-8 rounded-md px-2.5 py-1 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring",
                        active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                      ].join(" ")}
                    >
                      {active && (
                        <motion.span
                          layoutId={`tool-tab-${tabId}`}
                          transition={
                            reduced
                              ? { duration: 0 }
                              : { type: "spring", stiffness: 450, damping: 32 }
                          }
                          className="absolute inset-0 rounded-md bg-muted"
                        />
                      )}
                      <span className="relative z-10">{item === "input" ? t.input : t.output}</span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleCopy}
                aria-label={copied ? t.copied : t.copy}
                className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-md px-2 text-[11px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {copied ? <Check className="size-3 text-emerald-600 dark:text-emerald-400" /> : <Copy className="size-3" />}
                {copied ? t.copied : t.copy}
              </button>
            </div>

            <pre className="max-h-48 overflow-auto px-3.5 py-2.5 font-mono text-[11.5px] leading-relaxed text-foreground/85">
              <code>{payloadText}</code>
            </pre>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
