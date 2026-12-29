"use client";

import * as React from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";

export interface StepProgressStep {
  label: React.ReactNode;
  description?: React.ReactNode;
}

export interface StepProgressRailLabels {
  rail: string;
  /** Accessible name of each step */
  step: (index: number, total: number, label: React.ReactNode, state: "done" | "current" | "upcoming") => string;
  /** Polite announcement when the current step changes */
  progress: (index: number, total: number) => string;
}

export interface StepProgressRailProps {
  steps: StepProgressStep[];
  /** Controlled current step (0-based). Pass `steps.length` for an all-complete rail */
  currentStep?: number;
  defaultStep?: number;
  onStepChange?: (step: number) => void;
  /** Also allow jumping to steps ahead of the cursor */
  allowForward?: boolean;
  labels?: Partial<StepProgressRailLabels>;
  ariaLabel?: string;
  className?: string;
}

const DEFAULT_LABELS: StepProgressRailLabels = {
  rail: "步骤进度",
  step: (index, total, label, state) =>
    `第 ${index + 1} 步，共 ${total} 步：${label}${state === "done" ? "（已完成）" : state === "current" ? "（当前）" : ""}`,
  progress: (index, total) => `第 ${Math.min(index + 1, total)} 步，共 ${total} 步`,
};

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];
const NODE_SIZE = 32;
const NODE_RADIUS = NODE_SIZE / 2;
const CONNECTOR_GAP = 22;

