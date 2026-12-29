import * as React from "react";
import { ArrowLeft, ArrowRight, Flag, RotateCcw } from "lucide-react";
import { StepProgressRail } from "./index";

const COPY = {
  zh: {
    rail: "接入步骤",
    doneRail: "已完成的流程",
    steps: ["连接仓库", "选择组件", "配置令牌", "生成代码", "完成"],
    complete: ["草稿", "评审", "发布"],
    controls: { previous: "上一步", next: "下一步", reset: "重置", finish: "全部完成" },
    hint: "已完成的步骤可以点击回跳",
    labels: {
      step: (index: number, total: number, label: React.ReactNode, state: "done" | "current" | "upcoming") =>
        `第 ${index + 1} 步，共 ${total} 步：${label}${state === "done" ? "（已完成）" : state === "current" ? "（当前）" : ""}`,
      progress: (index: number, total: number) => `当前第 ${Math.min(index + 1, total)} 步，共 ${total} 步`,
    },
  },
  en: {
    rail: "Setup steps",
    doneRail: "Completed flow",
    steps: ["Connect", "Choose", "Tokens", "Build", "Finish"],
    complete: ["Draft", "Review", "Ship"],
    controls: { previous: "Back", next: "Next step", reset: "Reset", finish: "Finish all" },
    hint: "Completed steps are clickable if you need to go back",
    labels: {
      step: (index: number, total: number, label: React.ReactNode, state: "done" | "current" | "upcoming") =>
        `Step ${index + 1} of ${total}: ${label}${state === "done" ? " (done)" : state === "current" ? " (current)" : ""}`,
      progress: (index: number, total: number) => `Step ${Math.min(index + 1, total)} of ${total}`,
    },
  },
} as const;

export default function StepProgressRailDemo({
  compact = false,
  locale = "zh",
}: {
  compact?: boolean;
  locale?: "zh" | "en";
}) {
  const t = COPY[locale];
  const [step, setStep] = React.useState(0);
  const [completeStep, setCompleteStep] = React.useState(3);
  const [tourStep, setTourStep] = React.useState(2);

  if (compact) {
    return (
      <div className="flex w-full max-w-[420px] flex-col gap-9 px-2">
        <StepProgressRail
          ariaLabel={t.doneRail}
          labels={t.labels}
          steps={t.complete.map((label) => ({ label }))}
          currentStep={completeStep}
          onStepChange={setCompleteStep}
        />
        <StepProgressRail
          ariaLabel={t.rail}
        labels={t.labels}
          steps={t.steps.map((label) => ({ label }))}
          currentStep={tourStep}
          onStepChange={setTourStep}
        />
      </div>
    );
  }

  const total = t.steps.length;
  const buttonClass =
    "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-[13px] text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-card";

  return (
    <div className="flex w-full max-w-[520px] flex-col gap-8">
      <StepProgressRail
        ariaLabel={t.rail}
        labels={t.labels}
        steps={t.steps.map((label) => ({ label }))}
        currentStep={step}
        onStepChange={setStep}
      />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={step === 0}
            onClick={() => setStep((value) => Math.max(0, value - 1))}
            className={buttonClass}
          >
            <ArrowLeft className="size-3.5" />
            {t.controls.previous}
          </button>
          <button
            type="button"
            disabled={step >= total}
            onClick={() => setStep((value) => Math.min(total, value + 1))}
            className={buttonClass}
          >
            {t.controls.next}
            <ArrowRight className="size-3.5" />
          </button>
          <button type="button" disabled={step >= total} onClick={() => setStep(total)} className={buttonClass}>
            <Flag className="size-3.5" />
            {t.controls.finish}
          </button>
          <button type="button" disabled={step === 0} onClick={() => setStep(0)} className={buttonClass} aria-label={t.controls.reset}>
            <RotateCcw className="size-3.5" />
          </button>
        </div>
        <span className="inline-flex h-8 items-center gap-1 rounded-full bg-muted px-3.5 font-mono text-xs tabular-nums text-muted-foreground">
          <span className="text-foreground">{Math.min(step + 1, total)}</span>
          <span className="text-muted-foreground/60">/</span>
          {total}
        </span>
      </div>
      <p className="text-xs text-muted-foreground/80">{t.hint}</p>
    </div>
  );
}
