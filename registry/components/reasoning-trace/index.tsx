"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Brain, Check, ChevronDown, Circle } from "lucide-react";

export interface ReasoningStep {
  id: string;
  title: string;
  detail?: string;
  status: "pending" | "active" | "done";
  duration?: string;
}

/** Built-in heading copy. `streaming` receives (finishedSteps, totalSteps). */
export interface ReasoningTraceLabels {
  streaming: (doneCount: number, total: number) => string;
  done: (total: number) => string;
}

export interface ReasoningTraceProps {
  steps: ReasoningStep[];
  status?: "streaming" | "done";
  durationSeconds?: number;
  title?: string;
  /** Overrides the built-in (Chinese) heading copy. `title` replaces the heading entirely. */
  labels?: Partial<ReasoningTraceLabels>;
  defaultOpen?: boolean;
  className?: string;
}

const defaultLabels: ReasoningTraceLabels = {
  streaming: (doneCount, total) => `正在推理 (${doneCount}/${total})`,
  done: (total) => `已完成思考 · ${total} 个步骤`,
};

export function ReasoningTrace({
  steps,
  status = "done",
  durationSeconds,
  title,
  labels,
  defaultOpen = true,
  className = "",
}: ReasoningTraceProps) {
  const [open, setOpen] = React.useState(defaultOpen);
  const reduced = Boolean(useReducedMotion());
  const streaming = status === "streaming";
  const doneCount = steps.filter((s) => s.status === "done").length;

  const heading =
    title ??
    (streaming
      ? (labels?.streaming ?? defaultLabels.streaming)(doneCount, steps.length)
      : (labels?.done ?? defaultLabels.done)(steps.length));

  return (
    <div
      className={[
        "w-full max-w-md overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-[0_1px_2px_rgba(0,0,0,0.03)]",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
      >
        <span className="flex min-w-0 items-center gap-2.5">
          <span className="relative flex size-6 shrink-0 items-center justify-center rounded-lg border border-border/80 bg-muted/60">
            <Brain className="size-3.5 text-foreground/80" />
            {streaming && (
              <span
                className={[
                  "absolute -right-0.5 -top-0.5 size-2 rounded-full bg-foreground",
                  reduced ? "" : "animate-ping",
                ].join(" ")}
              />
            )}
          </span>
          <span
            className={[
              "truncate text-[13px] font-medium tabular-nums",
              streaming ? "cuekit-text-shimmer" : "text-foreground",
            ].join(" ")}
          >
            {heading}
          </span>
        </span>

        <span className="flex shrink-0 items-center gap-2 text-xs leading-none text-muted-foreground">
          {typeof durationSeconds === "number" && (
            <span className="inline-flex items-center font-mono text-[12px] leading-none tabular-nums">
              {durationSeconds.toFixed(1)}s
            </span>
          )}
          <ChevronDown
            className={[
              "size-4 transition-transform duration-200 ease-out",
              open ? "rotate-180" : "",
            ].join(" ")}
          />
        </span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="trace-body"
            initial={reduced ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={reduced ? undefined : { height: 0, opacity: 0 }}
            transition={reduced ? { duration: 0 } : { duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-border/70"
          >
            <ol className="space-y-3 px-4 py-3.5">
              {steps.map((step, index) => {
                const isLast = index === steps.length - 1;
                return (
                  <motion.li
                    key={step.id}
                    initial={reduced ? false : { opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.22, delay: reduced ? 0 : index * 0.04 }}
                    className="relative flex gap-3"
                  >
                    {!isLast && (
                      <span
                        aria-hidden="true"
                        className="absolute left-[9px] top-5 bottom-[-14px] w-px bg-border"
                      />
                    )}

                    <span className="relative z-10 mt-0.5 flex size-[18px] shrink-0 items-center justify-center rounded-full bg-card">
                      {step.status === "done" ? (
                        <span className="flex size-4 items-center justify-center rounded-full bg-foreground text-background">
                          <Check className="size-2.5 stroke-[2.8]" />
                        </span>
                      ) : step.status === "active" ? (
                        <span className="relative flex size-4 items-center justify-center">
                          {!reduced && (
                            <span className="absolute inset-0 rounded-full bg-foreground/20 animate-ping" />
                          )}
                          <span className="size-2 rounded-full bg-foreground" />
                        </span>
                      ) : (
                        <Circle className="size-3.5 text-muted-foreground/40" />
                      )}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <span
                          className={[
                            "text-[13px] leading-snug",
                            step.status === "active"
                              ? "font-medium text-foreground"
                              : step.status === "done"
                                ? "text-foreground/90"
                                : "text-muted-foreground",
                          ].join(" ")}
                        >
                          {step.title}
                        </span>
                        {step.duration && (
                          <span className="inline-flex shrink-0 items-center leading-none font-mono text-[11px] tabular-nums text-muted-foreground">
                            {step.duration}
                          </span>
                        )}
                      </div>
                      {step.detail && (
                        <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                          {step.detail}
                        </p>
                      )}
                    </div>
                  </motion.li>
                );
              })}
            </ol>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
