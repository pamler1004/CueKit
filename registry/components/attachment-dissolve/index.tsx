"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion, usePresence, useReducedMotion } from "motion/react";
import { Check, CircleAlert, FileCode2, FileText, ImageIcon, X } from "lucide-react";

export interface Attachment {
  id: string;
  name: string;
  kind: "image" | "pdf" | "code";
  size: string;
  progress: number;
  error?: string;
}

export interface AttachmentDissolveProps {
  files: Attachment[];
  onRemove?: (id: string) => void;
  className?: string;
}

const icons = { image: ImageIcon, pdf: FileText, code: FileCode2 };
const duration = 520;

function Dust({ exiting }: { exiting: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.scale(ratio, ratio);
    ctx.fillStyle = getComputedStyle(canvas).color;
    const dots = Array.from({ length: exiting ? 420 : 54 }, () => {
      const angle = Math.random() * Math.PI * 2;
      const distance = 10 + Math.random() * 26;
      return {
        x: 36 + Math.random() * (width - 72),
        y: 36 + Math.random() * (height - 72),
        dx: Math.cos(angle) * distance,
        dy: Math.sin(angle) * distance * 0.7 - 10,
        phase: Math.random(),
        radius: 0.45 + Math.random() * 0.8,
      };
    });
    const start = performance.now();
    let frame: number;
    function draw(now: number) {
      const elapsed = Math.max(0, now - start);
      ctx!.clearRect(0, 0, width, height);
      if (exiting && elapsed >= duration) return;
      for (const dot of dots) {
        const t = exiting ? elapsed / duration : (elapsed / 1250 + dot.phase) % 1;
        const drift = exiting ? 1 - (1 - t) ** 2 : (1 - t) ** 2;
        ctx!.globalAlpha = exiting ? (1 - t) ** 1.6 * 0.65 : Math.sin(Math.PI * t) * 0.42;
        ctx!.beginPath();
        ctx!.arc(dot.x + dot.dx * drift, dot.y + dot.dy * drift, dot.radius, 0, Math.PI * 2);
        ctx!.fill();
      }
      frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [exiting]);

  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute -inset-[36px] h-[calc(100%+72px)] w-[calc(100%+72px)] text-foreground" />;
}

function FileCard({ file, onRemove }: { file: Attachment; onRemove?: (id: string) => void }) {
  const [present, safeToRemove] = usePresence();
  const reduced = useReducedMotion();
  const progress = Math.max(0, Math.min(100, file.progress));
  const uploading = !file.error && progress < 100;
  const Icon = icons[file.kind];

  useEffect(() => {
    if (present || !safeToRemove) return;
    if (reduced) return safeToRemove();
    const timer = window.setTimeout(safeToRemove, duration);
    return () => window.clearTimeout(timer);
  }, [present, reduced, safeToRemove]);

  return (
    <>
      <motion.div
        initial={reduced ? false : { opacity: 0, y: 4 }}
        animate={{
          opacity: present ? 1 : 0,
          y: 0,
          x: file.error && present && !reduced ? [0, -5, 4, -3, 2, 0] : 0,
        }}
        transition={{ duration: reduced ? 0 : present ? 0.26 : 0.14 }}
        className="relative flex h-16 items-center gap-2.5 overflow-hidden rounded-2xl border border-border bg-card pr-2 pl-3 shadow-[0_2px_6px_#00000008]"
      >
        <span className="grid size-9 shrink-0 place-items-center rounded-xl border border-border/70 bg-muted">
          <Icon className="size-[18px]" strokeWidth={1.65} aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <div className="truncate text-[13px] font-medium tracking-tight" title={file.name}>{file.name}</div>
          <div className="mt-0.5 flex items-center gap-1 text-[11px] tabular-nums text-muted-foreground">
            {file.error ? <CircleAlert className="size-3 shrink-0" aria-hidden /> : uploading ? (
              <svg viewBox="0 0 16 16" className="size-3.5 shrink-0 -rotate-90" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                <circle cx="8" cy="8" r="6" opacity=".18" />
                <circle cx="8" cy="8" r="6" pathLength="100" strokeDasharray="100" strokeDashoffset={100 - progress} strokeLinecap="round" className="motion-safe:transition-[stroke-dashoffset] motion-safe:duration-100" />
              </svg>
            ) : <Check className="size-3" aria-label="已上传" />}
            <span className="truncate" title={file.error}>{file.error || (uploading ? Math.floor(progress) + "%" : file.size)}</span>
          </div>
        </div>
        {onRemove && (
          <button type="button" disabled={!present} onClick={() => onRemove(file.id)}
            aria-label={(uploading ? "取消上传 " : "移除 ") + file.name}
            className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">
            <X className="size-3.5" />
          </button>
        )}
      </motion.div>
      {!reduced && (!present || uploading) && <Dust exiting={!present} />}
    </>
  );
}

export function AttachmentDissolve({ files, onRemove, className = "" }: AttachmentDissolveProps) {
  const reduced = useReducedMotion();
  return (
    <ul className={`relative flex w-full flex-wrap justify-center gap-2.5 text-foreground ${className}`}>
      <AnimatePresence mode="popLayout">
        {files.map(file => (
          <motion.li key={file.id} layout={reduced ? false : "position"}
            transition={{ type: "spring", stiffness: 420, damping: 32 }}
            className="relative min-w-0 max-w-[194px] flex-[1_1_150px]">
            <FileCard file={file} onRemove={onRemove} />
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}
