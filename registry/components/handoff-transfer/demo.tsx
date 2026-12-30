import * as React from "react";
import type { CueDemoProps } from "../../schema";
import { HandoffTransfer } from "./index";

export default function Demo({ locale = "zh", compact = false }: CueDemoProps) {
  const zh = locale === "zh";
  const t = (cn: string, en: string) => zh ? cn : en;
  const [run, setRun] = React.useState<{ status: "waiting" | "transferring" | "done" | "failed"; progress: number }>({ status: "waiting", progress: 0 });
  const [willFail, setWillFail] = React.useState(false);

  React.useEffect(() => {
    if (compact || run.status !== "transferring") return;
    const timer = window.setTimeout(() => {
      const progress = Math.min(100, run.progress + 8);
      const status = willFail && progress >= 56 ? "failed" : progress >= 100 ? "done" : "transferring";
      setRun({ progress, status });
    }, 180);
    return () => window.clearTimeout(timer);
  }, [run, willFail, compact]);

  return (
    <div className="w-full max-w-md space-y-3">
      <HandoffTransfer from={t("资料库", "Research vault")} to={t("简报工作区", "Brief workspace")} state={compact ? "transferring" : run.status} progress={compact ? 68 : run.progress}
        onCancel={compact ? undefined : () => setRun({ status: "waiting", progress: 0 })}
        onRetry={() => { setWillFail(false); setRun({ status: "transferring", progress: run.progress }); }}
        labels={zh ? { waiting: "待传输", transferring: "传输中", done: "工作区已接收", failed: "连接中断", cancel: "取消", retry: "继续传输" } : undefined} />
      {!compact && <div className="flex flex-wrap items-center gap-3">
        <button type="button" disabled={run.status === "transferring"} onClick={() => setRun({ status: "transferring", progress: 0 })} className="min-h-8 rounded-full bg-muted px-3.5 text-[13px] focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40">{t("开始模拟传输", "Simulate transfer")}</button>
        <label className="flex min-h-8 items-center gap-1.5 text-xs text-muted-foreground"><input type="checkbox" checked={willFail} onChange={event => setWillFail(event.target.checked)} className="accent-foreground" />{t("中途断线", "Interrupt midway")}</label>
      </div>}
    </div>
  );
}