export function StepProgressRail({
  steps,
  currentStep,
  defaultStep = 0,
  onStepChange,
  allowForward = false,
  className = "",
  ariaLabel,
  labels,
}: StepProgressRailProps) {
  const text = { ...DEFAULT_LABELS, ...labels };
  const reduced = Boolean(useReducedMotion());
  const total = steps.length;

  const clampStep = (value: number) => Math.min(total, Math.max(0, Math.round(value)));
  const [uncontrolled, setUncontrolled] = React.useState(clampStep(defaultStep));
  const isControlled = currentStep !== undefined;
  const current = clampStep(isControlled ? currentStep : uncontrolled);

  // Travel direction + origin, kept for the connector stagger.
  const travel = React.useRef({ from: current, to: current, ready: false });
  if (travel.current.to !== current) {
    travel.current = { from: travel.current.to, to: current, ready: travel.current.ready };
  }
  const { from, to } = travel.current;

  const rootRef = React.useRef<HTMLOListElement | null>(null);
  const inView = useInView(rootRef, { amount: 0.2 });
  const buttonRefs = React.useRef<Array<HTMLButtonElement | null>>([]);

  React.useEffect(() => {
    travel.current.ready = true;
  }, []);

  const connectorDelay = (index: number) => {
    if (!travel.current.ready) return 0;
    if (to > from && index >= from) return Math.min((index - from) * 0.06, 0.3);
    if (to < from && index >= to) return Math.min((from - 1 - index) * 0.06, 0.3);
    return 0;
  };

  const goTo = (step: number) => {
    if (step === current) return;
    if (!isControlled) setUncontrolled(step);
    onStepChange?.(step);
  };

  const isClickable = (index: number) => index < current || (allowForward && index !== current);
  const stateOf = (index: number): "done" | "current" | "upcoming" =>
    index < current ? "done" : index === current ? "current" : "upcoming";

  const handleKeyDown = (event: React.KeyboardEvent, index: number) => {
    const enabled = steps.map((_, i) => (isClickable(i) || i === current ? i : -1)).filter((i) => i >= 0);
    const position = enabled.indexOf(index);
    let next: number | null = null;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = enabled[(position + 1) % enabled.length];
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp")
      next = enabled[(position - 1 + enabled.length) % enabled.length];
    else if (event.key === "Home") next = enabled[0];
    else if (event.key === "End") next = enabled[enabled.length - 1];
    if (next === null) return;
    event.preventDefault();
    if (isClickable(next)) goTo(next);
    buttonRefs.current[next]?.focus();
  };

  const connectorTransition = (index: number) =>
    reduced
      ? { duration: 0 }
      : { duration: 0.34, ease: EASE_OUT, delay: connectorDelay(index) };

  const currentIndex = Math.min(current, total - 1);

  return (
    <div className={["flex min-w-0 flex-col gap-3", className].filter(Boolean).join(" ")}>
      <ol ref={rootRef} aria-label={ariaLabel ?? text.rail} className="flex items-start">
        {steps.map((step, index) => {
          const state = stateOf(index);
          const clickable = isClickable(index);
          const active = state === "current";
          const focusable = clickable || active;
          return (
            <li key={index} className="relative flex min-w-0 flex-1 flex-col items-center">
              {index < total - 1 && (
                <div
                  aria-hidden="true"
                  style={{
                    top: NODE_RADIUS - 1,
                    left: `calc(50% + ${CONNECTOR_GAP}px)`,
                    right: `calc(-50% + ${CONNECTOR_GAP}px)`,
                  }}
                  className="absolute h-0.5 rounded-full bg-border"
                >
                  <motion.div
                    initial={false}
                    animate={{ scaleX: index < current ? 1 : 0 }}
                    transition={connectorTransition(index)}
                    style={{ originX: 0 }}
                    className="absolute inset-0 rounded-full bg-foreground"
                  />
                </div>
              )}

              <button
                ref={(node) => {
                  buttonRefs.current[index] = node;
                }}
                type="button"
                disabled={!focusable}
                tabIndex={focusable ? 0 : -1}
                aria-current={active ? "step" : undefined}
                aria-label={text.step(index, total, step.label, state)}
                onClick={() => clickable && goTo(index)}
                onKeyDown={(event) => handleKeyDown(event, index)}
                className="group flex min-w-0 cursor-pointer flex-col items-center gap-2 rounded-xl px-1 pb-1 pt-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default"
              >
                <span className="relative flex items-center justify-center" style={{ width: NODE_SIZE, height: NODE_SIZE }}>
                  {/* Breathing ring: idles only while the rail is on screen and motion is allowed */}
                  {active && inView && !reduced && (
                    <motion.span
                      aria-hidden="true"
                      initial={{ scale: 1, opacity: 0.75 }}
                      animate={{ scale: 1.9, opacity: 0 }}
                      transition={{ duration: 1.8, ease: "easeOut", repeat: Infinity, repeatDelay: 0.25 }}
                      className="absolute inset-[-1px] rounded-full border border-foreground/60"
                    />
                  )}
                  <span
                    className={[
                      "relative flex size-8 items-center justify-center rounded-full font-mono text-[13px] tabular-nums transition-colors duration-200",
                      state === "done" && "bg-foreground text-background",
                      state === "current" && "border-[1.5px] border-foreground bg-card text-foreground",
                      state === "upcoming" && "border border-border bg-card text-muted-foreground",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                  >
                    <AnimatePresence mode="popLayout" initial={false}>
                      {state === "done" ? (
                        <motion.span
                          key="check"
                          initial={travel.current.ready && !reduced ? { opacity: 0, scale: 0.5 } : false}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.5, transition: { duration: 0.1 } }}
                          transition={{ type: "spring", stiffness: 520, damping: 30 }}
                          className="flex"
                        >
                          <svg viewBox="0 0 16 16" className="size-4" aria-hidden="true">
                            <motion.path
                              d="M4.5 8.5l2.4 2.4L11.5 5.5"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth={1.8}
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              initial={travel.current.ready && !reduced ? { pathLength: 0 } : false}
                              animate={{ pathLength: 1 }}
                              transition={{ duration: 0.28, ease: EASE_OUT, delay: 0.04 }}
                            />
                          </svg>
                        </motion.span>
                      ) : (
                        <motion.span
                          key="number"
                          initial={travel.current.ready && !reduced ? { opacity: 0, scale: 0.6 } : false}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.6, transition: { duration: 0.1 } }}
                          transition={{ duration: 0.16, ease: EASE_OUT }}
                          className="flex"
                        >
                          {index + 1}
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </span>
                </span>
                <span
                  className={[
                    "line-clamp-2 w-full text-center text-[13px] leading-snug transition-colors duration-200",
                    state === "upcoming" ? "text-muted-foreground" : "text-foreground",
                    active && "font-medium",
                    state === "done" && "group-hover:underline",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                >
                  {step.label}
                  {step.description && (
                    <span className="mt-0.5 block text-xs leading-snug text-muted-foreground">{step.description}</span>
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      <p className="sr-only" aria-live="polite">{text.progress(currentIndex, total)}</p>
    </div>
  );
}

export default StepProgressRail;
