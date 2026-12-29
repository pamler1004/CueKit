import * as React from "react";
import { ToolCallCard, type ToolCallStatus, type ToolCallCardLabels } from "./index";

interface DemoCopy {
  input: Record<string, unknown>;
  output: Record<string, unknown>;
  error: Record<string, unknown>;
  labels: ToolCallCardLabels;
  statusLabel: Record<ToolCallStatus, string>;
}

const COPY: Record<"zh" | "en", DemoCopy> = {
  zh: {
    input: { query: "AI 思考状态反馈", framework: "react", limit: 3 },
    output: { matched: 2, top: "thinking-pill", sha256: "verified" },
    error: { error: "TIMEOUT", message: "上游组件仓库请求超时" },
    labels: {
      running: "运行中",
      failed: "失败",
      retry: "重试",
      input: "参数 Input",
      output: "返回 Output",
      copy: "复制",
      copied: "已复制",
      waiting: "等待返回中…",
    },
    statusLabel: { running: "运行中", success: "成功", error: "失败态" },
  },
  en: {
    input: { query: "AI thinking status feedback", framework: "react", limit: 3 },
    output: { matched: 2, top: "thinking-pill", sha256: "verified" },
    error: { error: "TIMEOUT", message: "Upstream registry request timed out" },
    labels: {
      running: "Running",
      failed: "Failed",
      retry: "Retry",
      input: "Input",
      output: "Output",
      copy: "Copy",
      copied: "Copied",
      waiting: "Waiting for response…",
    },
    statusLabel: { running: "Running", success: "Success", error: "Failed" },
  },
};

const RUN_MS = 1400;

export default function ToolCallCardDemo({
  compact = false,
  locale = "zh",
}: {
  compact?: boolean;
  locale?: "zh" | "en";
}) {
  const copy = COPY[locale];
  const [status, setStatus] = React.useState<ToolCallStatus>("success");
  const runTimer = React.useRef<number | null>(null);

  // Clear the simulated tool run if the demo unmounts mid-flight.
  React.useEffect(
    () => () => {
      if (runTimer.current !== null) window.clearTimeout(runTimer.current);
    },
    [],
  );

  const triggerRun = () => {
    setStatus("running");
    if (runTimer.current !== null) window.clearTimeout(runTimer.current);
    runTimer.current = window.setTimeout(() => {
      runTimer.current = null;
      setStatus("success");
    }, RUN_MS);
  };

  const selectStatus = (next: ToolCallStatus) => {
    if (runTimer.current !== null) window.clearTimeout(runTimer.current);
    setStatus(next);
  };

  if (compact) {
    return (
      <div className="w-full max-w-[400px]">
        <ToolCallCard
          name="cuekit.recommend"
          status="success"
          latencyMs={128}
          defaultOpen
          labels={copy.labels}
          input={copy.input}
          output={copy.output}
        />
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col items-center gap-5 px-4">
      <ToolCallCard
        name="cuekit.recommend"
        status={status}
        latencyMs={status === "error" ? 3012 : 128}
        defaultOpen
        labels={copy.labels}
        input={copy.input}
        output={
          // While running, omit the payload so the card shows its own waiting placeholder.
          status === "error" ? copy.error : status === "running" ? undefined : copy.output
        }
        onRetry={triggerRun}
      />

      <div className="flex flex-wrap items-center justify-center gap-2">
        {(["running", "success", "error"] as const).map((item) => {
          const active = status === item;
          return (
            <button
              key={item}
              type="button"
              aria-pressed={active}
              onClick={() => selectStatus(item)}
              className={[
                "inline-flex h-8 cursor-pointer items-center rounded-full border px-3.5 text-[13px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96]",
                active
                  ? "border-foreground bg-foreground font-medium text-background"
                  : "border-border bg-card text-muted-foreground hover:bg-muted/60 hover:text-foreground",
              ].join(" ")}
            >
              {copy.statusLabel[item]}
            </button>
          );
        })}
      </div>
    </div>
  );
}
