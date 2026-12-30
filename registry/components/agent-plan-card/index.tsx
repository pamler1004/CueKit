"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion, type Transition } from "motion/react";
import { Check, ListChecks, Play, Plus, RotateCw, X } from "lucide-react";

export interface AgentPlanStep {
  id: string;
  title: string;
  /** Short tag naming the tool that runs the step, e.g. "bash". */
  tool?: string;
  /** Estimated duration label, e.g. "2s". Replaced by the measured value once run. */
  duration?: string;
  /** Unchecked steps are skipped when the plan runs. Defaults to true. */
  enabled?: boolean;
}

export type AgentPlanPhase = "draft" | "running" | "completed";

/** Built-in UI copy (visible text + assistive labels). Override every key to localize. */
export interface AgentPlanCardLabels {
  /** Muted sub-line prefix under the title, e.g. the author of the plan. */
  planMeta: string;
  stepCount: (count: number) => string;
  draft: string;
  running: string;
  completed: string;
  /** Prefix of the running status; followed by tabular "current/total". */
  runningStep: string;
  /** Prefix of the completed summary; followed by the tabular elapsed time. */
  doneIn: string;
  approve: string;
  reset: string;
  addStep: string;
  stepPlaceholder: string;
  removeStep: string;
  empty: string;
  checklist: string;
  status: {
    done: string;
    running: string;
    pending: string;
    skipped: string;
  };
}

export interface AgentPlanCardProps {
  /** Plan title, e.g. the task the agent is about to run. */
  title?: string;
  /** Controlled steps. Omit to let the card manage its own list. */
  steps?: readonly AgentPlanStep[];
  defaultSteps?: readonly AgentPlanStep[];
  onStepsChange?: (steps: AgentPlanStep[]) => void;
  /** Controlled phase. Omit to let the card manage its own phase. */
  phase?: AgentPlanPhase;
  defaultPhase?: AgentPlanPhase;
  onPhaseChange?: (phase: AgentPlanPhase) => void;
  onStepStart?: (step: AgentPlanStep, index: number) => void;
  onStepComplete?: (step: AgentPlanStep, index: number) => void;
  /** Simulated duration of each step while running. */
  stepDurationMs?: number;
  labels?: Partial<AgentPlanCardLabels>;
  className?: string;
}

const DEFAULT_LABELS: AgentPlanCardLabels = {
  planMeta: "Agent 计划",
  stepCount: (count) => `${count} 步`,
  draft: "草稿",
  running: "执行中",
  completed: "已完成",
  runningStep: "正在执行",
  doneIn: "耗时",
  approve: "批准并执行",
  reset: "重置计划",
  addStep: "添加步骤",
  stepPlaceholder: "输入步骤，回车确认",
  removeStep: "移除步骤",
  empty: "还没有步骤，先添加一条",
  checklist: "执行计划步骤",
  status: { done: "已完成", running: "执行中", pending: "等待执行", skipped: "已跳过" },
};

const ENTER: Transition = { duration: 0.24, ease: [0.22, 1, 0.36, 1] };
const EXIT: Transition = { duration: 0.15, ease: [0.4, 0, 1, 1] };
const NOTHING: Transition = { duration: 0 };

function isEnabled(step: AgentPlanStep) {
  return step.enabled !== false;
}

