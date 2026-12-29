import * as React from "react";
import { RotateCcw } from "lucide-react";
import { ReasoningTrace, type ReasoningStep } from "./index";

interface SampleStep {
  title: string;
  detail: string;
  /** Real step duration in ms; also drives the stopwatch and the per-row label. */
  durationMs: number;
}

interface DemoCopy {
  steps: SampleStep[];
  streaming: (done: number, total: number) => string;
  done: (total: number) => string;
  replay: string;
}

const COPY: Record<"zh" | "en", DemoCopy> = {
  zh: {
    steps: [
      { title: "识别目标项目技术栈", detail: "检测到 React 19、Tailwind CSS v4 与 Lucide", durationMs: 300 },
      { title: "检索 CueKit 静态索引", detail: "按用途词「思考反馈」命中 3 个候选组件", durationMs: 500 },
      { title: "核对 SHA-256 并写入源码", detail: "校验通过，保留项目现有语义化色板", durationMs: 600 },
    ],
    streaming: (done, total) => `正在推理 (${done}/${total})`,
    done: (total) => `已完成思考 · ${total} 个步骤`,
    replay: "重播推理过程",
  },
  en: {
    steps: [
      { title: "Identify the target stack", detail: "Detected React 19, Tailwind CSS v4 and Lucide", durationMs: 300 },
      { title: "Search the CueKit index", detail: "Matched 3 candidate components for “thinking feedback”", durationMs: 500 },
      { title: "Verify SHA-256 and write the source", detail: "Checksum passed; kept the project's semantic palette", durationMs: 600 },
    ],
    streaming: (done, total) => `Reasoning (${done}/${total})`,
    done: (total) => `Thought for ${total} steps`,
    replay: "Replay reasoning",
  },
};

/** Each step is replayed on a slower clock so the trace stays readable. */
const STEP_PLAY_MS = 1100;

export default function ReasoningTraceDemo({
  compact = false,
  locale = "zh",
}: {
  compact?: boolean;
  locale?: "zh" | "en";
}) {
  const copy = COPY[locale];
  const steps = copy.steps;
  const totalMs = steps.length * STEP_PLAY_MS;
  const [phase, setPhase] = React.useState(3);
  const [elapsed, setElapsed] = React.useState(0);
  const [runId, setRunId] = React.useState(0);

  // Step-by-step progression.
  React.useEffect(() => {
    if (compact || phase >= steps.length) return;
    const timer = window.setTimeout(() => setPhase((p) => p + 1), STEP_PLAY_MS);
    return () => window.clearTimeout(timer);
  }, [compact, phase, steps.length, runId]);

  // Stopwatch: requestAnimationFrame + real timestamp, linearly mapped onto the true step durations
  // (0.3s → 0.8s → 1.4s) so the counter lands exactly on the per-row labels.
  React.useEffect(() => {
    if (compact) return;
    const startedAt = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const t = Math.max(0, Math.min(now - startedAt, totalMs));
      const index = Math.max(0, Math.min(Math.floor(t / STEP_PLAY_MS), steps.length - 1));
      const cumStart = steps.slice(0, index).reduce((sum, s) => sum + s.durationMs, 0);
      const cumEnd = cumStart + steps[index].durationMs;
      const ratio = (t - index * STEP_PLAY_MS) / STEP_PLAY_MS;
      setElapsed(Number(((cumStart + (cumEnd - cumStart) * ratio) / 1000).toFixed(1)));
      if (t < totalMs) frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [compact, steps, totalMs, runId]);

  const isDone = phase >= steps.length;
  const sourceSteps = compact ? steps.slice(0, 2) : steps;

  const traceSteps: ReasoningStep[] = sourceSteps.map((step, i) => {
    const status = compact ? (i === 0 ? "done" : "active") : i < phase ? "done" : i === phase ? "active" : "pending";
    return {
      id: `s${i + 1}`,
      title: step.title,
      detail: step.detail,
      status,
      duration: status === "done" ? `${(step.durationMs / 1000).toFixed(1)}s` : undefined,
    };
  });

  if (compact) {
    return (
      <div className="w-full max-w-[400px]">
        <ReasoningTrace
          steps={traceSteps}
          status="streaming"
          durationSeconds={0.8}
          labels={copy}
          defaultOpen
        />
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col items-center gap-5 px-4">
      <ReasoningTrace
        steps={traceSteps}
        status={isDone ? "done" : "streaming"}
        durationSeconds={isDone ? 1.4 : elapsed}
        labels={copy}
      />
      <button
        type="button"
        onClick={() => {
          setPhase(0);
          setElapsed(0);
          setRunId((id) => id + 1);
        }}
        className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-[13px] font-medium text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96]"
      >
        <RotateCcw className="size-3.5" />
        {copy.replay}
      </button>
    </div>
  );
}
