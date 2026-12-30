import * as React from "react";
import type { CueDemoProps } from "../../schema";
import { RenderPassMeter } from "./index";

export default function Demo({ locale = "zh", compact = false }: CueDemoProps) {
  const zh = locale === "zh";
  const t = (cn: string, en: string) => zh ? cn : en;
  const [progress, setProgress] = React.useState(64);
  const [running, setRunning] = React.useState(false);
  React.useEffect(() => {
    if (!running || progress >= 100) return;
    const timer = window.setTimeout(() => setProgress(current => Math.min(100, current + 6)), 130);
    return () => window.clearTimeout(timer);
  }, [running, progress]);
  return (
    <div className="w-full max-w-md space-y-2.5">
      <RenderPassMeter labels={zh ? { title: "照片处理队列", queued: "排队", running: "处理中", complete: "完成", failed: "失败" } : { title: "Photo processing passes" }} passes={[
        { id: "decode", label: t("解码底片", "Decode negative"), state: "complete" },
        { id: "tone", label: t("色调映射", "Tone map"), state: progress === 100 ? "complete" : "running", progress },
        { id: "export", label: t("写入预览", "Write preview"), state: progress === 100 ? "complete" : "queued" },
      ]} />
      {!compact && <button type="button" disabled={running && progress < 100} onClick={() => { setProgress(0); setRunning(true); }} className="min-h-8 rounded-full bg-muted px-3.5 text-[13px] focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-45">{t("重新模拟处理", "Replay mock processing")}</button>}
    </div>
  );
}
