import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import type { CueDemoProps } from "../../schema";
import { AttachmentDissolve, type Attachment } from "./index";

const samples = [
  { kind: "image", size: "2.4 MB", zh: "封面.png", en: "Cover.png" },
  { kind: "pdf", size: "846 KB", zh: "需求简报.pdf", en: "Brief.pdf" },
  { kind: "code", size: "12 KB", zh: "应用.tsx", en: "App.tsx" },
  { kind: "pdf", size: "32 MB", zh: "扫描件.pdf", en: "Scan.pdf" },
] as const;
const copy = {
  zh: { actions: ["添加图片", "添加 PDF", "添加代码", "模拟超限"], error: "超过 20 MB", empty: "选择下方文件模拟上传" },
  en: { actions: ["Add image", "Add PDF", "Add code", "Test size limit"], error: "Over 20 MB", empty: "Choose a file below to simulate an upload" },
};

export default function Demo({ compact = false, locale = "zh" }: CueDemoProps) {
  const [items, setItems] = useState([{ id: "a", sample: 0, progress: 100 }, { id: "b", sample: 1, progress: 18 }]);
  const serial = useRef(0);
  const host = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const labels = copy[locale];
  const running = items.some(item => item.sample !== 3 && item.progress < 100);
  useEffect(() => {
    if (!running) return;
    let visible = false;
    let frame = 0;
    let last = 0;
    const tick = (now: number) => {
      const dt = last ? Math.min(80, now - last) : 0;
      last = now;
      if (dt) {
        setItems(list => list.map(item => item.sample === 3 || item.progress >= 100 ? item :
          { ...item, progress: Math.min(100, item.progress + dt / (compact ? 120 : 65)) }));
      }
      frame = requestAnimationFrame(tick);
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      last = 0;
      if (visible && !document.hidden) frame = requestAnimationFrame(tick);
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(host.current!);
    document.addEventListener("visibilitychange", sync);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [running, compact]);

  const files: Attachment[] = items.map(({ id, sample, progress }) => {
    const file = samples[sample];
    return {
      id, kind: file.kind, name: file[locale], size: file.size,
      progress: reduced ? Math.floor(progress) : progress,
      error: sample === 3 ? labels.error : undefined,
    };
  });
  return (
    <div ref={host} className="flex w-full flex-col items-center gap-7">
      <div className="relative flex min-h-[138px] w-full items-center justify-center">
        <AttachmentDissolve files={files} locale={locale} className="max-w-[398px]"
          onRemove={compact ? undefined : id => setItems(list => list.filter(item => item.id !== id))} />
        {!files.length && <span role="status" className="absolute text-center text-[13px] text-muted-foreground">{labels.empty}</span>}
      </div>
      {!compact && <div className="flex flex-wrap justify-center gap-2">
        {labels.actions.map((label, sample) => (
          <button key={sample} type="button" disabled={files.length >= 4}
            onClick={() => {
              const id = String(++serial.current);
              setItems(list => [...list, { id, sample, progress: 0 }]);
            }}
            className="h-8 cursor-pointer rounded-full border border-border bg-card px-3.5 text-[13px] text-foreground transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default disabled:opacity-40 motion-safe:enabled:active:scale-[0.96]">
            {label}
          </button>
        ))}
      </div>}
    </div>
  );
}
