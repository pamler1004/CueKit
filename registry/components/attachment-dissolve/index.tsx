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
  locale?: "zh" | "en";
  onRemove?: (id: string) => void;
  className?: string;
}

const icons = { image: ImageIcon, pdf: FileText, code: FileCode2 };
const DURATION = 500;
const copy = {
  zh: { uploaded: "已上传", uploading: "上传中", remove: "移除", cancel: "取消上传" },
  en: { uploaded: "Uploaded", uploading: "Uploading", remove: "Remove", cancel: "Cancel upload" },
};

function Dust({ exiting }: { exiting: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let visible = false;
    const ratio = Math.min(window.devicePixelRatio || 1, 3);
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.scale(ratio, ratio);

    const dots = Array.from({ length: exiting ? 320 : 44 }, () => {
      const angle = Math.random() * Math.PI * 2;
      const distance = 10 + Math.random() * 24;
      return {
        x: 36 + Math.random() * Math.max(1, width - 72),
        y: 36 + Math.random() * Math.max(1, height - 72),
        dx: Math.cos(angle) * distance,
        dy: Math.sin(angle) * distance * 0.7 - 10,
        phase: Math.random(),
        radius: 0.5 + Math.random() * 0.75,
      };
    });

    const start = performance.now();
    let frame = 0;

    function draw(now: number) {
      const elapsed = Math.max(0, now - start);
      ctx!.clearRect(0, 0, width, height);
      ctx!.fillStyle = getComputedStyle(canvas!).color;
      if (exiting && elapsed >= DURATION) return;
      for (const dot of dots) {
        const t = exiting ? Math.max(0, (elapsed / DURATION - dot.phase * 0.16) / 0.84) : (elapsed / 1200 + dot.phase) % 1;
        const drift = exiting ? 1 - (1 - t) ** 2 : (1 - t) ** 2;
        ctx!.globalAlpha = exiting ? Math.min(1, t * 12) * (1 - t) ** 1.45 * 0.77 : Math.sin(Math.PI * t) * 0.44;
        ctx!.beginPath();
        ctx!.arc(dot.x + dot.dx * drift, dot.y + dot.dy * drift, dot.radius, 0, Math.PI * 2);
        ctx!.fill();
      }
      frame = requestAnimationFrame(draw);
    }

    const sync = () => {
      cancelAnimationFrame(frame);
      if (visible && !document.hidden) frame = requestAnimationFrame(draw);
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(canvas);
    document.addEventListener("visibilitychange", sync);
    return () => {
      document.removeEventListener("visibilitychange", sync);
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [exiting]);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className="pointer-events-none absolute -inset-[36px] h-[calc(100%+72px)] w-[calc(100%+72px)] text-foreground"
    />
  );
}

function FileCard({ file, onRemove, locale = "zh" }: Omit<AttachmentDissolveProps, "files" | "className"> & { file: Attachment }) {
  const labels = copy[locale];
  const [present, safeToRemove] = usePresence();
  const reduced = useReducedMotion();
  const progress = Math.max(0, Math.min(100, file.progress));
  const uploading = !file.error && progress < 100;
  const Icon = icons[file.kind];

  // Progress updates on siblings can replace Motion's callback during an exit.
  // Keep its latest identity without extending the particle lifetime.
  const finish = useRef(safeToRemove);
  useEffect(() => { finish.current = safeToRemove; }, [safeToRemove]);
  useEffect(() => {
    if (present) return;
    if (reduced) return finish.current?.();
    const timer = window.setTimeout(() => finish.current?.(), DURATION);
    return () => window.clearTimeout(timer);
  }, [present, reduced]);

  return (
    <>
      <motion.div
        initial={reduced ? false : { opacity: 0, y: 4 }}
        animate={{
          opacity: present ? 1 : 0,
          y: 0,
          x: file.error && present && !reduced ? [0, -5, 4, -3, 2, 0] : 0,
        }}
        transition={{ duration: reduced ? 0 : present ? 0.24 : 0.14 }}
        className={[
          "relative flex h-16 items-center gap-2.5 overflow-hidden rounded-2xl border bg-card pl-3 pr-2 shadow-[0_1px_2px_rgba(0,0,0,0.04)]",
          file.error ? "border-rose-500/45" : "border-border",
        ].join(" ")}
      >
        <span
          className={[
            "grid size-9 shrink-0 place-items-center rounded-xl border",
            file.error
              ? "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-400"
              : "border-border/70 bg-muted text-foreground/85",
          ].join(" ")}
        >
          <Icon className="size-[18px]" strokeWidth={1.65} aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <div className="truncate text-[13px] font-medium leading-tight tracking-tight" title={file.name}>
            {file.name}
          </div>
          <div
            className={[
              "mt-1 flex items-center gap-1.5 font-mono text-[11px] leading-none tabular-nums",
              file.error ? "text-rose-700 dark:text-rose-400" : "text-muted-foreground",
            ].join(" ")}
          >
            {file.error ? (
              <CircleAlert className="size-3 shrink-0" aria-hidden />
            ) : uploading ? (
              <svg
                viewBox="0 0 16 16"
                className="size-3.5 shrink-0 -rotate-90 text-foreground"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden
              >
                <circle cx="8" cy="8" r="6" opacity=".2" />
                <circle
                  cx="8"
                  cy="8"
                  r="6"
                  pathLength="100"
                  strokeDasharray="100"
                  strokeDashoffset={100 - progress}
                  strokeLinecap="round"
                  className="motion-safe:transition-[stroke-dashoffset] motion-safe:duration-100"
                />
              </svg>
            ) : (
              <Check className="size-3 shrink-0 text-emerald-600 dark:text-emerald-400" aria-label={labels.uploaded} />
            )}
            <span className="truncate" title={file.error}>
              {uploading && <span className="sr-only">{labels.uploading} </span>}
              {file.error || (uploading ? `${Math.floor(progress)}%` : file.size)}
            </span>
          </div>
        </div>
        {onRemove && (
          <button
            type="button"
            disabled={!present}
            onClick={() => onRemove(file.id)}
            aria-label={`${uploading ? labels.cancel : labels.remove} ${file.name}`}
            className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="size-3.5" />
          </button>
        )}
      </motion.div>
      {!reduced && (!present || uploading) && <Dust exiting={!present} />}
    </>
  );
}

export function AttachmentDissolve({ files, onRemove, locale, className = "" }: AttachmentDissolveProps) {
  const reduced = useReducedMotion();
  return (
    <ul className={`relative flex w-full flex-wrap justify-center gap-2.5 text-foreground ${className}`}>
      <AnimatePresence mode="popLayout">
        {files.map((file) => (
          <motion.li
            key={file.id}
            layout={reduced ? false : "position"}
            transition={{ type: "spring", stiffness: 440, damping: 32 }}
            className="relative min-w-0 max-w-[196px] flex-[1_1_156px]"
          >
            <FileCard file={file} onRemove={onRemove} locale={locale} />
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}
