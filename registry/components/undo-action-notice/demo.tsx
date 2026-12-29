import * as React from "react";
import type { CueDemoProps } from "../../schema";
import { UndoActionNotice } from "./index";

export default function Demo({ compact = false, locale = "zh" }: CueDemoProps) {
  const zh = locale === "zh";
  const [deadline, setDeadline] = React.useState(() => Date.now() + (compact ? 86_400_000 : 15_000));
  const [result, setResult] = React.useState<"undone" | "expired">();
  return (
    <div className="flex w-full min-w-0 flex-col items-center gap-2">
      <UndoActionNotice
        message={zh ? "已采用校对版" : "Reviewed version adopted"}
        deadline={deadline}
        onUndo={() => setResult("undone")}
        onExpire={() => setResult("expired")}
        showCountdown={!compact}
        labels={zh ? { undo: "撤销", secondsLeft: (seconds) => `${seconds} 秒` } : undefined}
      />
      {!compact && (
        <div className="flex flex-col items-center gap-2">
          <p role="status" className="min-h-4 text-xs text-muted-foreground">
            {result === "undone" ? (zh ? "已恢复上一个版本" : "Previous version restored") : result === "expired" ? (zh ? "撤销时间已结束" : "Undo window ended") : ""}
          </p>
          <button type="button" onClick={() => { setDeadline(Date.now() + 15_000); setResult(undefined); }} className="min-h-8 rounded-full bg-muted px-3.5 text-[13px] focus-visible:ring-2 focus-visible:ring-ring">
            {zh ? "重新采用版本" : "Adopt the version again"}
          </button>
        </div>
      )}
    </div>
  );
}
