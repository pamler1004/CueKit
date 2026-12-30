"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, ChevronDown, Copy, LoaderCircle, X } from "lucide-react";

export type TerminalRunStatus = "running" | "success" | "error";
export type TerminalStream = "stdout" | "stderr" | "system";

export interface TerminalLogLine {
  /** Stable id; falls back to the line index */
  id?: string;
  stream?: TerminalStream;
  text: string;
}

export interface TerminalRunnerLabels {
  copyCommand: string;
  copyOutput: string;
  copied: string;
  toggleOutput: string;
  exit: string;
  output: string;
  waiting: string;
  empty: string;
}

export interface TerminalRunnerCardProps {
  command: string;
  status?: TerminalRunStatus;
  /** Lines already emitted; append to stream them in one by one */
  lines?: TerminalLogLine[];
  exitCode?: number | null;
  durationMs?: number;
  /** Epoch ms. While running, shows a live elapsed readout until durationMs arrives */
  startedAt?: number;
  /** Controlled expansion of the log */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Override any UI string for localization */
  labels?: Partial<TerminalRunnerLabels>;
  className?: string;
}

const DEFAULT_LABELS: TerminalRunnerLabels = {
  copyCommand: "Copy command",
  copyOutput: "Copy output",
  copied: "Copied",
  toggleOutput: "Toggle output",
  exit: "exit",
  output: "Command output",
  waiting: "Waiting for output…",
  empty: "No output",
};

const STATUS_BADGE: Record<TerminalRunStatus, string> = {
  running: "border-border/80 bg-muted/60 text-foreground",
  success: "border-foreground bg-foreground text-background",
  error: "border-rose-500/30 bg-rose-500/12 text-rose-600 dark:text-rose-400",
};

const STREAM_TEXT: Record<TerminalStream, string> = {
  stdout: "text-foreground",
  stderr: "text-rose-600 dark:text-rose-400",
  system: "text-muted-foreground",
};

/** 412 -> "412ms", 1240 -> "1.24s", 75400 -> "1m 15s" */
export function formatDuration(ms: number): string {
  const value = Math.max(0, ms);
  if (value < 1000) return `${Math.round(value)}ms`;
  if (value < 60_000) return `${(value / 1000).toFixed(2)}s`;
  const minutes = Math.floor(value / 60_000);
  const seconds = Math.round((value % 60_000) / 1000);
  return `${minutes}m ${String(seconds).padStart(2, "0")}s`;
}

