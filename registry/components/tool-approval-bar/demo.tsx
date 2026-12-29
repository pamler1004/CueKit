import * as React from "react";
import {
  ToolApprovalBar,
  type ToolApprovalBarLabels,
  type ToolApprovalDecision,
  type ToolRisk,
} from "./index";

interface DemoTool {
  name: string;
  risk: ToolRisk;
  command: string;
  params: Record<string, unknown>;
  /** Set only for the destructive sample so the warning line is exercised. */
  warning?: string;
}

interface DemoCopy {
  labels: ToolApprovalBarLabels;
  tools: DemoTool[];
}

const COPY: Record<"zh" | "en", DemoCopy> = {
  zh: {
    labels: {
      request: "Agent 请求执行",
      risk: { low: "低风险", medium: "中风险", high: "高风险" },
      details: "参数",
      hideDetails: "收起",
      deny: "拒绝",
      allowOnce: "仅本次允许",
      alwaysAllow: "始终允许",
      denied: "已拒绝",
      allowedOnce: "已允许一次",
      allowedAlways: "已始终允许",
      reset: "重置",
    },
    tools: [
      {
        name: "bash",
        risk: "low",
        command: "pnpm --filter cuekit test:ai",
        params: { cwd: "~/Project/Dev/CueKit", shell: "zsh", timeoutSec: 120 },
      },
      {
        name: "write_file",
        risk: "medium",
        command: "registry/components/agent-plan-card/meta.ts",
        params: { path: "registry/components/agent-plan-card/meta.ts", mode: "overwrite", bytes: 4820 },
      },
      {
        name: "db_migrate",
        risk: "high",
        command: "db migrate --to 2026_12_28_memory_index",
        params: { target: "2026_12_28_memory_index", database: "production", dryRun: false },
        warning: "将写入生产数据库，执行后无法自动回滚。",
      },
    ],
  },
  en: {
    labels: {
      request: "Agent requests permission",
      risk: { low: "Low risk", medium: "Medium risk", high: "High risk" },
      details: "Params",
      hideDetails: "Hide",
      deny: "Deny",
      allowOnce: "Allow once",
      alwaysAllow: "Always allow",
      denied: "Denied",
      allowedOnce: "Allowed once",
      allowedAlways: "Allowed always",
      reset: "Reset",
    },
    tools: [
      {
        name: "bash",
        risk: "low",
        command: "pnpm --filter cuekit test:ai",
        params: { cwd: "~/Project/Dev/CueKit", shell: "zsh", timeoutSec: 120 },
      },
      {
        name: "write_file",
        risk: "medium",
        command: "registry/components/agent-plan-card/meta.ts",
        params: { path: "registry/components/agent-plan-card/meta.ts", mode: "overwrite", bytes: 4820 },
      },
      {
        name: "db_migrate",
        risk: "high",
        command: "db migrate --to 2026_12_28_memory_index",
        params: { target: "2026_12_28_memory_index", database: "production", dryRun: false },
        warning: "Writes to the production database. There is no automatic rollback.",
      },
    ],
  },
};

const TOOL_LABELS = ["bash", "write_file", "db_migrate"] as const;

export default function ToolApprovalBarDemo({
  compact = false,
  locale = "zh",
}: {
  compact?: boolean;
  locale?: "zh" | "en";
}) {
  const copy = COPY[locale];
  const [toolIndex, setToolIndex] = React.useState(0);
  const [decision, setDecision] = React.useState<ToolApprovalDecision>("pending");
  const tool = copy.tools[toolIndex] ?? copy.tools[0];

  const selectTool = (next: number) => {
    setToolIndex(next);
    // A new request always starts pending, even if the previous one was settled.
    setDecision("pending");
  };

  if (compact) {
    return (
      <div className="w-full max-w-[400px]">
        <ToolApprovalBar
          name={tool.name}
          risk={tool.risk}
          command={tool.command}
          params={tool.params}
          labels={copy.labels}
        />
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col items-center gap-5 px-4">
      <ToolApprovalBar
        name={tool.name}
        risk={tool.risk}
        command={tool.command}
        params={tool.params}
        warning={tool.warning}
        decision={decision}
        onDecisionChange={setDecision}
        onReset={() => setDecision("pending")}
        labels={copy.labels}
      />

      <div className="flex flex-wrap items-center justify-center gap-2" role="group" aria-label={locale === "zh" ? "切换示例工具" : "Sample tool"}>
        {TOOL_LABELS.map((label, index) => {
          const active = index === toolIndex;
          return (
            <button
              key={label}
              type="button"
              aria-pressed={active}
              onClick={() => selectTool(index)}
              className={[
                "inline-flex h-8 cursor-pointer items-center gap-2 rounded-full border px-3.5 font-mono text-[13px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96]",
                active
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground",
              ].join(" ")}
            >
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
