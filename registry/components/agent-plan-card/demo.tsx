import * as React from "react";
import { AgentPlanCard, type AgentPlanCardLabels, type AgentPlanStep } from "./index";

interface DemoPlan {
  title: string;
  steps: AgentPlanStep[];
}

interface DemoCopy {
  labels: AgentPlanCardLabels;
  plans: DemoPlan[];
}

const COPY: Record<"zh" | "en", DemoCopy> = {
  zh: {
    labels: {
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
    },
    plans: [
      {
        title: "重构设置页表单",
        steps: [
          { id: "form-1", title: "读取当前表单结构", tool: "read_file", duration: "2s" },
          { id: "form-2", title: "拆分为字段级组件", tool: "write_file", duration: "6s" },
          { id: "form-3", title: "补充校验单测", tool: "bash", duration: "3s" },
          { id: "form-4", title: "更新变更记录", tool: "write_file", duration: "1s", enabled: false },
        ],
      },
      {
        title: "迁移记忆索引",
        steps: [
          { id: "index-1", title: "备份当前索引", tool: "bash", duration: "3s" },
          { id: "index-2", title: "写入新 schema", tool: "db_migrate", duration: "5s" },
          { id: "index-3", title: "回填历史记录", tool: "bash", duration: "8s" },
        ],
      },
    ],
  },
  en: {
    labels: {
      planMeta: "Agent plan",
      stepCount: (count) => `${count} steps`,
      draft: "Draft",
      running: "Running",
      completed: "Done",
      runningStep: "Running step",
      doneIn: "Done in",
      approve: "Approve & Run",
      reset: "Reset plan",
      addStep: "Add step",
      stepPlaceholder: "Describe a step, press Enter",
      removeStep: "Remove step",
      empty: "No steps yet. Add the first one.",
      checklist: "Plan steps",
      status: { done: "Done", running: "Running", pending: "Queued", skipped: "Skipped" },
    },
    plans: [
      {
        title: "Refactor the settings form",
        steps: [
          { id: "form-1", title: "Read the current form structure", tool: "read_file", duration: "2s" },
          { id: "form-2", title: "Split it into field components", tool: "write_file", duration: "6s" },
          { id: "form-3", title: "Add validation unit tests", tool: "bash", duration: "3s" },
          { id: "form-4", title: "Update the changelog", tool: "write_file", duration: "1s", enabled: false },
        ],
      },
      {
        title: "Migrate the memory index",
        steps: [
          { id: "index-1", title: "Back up the current index", tool: "bash", duration: "3s" },
          { id: "index-2", title: "Write the new schema", tool: "db_migrate", duration: "5s" },
          { id: "index-3", title: "Backfill historical records", tool: "bash", duration: "8s" },
        ],
      },
    ],
  },
};

export default function AgentPlanCardDemo({
  compact = false,
  locale = "zh",
}: {
  compact?: boolean;
  locale?: "zh" | "en";
}) {
  const copy = COPY[locale];
  const [planIndex, setPlanIndex] = React.useState(0);
  const plan = copy.plans[planIndex] ?? copy.plans[0];

  if (compact) {
    return (
      <div className="w-full max-w-[400px]">
        <AgentPlanCard title={plan.title} defaultSteps={plan.steps.slice(0, 3)} labels={copy.labels} stepDurationMs={1500} />
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col items-center gap-5 px-4">
      {/* Keyed by plan so switching presets always starts from a fresh draft. */}
      <div key={planIndex} className="flex w-full max-w-md justify-center">
        <AgentPlanCard title={plan.title} defaultSteps={plan.steps} labels={copy.labels} stepDurationMs={1600} />
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2" role="group" aria-label={locale === "zh" ? "切换示例计划" : "Sample plan"}>
        {copy.plans.map((item, index) => {
          const active = index === planIndex;
          return (
            <button
              key={item.title}
              type="button"
              aria-pressed={active}
              onClick={() => setPlanIndex(index)}
              className={[
                "inline-flex h-8 cursor-pointer items-center rounded-full border px-3.5 text-[13px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96]",
                active
                  ? "border-foreground bg-foreground font-medium text-background"
                  : "border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground",
              ].join(" ")}
            >
              {item.title}
            </button>
          );
        })}
      </div>
    </div>
  );
}