/** mm:ss.t at a fixed width, so the live clock never jitters. */
function formatElapsed(ms: number) {
  const total = Math.max(0, ms);
  const minutes = Math.floor(total / 60000);
  const seconds = Math.floor((total % 60000) / 1000);
  const tenths = Math.floor((total % 1000) / 100);
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}.${tenths}`;
}

const CHECKBOX_BASE =
  "flex size-4 shrink-0 items-center justify-center rounded-[5px] border transition-colors duration-150";
const CHECKBOX_ON = "border-foreground bg-foreground text-background";

export function AgentPlanCard({
  title,
  steps: controlledSteps,
  defaultSteps,
  onStepsChange,
  phase,
  defaultPhase = "draft",
  onPhaseChange,
  onStepStart,
  onStepComplete,
  stepDurationMs = 1600,
  labels,
  className = "",
}: AgentPlanCardProps) {
  const t: AgentPlanCardLabels = {
    ...DEFAULT_LABELS,
    ...labels,
    status: { ...DEFAULT_LABELS.status, ...labels?.status },
  };
  const [localSteps, setLocalSteps] = React.useState<readonly AgentPlanStep[]>(defaultSteps ?? []);
  const steps = controlledSteps ?? localSteps;
  const [localPhase, setLocalPhase] = React.useState<AgentPlanPhase>(defaultPhase);
  const currentPhase = phase ?? localPhase;
  const isDraft = currentPhase === "draft";
  const isRunning = currentPhase === "running";
  const isCompleted = currentPhase === "completed";

  const [cursor, setCursor] = React.useState(-1);
  const [elapsedMs, setElapsedMs] = React.useState(0);
  const [actualMs, setActualMs] = React.useState<Record<string, number>>({});
  const [adding, setAdding] = React.useState(false);
  const [draft, setDraft] = React.useState("");

  const barRef = React.useRef<HTMLSpanElement>(null);
  const addButtonRef = React.useRef<HTMLButtonElement>(null);
  const runStartRef = React.useRef<number | null>(null);
  const tenthsRef = React.useRef(-1);
  const stepSeq = React.useRef(0);
  const baseId = React.useId();
  const reduced = Boolean(useReducedMotion());

  // Latest-value refs keep the frame loop free of identity-sensitive dependencies.
  const stepsRef = React.useRef(steps);
  React.useEffect(() => {
    stepsRef.current = steps;
  }, [steps]);
  const callbacksRef = React.useRef({ onStepStart, onStepComplete });
  React.useEffect(() => {
    callbacksRef.current = { onStepStart, onStepComplete };
  }, [onStepStart, onStepComplete]);

  const setPhase = (next: AgentPlanPhase) => {
    if (next === currentPhase) return;
    if (phase === undefined) setLocalPhase(next);
    onPhaseChange?.(next);
  };

  const updateSteps = (next: AgentPlanStep[]) => {
    if (controlledSteps === undefined) setLocalSteps(next);
    onStepsChange?.(next);
  };

  // Phase transitions own the clock; running never mutates the step list itself.
  const seenPhase = React.useRef<AgentPlanPhase | null>(null);
  React.useEffect(() => {
    if (seenPhase.current === currentPhase) return;
    seenPhase.current = currentPhase;
    const bar = barRef.current;

    if (currentPhase === "running") {
      const first = stepsRef.current.findIndex(isEnabled);
      runStartRef.current = performance.now();
      tenthsRef.current = -1;
      setActualMs({});
      setElapsedMs(0);
      if (bar) bar.style.transform = "scaleX(0)";
      setCursor(first);
      if (first === -1) setPhase("completed");
      return;
    }

    if (currentPhase === "draft") {
      runStartRef.current = null;
      setActualMs({});
      setElapsedMs(0);
      if (bar) bar.style.transform = "scaleX(0)";
    } else if (bar) {
      bar.style.transform = "scaleX(1)";
    }
    setCursor(-1);
  }, [currentPhase]);

  // A single requestAnimationFrame loop drives the clock, the progress rail and step advancement.
  React.useEffect(() => {
    if (!isRunning || cursor < 0) return;
    const list = stepsRef.current;
    const step = list[cursor];
    if (!step) return;

    const duration = Math.max(0, stepDurationMs);
    const total = Math.max(1, list.length);
    const stepStart = performance.now();
    callbacksRef.current.onStepStart?.(step, cursor);

    let raf = 0;
    const tick = (now: number) => {
      const stepElapsed = now - stepStart;
      const runElapsed = now - (runStartRef.current ?? stepStart);

      // React re-renders at most ten times a second; the rail is painted directly.
      const tenths = Math.floor(runElapsed / 100);
      if (tenths !== tenthsRef.current) {
        tenthsRef.current = tenths;
        setElapsedMs(tenths * 100);
      }
      if (barRef.current) {
        const progress = duration > 0 ? Math.min(1, stepElapsed / duration) : 1;
        const ratio = Math.min(1, (cursor + progress) / total);
        barRef.current.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }

      if (stepElapsed >= duration) {
        callbacksRef.current.onStepComplete?.(step, cursor);
        setActualMs((prev) => ({ ...prev, [step.id]: stepElapsed }));
        const next = list.findIndex((item, index) => index > cursor && isEnabled(item));
        if (next === -1) {
          runStartRef.current = null;
          setElapsedMs(Math.round(runElapsed));
          setCursor(-1);
          setPhase("completed");
          return;
        }
        setCursor(next);
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(raf);
  }, [isRunning, cursor, stepDurationMs]);

  const toggleStep = (id: string) => {
    if (!isDraft) return;
    updateSteps(stepsRef.current.map((step) => (step.id === id ? { ...step, enabled: !isEnabled(step) } : step)));
  };

  const removeStep = (id: string) => {
    if (!isDraft) return;
    updateSteps(stepsRef.current.filter((step) => step.id !== id));
  };

  const commitDraft = () => {
    const text = draft.trim();
    if (!text) return;
    stepSeq.current += 1;
    updateSteps([...stepsRef.current, { id: `${baseId}-${stepSeq.current}`, title: text, enabled: true }]);
    setDraft("");
  };

  const closeAdding = (restoreFocus: boolean) => {
    commitDraft();
    setDraft("");
    setAdding(false);
    if (restoreFocus) addButtonRef.current?.focus({ preventScroll: true });
  };

  const enabledTotal = steps.filter(isEnabled).length;
  const enabledOrdinal = steps.slice(0, cursor + 1).filter(isEnabled).length;
  const elapsedLabel = formatElapsed(elapsedMs);

  const phasePill = isDraft
    ? { text: t.draft, className: "bg-muted text-muted-foreground" }
    : isRunning
      ? { text: t.running, className: "bg-sky-500/10 text-sky-700 dark:text-sky-400" }
      : { text: t.completed, className: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400" };

  return (
    <div
      className={[
        "relative w-full max-w-md overflow-hidden rounded-2xl border border-border/70 bg-card text-card-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)]",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {/* Progress rail: transform-only, written straight from the frame loop. */}
      <span
        ref={barRef}
        aria-hidden="true"
        className={[
          "absolute inset-x-0 top-0 h-0.5 origin-left bg-foreground/70",
          isDraft ? "opacity-0" : "opacity-100",
          reduced ? "" : "transition-opacity duration-200",
        ]
          .filter(Boolean)
          .join(" ")}
        style={{ transform: "scaleX(0)" }}
      />

      <div className="flex items-center gap-2.5 px-3 pt-3 pb-2.5">
        <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground/80">
          <ListChecks className="size-3.5" />
        </span>
        <span className="min-w-0 flex-1">
          {title && <span className="block truncate text-[13px] leading-4 font-medium text-foreground">{title}</span>}
          <span className="block truncate text-[11px] leading-4 text-muted-foreground">
            {t.planMeta} · <span className="font-mono tabular-nums">{t.stepCount(steps.length)}</span>
          </span>
        </span>
        <div className="grid shrink-0">
          <AnimatePresence initial={false}>
            <motion.span
              key={currentPhase}
              initial={reduced ? false : { opacity: 0 }}
              animate={{ opacity: 1, transition: ENTER }}
              exit={{ opacity: 0, transition: reduced ? NOTHING : EXIT }}
              className={[
                "col-start-1 row-start-1 inline-flex h-5 items-center gap-1.5 rounded-full px-2 text-[11px] font-medium leading-none whitespace-nowrap",
                phasePill.className,
              ].join(" ")}
            >
              {isRunning && (
                <motion.span
                  aria-hidden="true"
                  className="size-1.5 rounded-full bg-current"
                  animate={reduced ? undefined : { opacity: [1, 0.35, 1] }}
                  transition={reduced ? undefined : { duration: 1.1, repeat: Infinity, ease: "easeInOut" }}
                />
              )}
              {phasePill.text}
            </motion.span>
          </AnimatePresence>
        </div>
      </div>

      <ul className="mx-3 m-0 list-none rounded-xl bg-muted/45 p-1" aria-label={t.checklist}>
        <AnimatePresence initial={false}>
          {steps.map((step, index) => {
            const enabled = isEnabled(step);
            const done = enabled && (isCompleted || (isRunning && index < cursor));
            const active = isRunning && index === cursor;
            const skipped = !isDraft && !enabled;
            const measured = actualMs[step.id];
            const statusText = done ? t.status.done : active ? t.status.running : skipped ? t.status.skipped : t.status.pending;
            const titleClass = skipped
              ? "text-muted-foreground/70"
              : done
                ? "text-foreground/70"
                : isDraft && !enabled
                  ? "text-muted-foreground"
                  : "text-foreground";

            return (
              <motion.li
                key={step.id}
                layout={reduced ? false : "position"}
                initial={reduced ? false : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0, transition: ENTER }}
                exit={{ opacity: 0, height: 0, paddingBottom: 0, transition: reduced ? NOTHING : EXIT }}
                className="mb-1.5 overflow-hidden"
                aria-current={active ? "step" : undefined}
              >
                <div className="group flex h-9 items-center gap-2 rounded-lg px-1.5">
                  {isDraft ? (
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={enabled}
                      aria-label={`${t.checklist}: ${step.title}`}
                      onClick={() => toggleStep(step.id)}
                      className={[
                        "group/check -m-1.5 grid size-7 shrink-0 cursor-pointer place-items-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1",
                      ].join(" ")}
                    >
                      <span aria-hidden="true" className={[CHECKBOX_BASE, enabled ? CHECKBOX_ON : "border-border bg-card group-hover/check:border-muted-foreground/60"].join(" ")}>
                        {enabled && <Check className="size-3 stroke-[3]" />}
                      </span>
                    </button>
                  ) : (
                    <span aria-hidden="true" className={[CHECKBOX_BASE, enabled ? CHECKBOX_ON : "border-border bg-transparent"].join(" ")}>
                      {enabled && <Check className="size-3 stroke-[3]" />}
                    </span>
                  )}

                  <span aria-hidden="true" className="flex w-4 shrink-0 justify-center font-mono text-[11px] leading-none text-muted-foreground tabular-nums">
                    {done ? (
                      <Check className="size-3.5 stroke-[2.5] text-emerald-600 dark:text-emerald-400" />
                    ) : active ? (
                      <span className="relative flex size-3.5 items-center justify-center">
                        {!reduced && (
                          <motion.span
                            className="absolute size-3 rounded-full bg-sky-500/40"
                            initial={{ scale: 1, opacity: 0.8 }}
                            animate={{ scale: 2, opacity: 0 }}
                            transition={{ duration: 1, repeat: Infinity, ease: "easeOut" }}
                          />
                        )}
                        <span className="size-1.5 rounded-full bg-sky-600 dark:bg-sky-400" />
                      </span>
                    ) : (
                      String(index + 1).padStart(2, "0")
                    )}
                  </span>

                  <span className={["min-w-0 flex-1 truncate text-[13px]", titleClass].join(" ")}>
                    {!isDraft && <span className="sr-only">{statusText}. </span>}
                    {step.title}
                  </span>

                  {(step.tool || step.duration || measured !== undefined) && (
                    <span className="flex shrink-0 items-center gap-1.5 font-mono text-[11px] leading-none text-muted-foreground tabular-nums">
                      {step.tool && <span className="rounded-md bg-background/70 px-1.5 py-0.5">{step.tool}</span>}
                      <span className={measured !== undefined ? "text-foreground/75" : ""}>
                        {measured !== undefined ? `${(measured / 1000).toFixed(1)}s` : step.duration}
                      </span>
                    </span>
                  )}

                  {isDraft && (
                    <button
                      type="button"
                      aria-label={`${t.removeStep}: ${step.title}`}
                      onClick={() => removeStep(step.id)}
                      className="-mr-1 flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-[opacity,background-color,color] duration-150 hover:bg-card hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96] [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:focus-visible:opacity-100"
                    >
                      <X className="size-3.5" />
                    </button>
                  )}
                </div>
              </motion.li>
            );
          })}

          {adding && (
            <motion.li
              key="adding"
              initial={reduced ? false : { height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1, transition: reduced ? NOTHING : { duration: 0.22, ease: [0.22, 1, 0.36, 1] } }}
              exit={{ height: 0, opacity: 0, transition: reduced ? NOTHING : EXIT }}
              className="overflow-hidden"
            >
              <input
                autoFocus
                value={draft}
                aria-label={t.addStep}
                placeholder={t.stepPlaceholder}
                onChange={(event) => setDraft(event.target.value)}
                onBlur={() => closeAdding(false)}
                onKeyDown={(event) => {
                  if (event.nativeEvent.isComposing) return;
                  if (event.key === "Enter") {
                    event.preventDefault();
                    commitDraft();
                  } else if (event.key === "Escape") {
                    event.preventDefault();
                    event.stopPropagation();
                    setDraft("");
                    closeAdding(true);
                  }
                }}
                className="h-9 w-full rounded-lg bg-transparent px-2 text-[13px] text-foreground outline-none placeholder:text-muted-foreground"
              />
            </motion.li>
          )}

          {steps.length === 0 && !adding && (
            <motion.li
              key="empty"
              initial={reduced ? false : { opacity: 0 }}
              animate={{ opacity: 1, transition: ENTER }}
              exit={{ opacity: 0, transition: reduced ? NOTHING : EXIT }}
              className="px-2 py-1.5 text-[12.5px] text-muted-foreground"
            >
              {t.empty}
            </motion.li>
          )}
        </AnimatePresence>
      </ul>

      <div className="grid px-3 pt-2.5 pb-3">
        <AnimatePresence initial={false}>
          {isDraft ? (
            <motion.div
              key="footer-draft"
              initial={reduced ? false : { opacity: 0 }}
              animate={{ opacity: 1, transition: ENTER }}
              exit={{ opacity: 0, transition: reduced ? NOTHING : EXIT }}
              className="col-start-1 row-start-1 flex h-8 items-center justify-between gap-2"
            >
              <button
                ref={addButtonRef}
                type="button"
                onClick={() => setAdding(true)}
                className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-[13px] text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96]"
              >
                <Plus className="size-3.5" />
                {t.addStep}
              </button>
              <button
                type="button"
                disabled={enabledTotal === 0}
                onClick={() => setPhase("running")}
                className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-foreground pr-3.5 pl-3 text-[13px] font-medium text-background transition-[background-color,transform] duration-150 hover:bg-foreground/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card active:scale-[0.96] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-foreground"
              >
                <Play className="size-3.5 fill-current" />
                {t.approve}
              </button>
            </motion.div>
          ) : isRunning ? (
            <motion.div
              key="footer-running"
              role="status"
              initial={reduced ? false : { opacity: 0 }}
              animate={{ opacity: 1, transition: ENTER }}
              exit={{ opacity: 0, transition: reduced ? NOTHING : EXIT }}
              className="col-start-1 row-start-1 flex h-8 items-center justify-between gap-3 px-3.5"
            >
              <span className="flex min-w-0 items-center gap-2 text-[12.5px] text-muted-foreground">
                <span className="relative flex size-2 shrink-0 items-center justify-center">
                  {!reduced && (
                    <motion.span
                      aria-hidden="true"
                      className="absolute size-2 rounded-full bg-sky-500/40"
                      initial={{ scale: 1, opacity: 0.8 }}
                      animate={{ scale: 2.2, opacity: 0 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "easeOut" }}
                    />
                  )}
                  <span className="size-1.5 rounded-full bg-sky-600 dark:bg-sky-400" />
                </span>
                <span className="truncate">
                  {t.runningStep}{" "}
                  <span className="font-mono text-foreground tabular-nums">
                    {enabledOrdinal}/{enabledTotal}
                  </span>
                </span>
              </span>
              <span aria-hidden="true" className="shrink-0 font-mono text-[12px] text-foreground tabular-nums">
                {elapsedLabel}
              </span>
            </motion.div>
          ) : (
            <motion.div
              key="footer-done"
              initial={reduced ? false : { opacity: 0 }}
              animate={{ opacity: 1, transition: ENTER }}
              exit={{ opacity: 0, transition: reduced ? NOTHING : EXIT }}
              className="col-start-1 row-start-1 flex h-8 items-center justify-between gap-2"
            >
              <span className="min-w-0 truncate text-[12.5px] text-muted-foreground">
                {t.doneIn} <span className="font-mono text-foreground tabular-nums">{elapsedLabel}</span>
                <span className="mx-1.5 opacity-50">·</span>
                <span className="font-mono tabular-nums">{t.stepCount(enabledTotal)}</span>
              </span>
              <button
                type="button"
                onClick={() => setPhase("draft")}
                className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-[13px] text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96]"
              >
                <RotateCw className="size-3.5" />
                {t.reset}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
