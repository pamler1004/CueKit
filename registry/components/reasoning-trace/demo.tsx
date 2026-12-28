import * as React from "react";
import { RotateCcw } from "lucide-react";
import { ReasoningTrace, type ReasoningStep } from "./index";

const FULL_STEPS: Array<Omit<ReasoningStep, "status">> = [
  { id: "s1", title: "识别目标项目技术栈", detail: "检测到 React 19、Tailwind CSS v4 与 Lucide 图标", duration: "0.3s" },
  { id: "s2", title: "检索 CueKit 静态索引", detail: "按用途词「思考反馈」命中 3 个候选组件", duration: "0.5s" },
  { id: "s3", title: "核对 SHA-256 并写入源码", detail: "校验通过，保留项目现有语义化颜色变量", duration: "0.6s" },
];

export default function ReasoningTraceDemo() {
  const [phase, setPhase] = React.useState(3);

  React.useEffect(() => {
    if (phase >= FULL_STEPS.length) return;
    const timer = window.setTimeout(() => setPhase((p) => p + 1), 1100);
    return () => window.clearTimeout(timer);
  }, [phase]);

  const steps: ReasoningStep[] = FULL_STEPS.map((step, i) => ({
    ...step,
    status: i < phase ? "done" : i === phase ? "active" : "pending",
    duration: i < phase ? step.duration : undefined,
  }));

  const isDone = phase >= FULL_STEPS.length;

  return (
    <div className="flex w-full flex-col items-center gap-4 px-4">
      <ReasoningTrace
        steps={steps}
        status={isDone ? "done" : "streaming"}
        durationSeconds={isDone ? 1.4 : Number((phase * 0.4 + 0.3).toFixed(1))}
      />
      <button
        type="button"
        onClick={() => setPhase(0)}
        className="inline-flex h-7 items-center gap-1.5 rounded-full border border-border bg-card px-3 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground active:scale-95"
      >
        <RotateCcw className="size-3" />
        重播推理过程
      </button>
    </div>
  );
}
