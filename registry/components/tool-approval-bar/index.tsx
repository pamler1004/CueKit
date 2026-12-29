"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion, type Transition } from "motion/react";
import {
  Ban,
  Braces,
  ChevronDown,
  CircleCheck,
  Database,
  FileCode2,
  RotateCw,
  ShieldAlert,
  Terminal,
  Wrench,
  type LucideIcon,
} from "lucide-react";

export type ToolRisk = "low" | "medium" | "high";

export type ToolApprovalDecision = "pending" | "allowed_once" | "allowed_always" | "denied";

/** Built-in UI copy (visible text + assistive labels). Override every key to localize. */
export interface ToolApprovalBarLabels {
  /** Sub-line under the tool name while the request is pending. */
  request: string;
  risk: Record<ToolRisk, string>;
  details: string;
  hideDetails: string;
  deny: string;
  allowOnce: string;
  alwaysAllow: string;
  denied: string;
  allowedOnce: string;
  allowedAlways: string;
  reset: string;
}

export interface ToolApprovalBarProps {
  /** Tool name, e.g. "bash", "write_file", "db_migrate". Known names get an icon. */
  name: string;
  risk?: ToolRisk;
  /** Command or payload preview rendered in monospace. */
  command?: string;
  /** Structured parameters shown inside the collapsible detail panel. */
  params?: unknown;
  /** One-line consequence note for destructive calls. */
  warning?: string;
  /** Controlled decision. Omit to let the card manage its own state. */
  decision?: ToolApprovalDecision;
  defaultDecision?: ToolApprovalDecision;
  onDecisionChange?: (decision: ToolApprovalDecision) => void;
  /** Audit timestamp of the settled decision. Stamp automatically when omitted. */
  decidedAt?: number | Date;
  /** Open the parameter detail panel on mount. */
  defaultOpen?: boolean;
  /** Renders an undo/reset control on the settled pill and receives its clicks. */
  onReset?: () => void;
  /** Overrides the built-in (Chinese) copy, e.g. with English strings. */
  labels?: Partial<ToolApprovalBarLabels>;
  className?: string;
}

const DEFAULT_LABELS: ToolApprovalBarLabels = {
  request: "Agent 请求执行",
  risk: { low: "低风险", medium: "中风险", high: "高风险" },
  details: "参数",
  hideDetails: "收起",
  deny: "拒绝",
  allowOnce: "仅本次允许",
  alwaysAllow: "始终允许",
  denied: "已拒绝",
  allowedOnce: "已允许一次",
  allowedAlways: "已始终允许",
  reset: "重置",
};

const TOOL_ICONS: Record<string, LucideIcon> = {
  bash: Terminal,
  write_file: FileCode2,
  db_migrate: Database,
};

const RISK_PILL: Record<ToolRisk, string> = {
  low: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  medium: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
  high: "bg-rose-500/10 text-rose-700 dark:text-rose-400",
};

const ENTER: Transition = { duration: 0.24, ease: [0.22, 1, 0.36, 1] };
const EXIT: Transition = { duration: 0.14, ease: [0.4, 0, 1, 1] };

const timeFormatter = new Intl.DateTimeFormat(undefined, {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});

function formatTime(value: number) {
  try {
    return timeFormatter.format(value);
  } catch {
    return "";
  }
}

function formatParams(value: unknown): string {
  if (typeof value === "string") return value;
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}

