"use client";

import { Check, ChevronDown, Circle, Minus, X } from "lucide-react";
import { AnimatePresence, motion, useIsPresent } from "motion/react";
import { useEffect, useId, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";

export type AgentStepStatus = "pending" | "running" | "completed" | "failed";

export interface AgentTask {
  id: string;
  title: string;
  status: AgentStepStatus;
  latencyMs?: number;
}

export interface AgentStep extends AgentTask {
  branches?: readonly AgentTask[];
}

export interface AgentTimelineProps {
  steps: readonly AgentStep[];
  value?: readonly string[];
  defaultValue?: readonly string[];
  onValueChange?: (expandedStepIds: readonly string[]) => void;
  label?: string;
  statusLabels?: Partial<Record<AgentStepStatus, string>>;
  formatBranchCount?: (count: number) => string;
}

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function subscribeToMotionPreference(notify: () => void) {
  const media = window.matchMedia(REDUCED_MOTION);
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
}

const motionIsReduced = () => window.matchMedia(REDUCED_MOTION).matches;
const serverMotionIsReduced = () => true;

const DEFAULT_STATUS = {
  pending: "Pending",
  running: "Running",
  completed: "Completed",
  failed: "Failed",
};

function StepMarker({ status, pulse, nested = false }: { status: AgentStepStatus; pulse: boolean; nested?: boolean }) {
  const Icon = status === "completed" ? Check : status === "failed" ? X : status === "running" ? Circle : Minus;
  const color = status === "completed" ? "border-emerald-700/25 text-emerald-700 dark:border-emerald-400/30 dark:text-emerald-400"
    : status === "failed" ? "border-rose-700/25 text-rose-700 dark:border-rose-400/30 dark:text-rose-400"
    : status === "running" ? "border-sky-700/35 text-sky-700 dark:border-sky-400/40 dark:text-sky-400"
    : "border-border text-muted-foreground";

  return (
    <span aria-hidden="true" className={`relative z-10 grid shrink-0 place-items-center rounded-full border bg-card ${nested ? "size-4" : "size-[18px]"} ${color}`}>
      {status === "running" && pulse && (
        <span className="pointer-events-none absolute -inset-px rounded-full border border-current motion-safe:animate-[ping_1.65s_cubic-bezier(0.22,1,0.36,1)_infinite]" />
      )}
      <Icon className={status === "running" ? "size-[6px] fill-current" : "size-2.5"} strokeWidth={2.5} />
    </span>
  );
}

function Latency({ ms }: { ms?: number }) {
  if (ms === undefined || !Number.isFinite(ms) || ms < 0) return null;
  return <span className="shrink-0 whitespace-nowrap font-mono text-[11px] tabular-nums text-muted-foreground">{Math.round(ms)} ms</span>;
}

function BranchList({
  branches, id, statusLabels, pulse, reduced,
}: {
  branches: readonly AgentTask[];
  id: string;
  statusLabels: Record<AgentStepStatus, string>;
  pulse: boolean;
  reduced: boolean;
}) {
  const present = useIsPresent();

  return (
    <motion.div
      id={id}
      aria-hidden={!present}
      inert={!present}
      initial={reduced ? false : { height: 0, opacity: 0 }}
      animate={{ height: "auto", opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      transition={{ duration: reduced ? 0 : present ? 0.23 : 0.15, ease: present ? [0.22, 1, 0.36, 1] : [0.4, 0, 1, 1] }}
      className="overflow-hidden"
    >
      <ul role="list" className="ml-9 mr-3 pb-2">
        {branches.map((branch) => (
          <li key={branch.id} className="group relative flex min-h-8 items-center gap-2 pl-3">
            <span aria-hidden="true" className="absolute inset-y-0 left-0 w-px bg-border group-last:bottom-1/2" />
            <span aria-hidden="true" className="absolute left-0 top-1/2 h-px w-3 bg-border" />
            <StepMarker status={branch.status} pulse={pulse} nested />
            <span className="min-w-0 flex-1 text-[12px] leading-4 text-muted-foreground [overflow-wrap:anywhere]">
              <span className="sr-only">{statusLabels[branch.status]}. </span>{branch.title}
            </span>
            <Latency ms={branch.latencyMs} />
          </li>
        ))}
      </ul>
    </motion.div>
  );
}

export function AgentTimeline({
  steps,
  value,
  defaultValue = [],
  onValueChange,
  label = "Agent execution",
  statusLabels: overrides,
  formatBranchCount = (count) => `${count} parallel ${count === 1 ? "task" : "tasks"}`,
}: AgentTimelineProps) {
  const [localExpanded, setLocalExpanded] = useState(defaultValue);
  const [inView, setInView] = useState(false);
  const reduced = useSyncExternalStore(subscribeToMotionPreference, motionIsReduced, serverMotionIsReduced);
  const id = useId();
  const root = useRef<HTMLElement>(null);
  const expanded = value ?? localExpanded;
  const statusLabels = { ...DEFAULT_STATUS, ...overrides };
  const activeStep = steps.find((step) => step.status === "running");
  const pulse = inView && !reduced;
  const hasSteps = steps.length > 0;

  useEffect(() => {
    if (reduced || !root.current) return;
    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(root.current);
    return () => observer.disconnect();
  }, [hasSteps, reduced]);

  function changeStep(stepId: string, isOpen: boolean) {
    const next = isOpen ? [...expanded, stepId] : expanded.filter((item) => item !== stepId);
    if (value === undefined) setLocalExpanded(next);
    onValueChange?.(next);
  }

  function navigate(event: KeyboardEvent<HTMLButtonElement>, stepId: string, isOpen: boolean) {
    const key = event.key;
    if (key === "Escape" && isOpen) {
      event.preventDefault();
      event.stopPropagation();
      changeStep(stepId, false);
      return;
    }
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(key)) return;
    const disclosures = Array.from(root.current?.querySelectorAll<HTMLButtonElement>("[data-step-disclosure]") ?? []);
    if (disclosures.length <= 1) return;
    const index = disclosures.indexOf(event.currentTarget);
    const next = key === "Home" ? 0 : key === "End" ? disclosures.length - 1
      : (index + (key === "ArrowDown" ? 1 : -1) + disclosures.length) % disclosures.length;
    event.preventDefault();
    disclosures[next]?.focus();
  }

  if (!hasSteps) return null;

  return (
    <section ref={root} aria-label={label} className="w-full rounded-2xl border border-border bg-card px-2.5 py-3 text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
      <h3 className="px-2.5 pb-2 text-[13px] font-medium text-foreground">{label}</h3>
      <ol role="list">
        {steps.map((step, index) => {
          const branchId = `${id}-branches-${index}`;
          const isOpen = expanded.includes(step.id);
          const branchCount = step.branches?.length ?? 0;
          const rowClass = "relative flex min-h-11 w-full items-center gap-2.5 px-3.5 py-1.5 text-start";
          const details = (
            <>
              <StepMarker status={step.status} pulse={pulse} />
              <span className="min-w-0 flex-1">
                <span className="sr-only">{statusLabels[step.status]}. </span>
                <span className={`block text-[13px] leading-4 [overflow-wrap:anywhere] ${step.status === "pending" ? "text-muted-foreground" : "text-foreground"}`}>{step.title}</span>
                {branchCount > 0 && (
                  <span className="mt-0.5 block font-mono text-[11px] leading-4 tabular-nums text-muted-foreground">{formatBranchCount(branchCount)}</span>
                )}
              </span>
              <Latency ms={step.latencyMs} />
            </>
          );
          return (
            <li key={step.id} className="relative" aria-current={step.status === "running" ? "step" : undefined}>
              {index > 0 && <span aria-hidden="true" className="absolute left-[22.5px] top-0 h-[22px] w-px bg-border" />}
              {index < steps.length - 1 && <span aria-hidden="true" className="absolute bottom-0 left-[22.5px] top-[22px] w-px bg-border" />}
              {branchCount > 0 ? (
                <button
                  type="button"
                  data-step-disclosure
                  aria-expanded={isOpen}
                  aria-controls={isOpen ? branchId : undefined}
                  onClick={() => changeStep(step.id, !isOpen)}
                  onKeyDown={(event) => navigate(event, step.id, isOpen)}
                  className={`${rowClass} rounded-lg outline-none hover:bg-muted hover:ring-1 hover:ring-inset hover:ring-border/70 focus-visible:z-20 focus-visible:ring-2 focus-visible:ring-ring motion-safe:transition-transform motion-safe:duration-150 motion-safe:active:scale-[0.96] ${isOpen ? "bg-muted ring-1 ring-inset ring-border/70" : ""}`}
                >
                  {details}
                  <ChevronDown aria-hidden="true" className={`size-3.5 shrink-0 text-muted-foreground motion-safe:transition-transform motion-safe:duration-200 ${isOpen ? "rotate-180" : ""}`} />
                </button>
              ) : <div className={rowClass}>{details}<span aria-hidden="true" className="size-3.5 shrink-0" /></div>}
              <AnimatePresence initial={false}>
                {isOpen && step.branches && branchCount > 0 && (
                  <BranchList key={branchId} id={branchId} branches={step.branches} statusLabels={statusLabels} pulse={pulse} reduced={reduced} />
                )}
              </AnimatePresence>
            </li>
          );
        })}
      </ol>
      <span role="status" className="sr-only">{activeStep ? `${statusLabels.running}. ${activeStep.title}` : ""}</span>
    </section>
  );
}
