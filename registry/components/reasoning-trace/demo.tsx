import * as React from "react";
import { RotateCcw } from "lucide-react";
import { ReasoningTrace, type ReasoningStep } from "./index";

const FULL_STEPS: Array<Omit<ReasoningStep, "status">> = [
  { id: "s1", title: "识别目标项目技术栈", detail: "检测到 React 19、Tailwind CSS v4 与 Lucide", duration: "0.3s" },
  { id: "s2", title: "检索 CueKit 静态索引", detail: "按用途词「思考反馈」命中 3 个候选组件", duration: "0.5s" },
  { id: "s3", title: "核对 SHA-256 并写入源码", detail: "校验通过，保留项目现有语义化色板", duration: "0.6s" },
];

export default function ReasoningTraceDemo({ compact = false }: { compact?: boolean }) {
  const [phase, setPhase] = React.useState(3);

  React.useEffect(() => {
    if (phase >= FULL_STEPS.length) return;
    const timer = window.setTimeout(() => setPhase((p) => p + 1), 1100);
    return () => window.clearTimeout(timer);
  }, [phase]);

  const sourceSteps = compact ? FULL_STEPS.slice(0, 2) : FULL_STEPS;
  const steps: ReasoningStep[] = sourceSteps.map((step, i) => ({
    ...step,
    status: compact ? (i === 0 ? "done" : "active") : i < phase ? "done" : i === phase ? "active" : "pending",
    duration: compact ? (i === 0 ? step.duration : undefined) : i < phase ? step.duration : undefined,
  }));

  if (compact) {
    return (
      <div className="w-full max-w-[400px]">
        <ReasoningTrace steps={steps} status="streaming" durationSeconds={0.8} defaultOpen />
      </div>
    );
  }

  const isDone = phase >= FULL_STEPS.length;

  return (
    <div className="flex w-full flex-col items-center gap-5 px-4">
      <ReasoningTrace
        steps={steps}
        status={isDone ? "done" : "streaming"}
        durationSeconds={isDone ? 1.4 : Number((phase * 0.4 + 0.3).toFixed(1))}
      />
      <button
        type="button"
        onClick={() => setPhase(0)}
        className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-[13px] font-medium text-muted-foreground transition-colors hover:text-foreground active:scale-95"
      >
        <RotateCcw className="size-3.5" />
        重播推理过程
      </button>
    </div>
  );
}
