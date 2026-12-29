import * as React from "react";
import type { CueDemoProps } from "../../schema";
import { RunRecoveryCard, type RunRecoveryState } from "./index";

export default function Demo({ compact = false, locale = "zh" }: CueDemoProps) {
  const zh = locale === "zh";
  const [state, setState] = React.useState<RunRecoveryState>("failed");
  const [restarted, setRestarted] = React.useState(false);

  React.useEffect(() => {
    if (state !== "resuming") return;
    const timer = window.setTimeout(() => setState("recovered"), 850);
    return () => window.clearTimeout(timer);
  }, [state]);

  const copy = {
    failed: zh ? "索引服务超时，已解析的文档仍保留。" : "The index timed out. Parsed documents are still available.",
    resuming: restarted
      ? (zh ? "正在重新读取文档。" : "Reading the documents again.")
      : (zh ? "正在从索引阶段继续。" : "Continuing at the index step."),
    recovered: zh ? "检索索引已生成，可以继续审阅。" : "The index is ready for review.",
  };

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <RunRecoveryCard
        title={zh ? "生成会议纪要" : "Generate meeting notes"}
        state={state}
        message={copy[state]}
        checkpoint={{
          name: zh ? "解析会议记录" : "Parse meeting transcript",
          completed: state === "recovered" ? 3 : restarted ? 0 : 2,
          total: 3,
        }}
        labels={zh ? {
          failed: "任务中断", resuming: "恢复中", recovered: "已恢复",
          checkpoint: "最近存档", resume: "从存档继续", restart: "重新开始",
        } : undefined}
        onResume={() => setState("resuming")}
        onRestart={() => { setRestarted(true); setState("resuming"); }}
      />
      {!compact && (
        <button
          type="button"
          onClick={() => { setState("failed"); setRestarted(false); }}
          className="h-8 rounded-full bg-muted px-3.5 text-[13px] font-medium text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        >
          {zh ? "模拟中断" : "Simulate interruption"}
        </button>
      )}
    </div>
  );
}