export function ToolApprovalBar({
  name,
  risk = "medium",
  command,
  params,
  warning,
  decision,
  defaultDecision = "pending",
  onDecisionChange,
  decidedAt,
  defaultOpen = false,
  onReset,
  labels,
  className = "",
}: ToolApprovalBarProps) {
  const t: ToolApprovalBarLabels = { ...DEFAULT_LABELS, ...labels, risk: { ...DEFAULT_LABELS.risk, ...labels?.risk } };
  const [localDecision, setLocalDecision] = React.useState<ToolApprovalDecision>(defaultDecision);
  const current = decision === undefined ? localDecision : decision;
  const [detailOpen, setDetailOpen] = React.useState(defaultOpen);
  const [stamp, setStamp] = React.useState<number | null>(null);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const layoutPrefix = React.useId();
  const reduced = Boolean(useReducedMotion());

  const pending = current === "pending";
  const allowed = current === "allowed_once" || current === "allowed_always";
  const hasParams = params !== undefined;
  const hasPayload = Boolean(command) || hasParams;
  const Icon = TOOL_ICONS[name] ?? Wrench;

  // Controlled flows re-stamp whenever the parent settles a new decision.
  React.useEffect(() => {
    if (decision === undefined) return;
    setStamp(current === "pending" ? null : Date.now());
  }, [decision, current]);

  const stampMs = decidedAt === undefined ? stamp : decidedAt instanceof Date ? decidedAt.getTime() : decidedAt;
  const timeLabel = !pending && stampMs !== null && stampMs !== undefined ? formatTime(stampMs) : "";

  const settle = (next: ToolApprovalDecision) => {
    if (next === current) return;
    if (decision === undefined) {
      setLocalDecision(next);
      setStamp(next === "pending" ? null : Date.now());
    }
    onDecisionChange?.(next);
  };

  /** Internal click path: keep keyboard users inside the card once the focused button unmounts. */
  const choose = (next: ToolApprovalDecision) => {
    const active = document.activeElement;
    if (active instanceof HTMLElement && rootRef.current?.contains(active)) {
      rootRef.current.focus({ preventScroll: true });
    }
    settle(next);
  };

  const reset = () => {
    choose("pending");
    onReset?.();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (pending) {
      const target = event.target;
      const button = target instanceof Element ? target.closest("button") : null;

      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        // First Escape closes an open detail panel; the next one denies.
        if (button?.getAttribute("data-detail-toggle") && detailOpen) {
          setDetailOpen(false);
          return;
        }
        settle("denied");
        return;
      }
      if (event.key === "Enter") {
        if (button) return; // Native activation of the focused button already decides.
        event.preventDefault();
        settle("allowed_once");
        return;
      }
      if (!event.metaKey && !event.ctrlKey && !event.altKey && event.key.toLowerCase() === "a") {
        event.preventDefault();
        settle("allowed_always");
      }
      return;
    }

    // Settled: Enter on the card itself mirrors the reset control.
    if (event.key === "Enter" && event.target === event.currentTarget && onReset) {
      event.preventDefault();
      reset();
    }
  };

  const decidedText = current === "denied" ? t.denied : current === "allowed_always" ? t.allowedAlways : t.allowedOnce;
  const DecidedIcon = current === "denied" ? Ban : CircleCheck;
  const actionClass =
    "inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-2 text-[13px] font-medium transition-[background-color,color] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96]";
  const keyHint = "hidden font-mono text-[10.5px] leading-none font-normal tabular-nums opacity-60 @min-[19rem]:inline";

  return (
    <div
      ref={rootRef}
      role="group"
      aria-label={`${t.request}: ${name}`}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className={[
        "@container relative w-full max-w-md overflow-hidden rounded-2xl border border-border/70 bg-card text-card-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div className="flex items-center gap-2.5 px-3.5 pt-3 pb-2.5">
        <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground/80">
          <Icon className="size-3.5" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-mono text-[12.5px] font-medium leading-4 text-foreground">{name}</span>
          <span className="block h-4 truncate text-[11px] leading-4 text-muted-foreground">{pending ? t.request : ""}</span>
        </span>
        <span
          className={["inline-flex h-5 shrink-0 items-center gap-1.5 rounded-full px-2 text-[11px] font-medium leading-none", RISK_PILL[risk]].join(" ")}
        >
          <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
          {t.risk[risk]}
        </span>
      </div>

      {hasPayload && (
        <div className="mx-3 overflow-hidden rounded-xl bg-muted/50 ring-1 ring-inset ring-foreground/[0.05]">
          <div className="flex items-start gap-1 py-1 pr-1 pl-3">
            {command && (
              <pre className="min-w-0 flex-1 overflow-x-auto py-1 font-mono text-[11.5px] leading-5 whitespace-pre-wrap text-foreground/85 [overflow-wrap:anywhere]">
                <code>{command}</code>
              </pre>
            )}
            {hasParams && (
              <button
                type="button"
                data-detail-toggle=""
                aria-expanded={detailOpen}
                onClick={() => setDetailOpen((prev) => !prev)}
                className="inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-md px-2 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-card hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96]"
              >
                <span className="hidden @min-[19rem]:inline">{detailOpen ? t.hideDetails : t.details}</span>
                <Braces className="size-3" />
                <ChevronDown
                  aria-hidden="true"
                  className={["size-3 transition-transform duration-200", detailOpen ? "rotate-180" : ""].join(" ")}
                />
              </button>
            )}
          </div>
          <AnimatePresence initial={false}>
            {detailOpen && hasParams && (
              <motion.div
                key="params"
                initial={reduced ? false : { height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={reduced ? undefined : { height: 0, opacity: 0 }}
                transition={reduced ? { duration: 0 } : { duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden"
              >
                <pre className="mx-2 mb-2 max-h-32 overflow-auto rounded-lg bg-background/60 px-2.5 py-2 font-mono text-[11px] leading-relaxed text-foreground/80">
                  <code>{formatParams(params)}</code>
                </pre>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {warning && (
        <p className="m-0 flex items-center gap-1.5 px-3.5 pt-2 text-[11.5px] leading-4 text-rose-700 dark:text-rose-400">
          <ShieldAlert className="size-3.5 shrink-0" />
          <span className="min-w-0 truncate">{warning}</span>
        </p>
      )}

      <div className="grid px-2.5 pt-2.5 pb-2.5">
        <AnimatePresence initial={false}>
          {pending ? (
            <motion.div
              key="actions"
              role="group"
              aria-label={t.request}
              exit={reduced ? { transition: { duration: 0 } } : { opacity: 0, transition: EXIT }}
              className="col-start-1 row-start-1 grid grid-cols-[auto_1fr_auto] gap-1 rounded-xl bg-muted/50 p-1"
            >
              <button type="button" onClick={() => choose("denied")} className={[actionClass, "text-muted-foreground hover:bg-card hover:text-foreground"].join(" ")}>
                {t.deny}
                <kbd className={keyHint}>Esc</kbd>
              </button>
              <button type="button" onClick={() => choose("allowed_once")} className={[actionClass, "relative"].join(" ")}>
                {/* Only the fill morphs into the audit pill; text never scales. */}
                <motion.span
                  layoutId={`${layoutPrefix}-primary`}
                  transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 450, damping: 33 }}
                  className="absolute inset-0 rounded-lg bg-foreground"
                />
                <span className="relative text-background">
                  {t.allowOnce}
                  <kbd className={[keyHint, "ml-1.5"].join(" ")}>↵</kbd>
                </span>
              </button>
              <button type="button" onClick={() => choose("allowed_always")} className={[actionClass, "text-foreground/80 hover:bg-card hover:text-foreground"].join(" ")}>
                {t.alwaysAllow}
                <kbd className={keyHint}>A</kbd>
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="settled"
              role="status"
              initial={reduced ? false : { opacity: 0 }}
              animate={{ opacity: 1, transition: ENTER }}
              className="relative col-start-1 row-start-1 flex h-11 items-center overflow-hidden rounded-xl"
            >
              {allowed ? (
                <motion.span
                  layoutId={`${layoutPrefix}-primary`}
                  transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 450, damping: 33 }}
                  className="absolute inset-0 rounded-xl bg-foreground"
                />
              ) : (
                <span className="absolute inset-0 rounded-xl bg-muted ring-1 ring-inset ring-border/70" />
              )}
              <motion.span
                initial={reduced ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={reduced ? { duration: 0 } : { duration: 0.18, delay: 0.08 }}
                className="relative flex min-w-0 flex-1 items-center gap-2 px-3.5"
              >
                <DecidedIcon
                  aria-hidden="true"
                  className={["size-3.5 shrink-0", current === "denied" ? "text-rose-600 dark:text-rose-400" : ""].join(" ")}
                />
                <span className={["truncate text-[13px] font-medium", allowed ? "text-background" : "text-foreground"].join(" ")}>
                  {decidedText}
                  {timeLabel && (
                    <span className="ml-2 font-mono text-[11.5px] font-normal tabular-nums opacity-70">{timeLabel}</span>
                  )}
                </span>
              </motion.span>
              {onReset && (
                <button
                  type="button"
                  onClick={reset}
                  className={[
                    "relative mr-1.5 inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-full px-2.5 text-[12px] font-medium transition-[background-color,color] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96]",
                    allowed ? "text-background hover:bg-background/10" : "text-muted-foreground hover:bg-card hover:text-foreground",
                  ].join(" ")}
                >
                  <RotateCw className="size-3" />
                  {t.reset}
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
