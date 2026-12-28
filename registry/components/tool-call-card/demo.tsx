import * as React from "react";
import { ToolCallCard, type ToolCallStatus } from "./index";

export default function ToolCallCardDemo() {
  const [status, setStatus] = React.useState<ToolCallStatus>("success");

  const triggerRun = () => {
    setStatus("running");
    window.setTimeout(() => setStatus("success"), 1400);
  };

  return (
    <div className="flex w-full flex-col items-center gap-4 px-4">
      <ToolCallCard
        name="cuekit.recommend"
        status={status}
        latencyMs={status === "error" ? 3012 : 128}
        defaultOpen
        input={{
          query: "AI 思考状态反馈",
          framework: "react",
          limit: 3,
        }}
        output={
          status === "error"
            ? { error: "TIMEOUT", message: "Upstream registry request timed out" }
            : {
                matched: 2,
                top: "thinking-pill",
                sha256: "verified",
              }
        }
        onRetry={triggerRun}
      />

      <div className="flex items-center gap-1.5">
        {(["running", "success", "error"] as const).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setStatus(item)}
            className={[
              "h-7 rounded-full border px-3 text-xs transition-colors active:scale-95",
              status === item
                ? "border-foreground bg-foreground text-background font-medium"
                : "border-border bg-card text-muted-foreground hover:text-foreground",
            ].join(" ")}
          >
            {item === "running" ? "运行中" : item === "success" ? "成功" : "失败态"}
          </button>
        ))}
      </div>
    </div>
  );
}
