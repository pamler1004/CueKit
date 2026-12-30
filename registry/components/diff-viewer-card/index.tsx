"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, FileCode2, RotateCcw, X } from "lucide-react";

export interface DiffLine {
  type: "context" | "add" | "remove";
  oldLine?: number;
  newLine?: number;
  content: string;
}

export type DiffDecision = "pending" | "accepted" | "rejected";

/** Built-in footer copy. Override every key to localize. */
export interface DiffViewerLabels {
  pending: string;
  reject: string;
  accept: string;
  accepted: string;
  rejected: string;
  undo: string;
}

export interface DiffViewerCardProps {
  filePath: string;
  lines: DiffLine[];
  decision?: DiffDecision;
  defaultDecision?: DiffDecision;
  onAccept?: () => void;
  onReject?: () => void;
  onUndo?: () => void;
  hideFooter?: boolean;
  /** Overrides the built-in (Chinese) copy, e.g. with English strings. */
  labels?: Partial<DiffViewerLabels>;
  className?: string;
}

const DEFAULT_LABELS: DiffViewerLabels = {
  pending: "待审阅补丁",
  reject: "拒绝",
  accept: "接受改动",
  accepted: "已应用该文件变更",
  rejected: "已忽略该文件变更",
  undo: "撤销",
};

export function DiffViewerCard({
  filePath,
  lines,
  decision,
  defaultDecision = "pending",
  onAccept,
  onReject,
  onUndo,
  hideFooter = false,
  labels,
  className = "",
}: DiffViewerCardProps) {
  const t = { ...DEFAULT_LABELS, ...labels };
  const [uncontrolled, setUncontrolled] = React.useState<DiffDecision>(defaultDecision);
  const reduced = Boolean(useReducedMotion());

  const isControlled = decision !== undefined;
  const state = isControlled ? decision : uncontrolled;

  const addedCount = lines.filter((l) => l.type === "add").length;
  const removedCount = lines.filter((l) => l.type === "remove").length;

  const commit = (next: DiffDecision) => {
    if (!isControlled) setUncontrolled(next);
    if (next === "accepted") onAccept?.();
    else if (next === "rejected") onReject?.();
    else onUndo?.();
  };

  return (
    <div
      className={[
        "w-full max-w-[460px] overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)]",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {/* File Header */}
      <div className="flex items-center justify-between gap-2 border-b border-border/80 bg-muted/35 px-3.5 py-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <FileCode2 className="size-4 shrink-0 text-muted-foreground" />
          <span className="truncate font-mono text-xs font-medium text-foreground">
            {filePath}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 font-mono text-[11px] tabular-nums">
          <span className="inline-flex min-w-7 items-center justify-center rounded-md bg-emerald-500/12 px-1.5 py-0.5 leading-none tabular-nums text-emerald-700 dark:text-emerald-400">
            +{addedCount}
          </span>
          <span className="inline-flex min-w-7 items-center justify-center rounded-md bg-rose-500/12 px-1.5 py-0.5 leading-none tabular-nums text-rose-600 dark:text-rose-400">
            -{removedCount}
          </span>
        </div>
      </div>

      {/* Unified Diff Body */}
      <div
        className={[
          "cuekit-code-font overflow-x-auto font-mono text-[12px] leading-6 transition-opacity duration-200",
          state === "rejected" ? "opacity-45" : "opacity-100",
        ].join(" ")}
      >
        {lines.map((line, idx) => {
          const isAdd = line.type === "add";
          const isRemove = line.type === "remove";
          return (
            <div
              key={`${idx}-${line.type}`}
              className={[
                "grid grid-cols-[32px_32px_18px_1fr] items-baseline px-2.5",
                isAdd
                  ? "bg-emerald-500/[0.09] text-foreground"
                  : isRemove
                    ? "bg-rose-500/[0.08] text-muted-foreground/85"
                    : "text-muted-foreground",
              ].join(" ")}
            >
              <span className="select-none pr-1.5 text-right text-[11px] tabular-nums opacity-55">
                {line.oldLine ?? ""}
              </span>
              <span className="select-none pr-1.5 text-right text-[11px] tabular-nums opacity-55">
                {line.newLine ?? ""}
              </span>
              <span
                className={[
                  "select-none font-semibold",
                  isAdd
                    ? "text-emerald-600 dark:text-emerald-400"
                    : isRemove
                      ? "text-rose-600 dark:text-rose-400"
                      : "opacity-40",
                ].join(" ")}
              >
                {isAdd ? "+" : isRemove ? "-" : " "}
              </span>
              <span className="whitespace-pre">{line.content}</span>
            </div>
          );
        })}
      </div>

      {/* Action / Decision Footer */}
      {!hideFooter && (
        <div aria-live="polite" className="border-t border-border/80 bg-muted/25 px-3.5 py-2.5">
          <AnimatePresence mode="wait" initial={false}>
            {state === "pending" ? (
              <motion.div
                key="pending"
                initial={reduced ? false : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? undefined : { opacity: 0, y: -4 }}
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                className="flex items-center justify-between gap-2"
              >
                <span className="text-xs text-muted-foreground">{t.pending}</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => commit("rejected")}
                    className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-background px-3.5 text-[13px] font-medium text-muted-foreground transition-colors hover:text-foreground active:scale-[0.96]"
                  >
                    <X className="size-3.5" />
                    {t.reject}
                  </button>
                  <button
                    type="button"
                    onClick={() => commit("accepted")}
                    className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-foreground px-3.5 text-[13px] font-medium text-background transition-opacity hover:opacity-90 active:scale-[0.96]"
                  >
                    <Check className="size-3.5" />
                    {t.accept}
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key={state}
                initial={reduced ? false : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? undefined : { opacity: 0, y: -4 }}
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                className="flex items-center justify-between gap-2"
              >
                <span
                  className={[
                    "inline-flex items-center gap-1.5 text-xs font-medium",
                    state === "accepted"
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-rose-600 dark:text-rose-400",
                  ].join(" ")}
                >
                  {state === "accepted" ? <Check className="size-3.5" /> : <X className="size-3.5" />}
                  {state === "accepted" ? t.accepted : t.rejected}
                </span>
                <button
                  type="button"
                  onClick={() => commit("pending")}
                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-background px-3.5 text-[13px] text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96]"
                >
                  <RotateCcw className="size-3.5" />
                  {t.undo}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