/** Writes the running elapsed time straight to the DOM, so no React render per tick. */
function Elapsed({ startedAt }: { startedAt: number }) {
  const ref = React.useRef<HTMLSpanElement>(null);

  React.useEffect(() => {
    const node = ref.current;
    if (!node) return;
    let frame = 0;
    let last = "";
    const tick = () => {
      const next = formatDuration(Date.now() - startedAt);
      if (next !== last) {
        last = next;
        node.textContent = next;
      }
      frame = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(frame);
  }, [startedAt]);

  return <span ref={ref}>{formatDuration(0)}</span>;
}

export function TerminalRunnerCard({
  command,
  status = "success",
  lines = [],
  exitCode,
  durationMs,
  startedAt,
  open: openProp,
  defaultOpen = true,
  onOpenChange,
  labels,
  className = "",
}: TerminalRunnerCardProps) {
  const reduced = Boolean(useReducedMotion());
  const [internalOpen, setInternalOpen] = React.useState(defaultOpen);
  const open = openProp ?? internalOpen;
  const [copied, setCopied] = React.useState<"command" | "output" | null>(null);
  const copyTimer = React.useRef(0);
  const viewportRef = React.useRef<HTMLDivElement>(null);
  const bodyId = React.useId();
  const text: TerminalRunnerLabels = { ...DEFAULT_LABELS, ...labels };
  const finished = status !== "running";

  const stdoutCount = lines.filter((line) => (line.stream ?? "stdout") === "stdout").length;
  const stderrCount = lines.filter((line) => line.stream === "stderr").length;

  React.useEffect(() => () => window.clearTimeout(copyTimer.current), []);

  // Opening the log always lands on the latest line.
  React.useLayoutEffect(() => {
    const node = viewportRef.current;
    if (!node || !open) return;
    node.scrollTo({ top: node.scrollHeight, behavior: "auto" });
  }, [open]);

  // New lines follow the stream only while the reader is already at the bottom.
  React.useLayoutEffect(() => {
    const node = viewportRef.current;
    if (!node || !open || lines.length === 0) return;
    const distance = node.scrollHeight - node.scrollTop - node.clientHeight;
    if (distance < 44) node.scrollTo({ top: node.scrollHeight, behavior: reduced ? "auto" : "smooth" });
  }, [lines.length, open, reduced]);

  const toggle = () => {
    if (openProp === undefined) setInternalOpen((prev) => !prev);
    onOpenChange?.(!open);
  };

  const handleCopy = async (kind: "command" | "output") => {
    const payload = kind === "command" ? command : lines.map((line) => line.text).join("\n");
    try {
      await navigator.clipboard.writeText(payload);
    } catch {
      return;
    }
    setCopied(kind);
    window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopied(null), 1400);
  };

  const icon =
    status === "running" ? (
      <LoaderCircle className={["size-3.5", reduced ? "" : "animate-spin"].join(" ")} />
    ) : status === "error" ? (
      <X className="size-3.5 stroke-[2.6]" />
    ) : (
      <Check className="size-3.5 stroke-[2.8]" />
    );

  return (
    <div
      className={[
        "relative w-full overflow-hidden rounded-2xl border border-border bg-card font-sans text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)]",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {status === "running" && !reduced && (
        <motion.div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 z-10 h-[2px] bg-gradient-to-r from-transparent via-foreground/50 to-transparent"
          initial={{ x: "-100%" }}
          animate={{ x: "100%" }}
          transition={{ duration: 1.4, repeat: Infinity, ease: "linear" }}
        />
      )}

      <div className="flex items-center gap-0.5 pr-1.5">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={bodyId}
          onClick={toggle}
          className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 rounded-2xl py-2.5 pl-3.5 pr-1 text-left outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
        >
          <span
            className={`relative flex size-6 shrink-0 items-center justify-center overflow-hidden rounded-lg border transition-colors duration-200 ${STATUS_BADGE[status]}`}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={status}
                className="flex items-center justify-center"
                initial={reduced ? false : { scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={
                  reduced
                    ? { opacity: 0, transition: { duration: 0 } }
                    : { scale: 0.5, opacity: 0, transition: { duration: 0.1, ease: [0.4, 0, 1, 1] } }
                }
                transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 450, damping: 32 }}
              >
                {icon}
              </motion.span>
            </AnimatePresence>
          </span>

          <span className="min-w-0 flex-1 truncate font-mono text-[12.5px] leading-5">
            <span className="text-muted-foreground">$ </span>
            <span className="font-medium text-foreground">{command}</span>
          </span>

          <span className="flex shrink-0 items-center gap-2 font-mono text-[11.5px] leading-none tabular-nums text-muted-foreground">
            {finished && typeof exitCode === "number" && (
              <span className={exitCode !== 0 ? "text-rose-600 dark:text-rose-400" : ""}>
                {text.exit} {exitCode}
              </span>
            )}
            {!finished && typeof startedAt === "number" && <Elapsed startedAt={startedAt} />}
            {typeof durationMs === "number" && <span>{formatDuration(durationMs)}</span>}
            <ChevronDown
              aria-hidden="true"
              className={["size-4 text-muted-foreground transition-transform duration-200 motion-reduce:transition-none", open ? "rotate-180" : ""].join(" ")}
            />
          </span>
        </button>

        <button
          type="button"
          aria-label={copied === "command" ? text.copied : text.copyCommand}
          title={copied === "command" ? text.copied : text.copyCommand}
          onClick={() => handleCopy("command")}
          className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground outline-none transition-colors duration-150 hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96]"
        >
          {copied === "command" ? <Check className="size-3.5 text-emerald-600 dark:text-emerald-400" /> : <Copy className="size-3.5" />}
        </button>
      </div>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="terminal-output"
            id={bodyId}
            initial={reduced ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={reduced ? undefined : { height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-border/70"
          >
            <div
              ref={viewportRef}
              role="log"
              aria-live={finished ? "polite" : "off"}
              aria-label={text.output}
              className="cuekit-code-font max-h-[184px] overscroll-contain overflow-y-auto bg-muted/40 px-2 py-2 font-mono text-[12px] leading-5"
            >
              {lines.length === 0 ? (
                <span className="block px-2 text-muted-foreground">{finished ? text.empty : text.waiting}</span>
              ) : (
                <AnimatePresence initial={false}>
                  {lines.map((line, index) => (
                    <motion.div
                      key={line.id ?? index}
                      initial={reduced ? false : { opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, transition: { duration: 0.1 } }}
                      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                      className="flex gap-3 px-2"
                    >
                      <span className="w-5 shrink-0 select-none text-right tabular-nums text-muted-foreground/60">
                        {index + 1}
                      </span>
                      <span className={`min-w-0 flex-1 whitespace-pre-wrap wrap-anywhere ${STREAM_TEXT[line.stream ?? "stdout"]}`}>
                        {line.text || "\u00A0"}
                      </span>
                    </motion.div>
                  ))}
                </AnimatePresence>
              )}
            </div>

            <div className="flex h-9 items-center justify-between gap-2 border-t border-border/60 pl-3.5 pr-1">
              <span className="truncate font-mono text-[11px] tabular-nums text-muted-foreground">
                stdout {stdoutCount}
                <span className="px-1.5 text-muted-foreground/50">·</span>
                stderr{" "}
                <span className={stderrCount > 0 ? "text-rose-600 dark:text-rose-400" : ""}>{stderrCount}</span>
              </span>
              <button
                type="button"
                aria-label={copied === "output" ? text.copied : text.copyOutput}
                title={copied === "output" ? text.copied : text.copyOutput}
                disabled={lines.length === 0}
                onClick={() => handleCopy("output")}
                className="inline-flex size-7 cursor-pointer items-center justify-center rounded-md text-muted-foreground outline-none transition-colors duration-150 hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"
              >
                {copied === "output" ? <Check className="size-3.5 text-emerald-600 dark:text-emerald-400" /> : <Copy className="size-3.5" />}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
