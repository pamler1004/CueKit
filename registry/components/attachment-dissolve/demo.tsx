import { useEffect, useRef, useState } from "react";
import { AttachmentDissolve, type Attachment } from "./index";

const samples: Attachment[] = [
  { id: "a", name: "Cover.png", kind: "image", size: "2.4 MB", progress: 100 },
  { id: "b", name: "Brief.pdf", kind: "pdf", size: "846 KB", progress: 18 },
  { id: "c", name: "App.tsx", kind: "code", size: "12 KB", progress: 0 },
  { id: "d", name: "Scan.pdf", kind: "pdf", size: "32 MB", progress: 0, error: "超过 20 MB" },
];

export default function Demo({ compact = false }: { compact?: boolean }) {
  const [files, setFiles] = useState(samples.slice(0, 2));
  const serial = useRef(0);
  const running = files.some(file => !file.error && file.progress < 100);
  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setFiles(items => items.map(file => file.error || file.progress >= 100 ? file :
        { ...file, progress: Math.min(100, file.progress + 1) }));
    }, compact ? 120 : 65);
    return () => window.clearInterval(timer);
  }, [running, compact]);

  const tray = <AttachmentDissolve files={files} className="max-w-[398px]"
    onRemove={compact ? undefined : id => setFiles(items => items.filter(item => item.id !== id))} />;
  if (compact) return tray;

  return (
    <div className="flex w-full flex-col items-center gap-7">
      <div className="relative flex min-h-[138px] w-full items-center justify-center">
        {tray}
        {!files.length && <span className="absolute text-[13px] text-muted-foreground">选择下方文件模拟上传</span>}
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        {["添加图片", "添加 PDF", "添加代码", "模拟超限"].map((label, i) => (
          <button key={label} type="button" disabled={files.length >= 4}
            onClick={() => {
              const item = { ...samples[i], id: String(++serial.current), progress: 0 };
              setFiles(items => [...items, item]);
            }}
            className="h-8 cursor-pointer rounded-full border border-border bg-card px-3.5 text-[13px] text-foreground hover:bg-muted disabled:cursor-default disabled:opacity-40">
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
