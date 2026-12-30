import * as React from "react";
import type { CueDemoProps } from "../../schema";
import { FileIngestQueue, type IngestFile } from "./index";

export default function Demo({ locale = "zh", compact = false }: CueDemoProps) {
  const zh = locale === "zh";
  const t = (cn: string, en: string) => zh ? cn : en;
  const initial: IngestFile[] = [
    { id: "brief", name: "exhibition-brief.pdf", status: "ready", progress: 100, detail: "840 KB" },
    { id: "plan", name: "floor-plan.webp", status: "uploading", progress: 64, detail: "1.2 MB" },
    { id: "index", name: "sources.csv", status: "failed", progress: 0, detail: "62 KB" },
  ];
  const [files, setFiles] = React.useState(initial);
  const active = files.some(file => file.status === "uploading");
  const pending = React.useRef(0);
  const input = React.useRef<HTMLInputElement>(null);
  React.useEffect(() => {
    if (!active || compact) return;
    const timer = window.setTimeout(() => {
      setFiles(current => current.map(file => {
        if (file.status !== "uploading") return file;
        const progress = Math.min(100, file.progress + 12);
        return { ...file, progress, status: progress === 100 ? "ready" : "uploading" };
      }));
    }, 720);
    return () => window.clearTimeout(timer);
  }, [active, compact, files]);
  return (
    <div className="w-full max-w-md space-y-2">
      <FileIngestQueue files={files} labels={zh ? { title: "素材入库", empty: "当前没有待处理文件", waiting: "等待上传", uploading: "上传中", ready: "已就绪", failed: "上传失败", retry: "重试", remove: "移除" } : undefined}
        onRetry={compact ? undefined : id => setFiles(current => current.map(file => file.id === id ? { ...file, progress: 0, status: "uploading" } : file))}
        onRemove={compact ? undefined : id => setFiles(current => current.filter(file => file.id !== id))} />
      {!compact && <div className="flex flex-wrap items-center gap-2">
        <input ref={input} type="file" multiple hidden onChange={event => {
          const added = [...(event.target.files ?? [])].map(file => ({ id: `local-${pending.current++}`, name: file.name, detail: `${Math.ceil(file.size / 1024)} KB`, status: "uploading" as const, progress: 0 }));
          setFiles(current => [...current, ...added]);
          event.currentTarget.value = "";
        }} />
        <button type="button" onClick={() => input.current?.click()} className="min-h-8 rounded-full bg-muted px-3.5 text-[13px] focus-visible:ring-2 focus-visible:ring-ring">{t("选择本机文件", "Choose local files")}</button>
        <button type="button" onClick={() => setFiles(initial)} className="min-h-8 rounded-full px-3.5 text-[13px] hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring">{t("重置", "Reset")}</button>
        <p className="text-xs text-muted-foreground">{t("仅演示进度，文件留在本机。", "Demo progress only. Files stay on this device.")}</p>
      </div>}
    </div>
  );
}
