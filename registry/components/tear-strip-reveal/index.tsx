"use client";

import * as React from "react";
import { Check, Copy, GripVertical, Lock, RotateCcw, Scissors } from "lucide-react";
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";

export interface TearStripRevealLabels {
  pullHint: string;
  pullAriaLabel: string;
  sealedBadge: string;
  revealedBadge: string;
  sealedPlaceholder: string;
  copy: string;
  copied: string;
  reseal: string;
  revealedAnnouncement: string;
}

export interface TearStripRevealProps {
  /** Card heading shown above the payload */
  title: string;
  /** Optional subtitle or metadata line */
  subtitle?: string;
  /** Secret payload text revealed after tearing (e.g. API token, invite code) */
  payload?: string;
  /** Optional custom revealed body rendered below/instead of payload */
  children?: React.ReactNode;
  /** Controlled revealed state */
  revealed?: boolean;
  /** Uncontrolled initial revealed state */
  defaultRevealed?: boolean;
  /** Fired whenever revealed state changes */
  onRevealedChange?: (revealed: boolean) => void;
  /** Fired once when the tear crosses threshold and opens */
  onReveal?: () => void;
  /** Fired when resealed back to closed state */
  onReseal?: () => void;
  /** Progress ratio required to snap open (0.5 - 0.98) */
  threshold?: number;
  /** Allow resealing after reveal */
  resealable?: boolean;
  /** Allow copying payload text when revealed */
  copyable?: boolean;
  /** Accessible & UI copy overrides */
  labels?: Partial<TearStripRevealLabels>;
  className?: string;
}

interface PaperFleck {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  rot: number;
  vrot: number;
  alpha: number;
  decay: number;
  tone: number;
}

const DEFAULT_LABELS: TearStripRevealLabels = {
  pullHint: "向右撕开封条",
  pullAriaLabel: "向右拖动或按 Enter 撕开封条",
  sealedBadge: "已密封",
  revealedBadge: "已启封",
  sealedPlaceholder: "•••• •••• •••• ••••",
  copy: "复制内容",
  copied: "已复制",
  reseal: "重新密封",
  revealedAnnouncement: "封条已撕开，内容已显示",
};

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];
const EASE_IN: [number, number, number, number] = [0.4, 0, 1, 1];
const SNAP_BACK_SPRING = { type: "spring" as const, stiffness: 420, damping: 32 };

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

export function TearStripReveal({
  title,
  subtitle,
  payload,
  children,
  revealed,
  defaultRevealed = false,
  onRevealedChange,
  onReveal,
  onReseal,
  threshold = 0.88,
  resealable = true,
  copyable = true,
  labels,
  className = "",
}: TearStripRevealProps) {
  const text = { ...DEFAULT_LABELS, ...labels };
  const reduced = Boolean(useReducedMotion());
  const safeThreshold = clamp(threshold, 0.5, 0.98);

  const [uncontrolledRevealed, setUncontrolledRevealed] = React.useState(defaultRevealed);
  const isControlled = revealed !== undefined;
  const isRevealed = isControlled ? revealed : uncontrolledRevealed;

  const [isDragging, setIsDragging] = React.useState(false);
  const [percent, setPercent] = React.useState(isRevealed ? 100 : 0);
  const [copied, setCopied] = React.useState(false);

  const progress = useMotionValue(isRevealed ? 1 : 0);
  const trackRef = React.useRef<HTMLDivElement | null>(null);
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const dragOriginRef = React.useRef<{ pointerId: number; startX: number; baseProgress: number; width: number } | null>(null);
  const rafRef = React.useRef<number | null>(null);
  const copyTimerRef = React.useRef<number | null>(null);
  const springStopRef = React.useRef<(() => void) | null>(null);

  // Derived Motion values for tactile strip peel & curl
  const intactClip = useTransform(progress, (p) => `inset(0 0 0 ${Math.round(p * 1000) / 10}%)`);
  const curlLeft = useTransform(progress, (p) => `${Math.round(p * 1000) / 10}%`);
  const curlWidth = useTransform(progress, (p) => Math.min(72, p * 86));
  const curlRotate = useTransform(progress, [0, 0.5, 1], [0, -11, -18]);
  const curlLift = useTransform(progress, [0, 0.5, 1], [0, -4, -9]);
  const curlOpacity = useTransform(progress, [0, 0.04, 1], [0, 1, 0.96]);
  const tearFillWidth = useTransform(progress, (p) => `${Math.round(p * 1000) / 10}%`);

  // Sync external controlled revealed changes
  React.useEffect(() => {
    springStopRef.current?.();
    if (isRevealed) {
      progress.jump(1);
      setPercent(100);
    } else {
      progress.jump(0);
      setPercent(0);
    }
  }, [isRevealed, progress]);

  // Cleanup all async handles on unmount
  React.useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      springStopRef.current?.();
    };
  }, []);

  // Restrained monochrome paper confetti & perforation dust burst along seam
  const firePaperBurst = React.useCallback(() => {
    if (reduced) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dark = document.documentElement.classList.contains("dark");
    const seamY = 48;
    const count = 42;
    const flecks: PaperFleck[] = Array.from({ length: count }, (_, idx) => {
      const ratio = (idx + Math.random() * 0.6) / count;
      const x = 14 + ratio * (rect.width - 28);
      const speed = 45 + Math.random() * 145;
      const angle = -Math.PI * 0.15 - Math.random() * Math.PI * 0.72;
      return {
        x,
        y: seamY + (Math.random() - 0.5) * 8,
        vx: Math.cos(angle) * speed + 35,
        vy: Math.sin(angle) * speed - 20,
        w: 2.5 + Math.random() * 4.5,
        h: 1.5 + Math.random() * 2.5,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 10,
        alpha: 0.72 + Math.random() * 0.25,
        decay: 0.85 + Math.random() * 0.6,
        tone: Math.random(),
      };
    });

    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, rect.width, rect.height);

      let alive = 0;
      for (const f of flecks) {
        if (f.alpha <= 0.01) continue;
        f.vx *= Math.pow(0.24, dt);
        f.vy += 310 * dt;
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        f.rot += f.vrot * dt;
        f.alpha -= f.decay * dt;

        if (f.alpha > 0.01) {
          alive++;
          ctx.save();
          ctx.translate(f.x, f.y);
          ctx.rotate(f.rot);
          ctx.globalAlpha = Math.max(0, f.alpha);
          if (dark) {
            const lum = Math.round(175 + f.tone * 68);
            ctx.fillStyle = `rgb(${lum}, ${lum - 2}, ${lum - 6})`;
          } else {
            const lum = Math.round(32 + f.tone * 95);
            ctx.fillStyle = `rgb(${lum}, ${lum}, ${lum})`;
          }
          ctx.fillRect(-f.w / 2, -f.h / 2, f.w, f.h);
          ctx.restore();
        }
      }

      if (alive > 0) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, rect.width, rect.height);
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [reduced]);

  const completeTear = React.useCallback(() => {
    springStopRef.current?.();
    progress.jump(1);
    setPercent(100);
    setIsDragging(false);
    dragOriginRef.current = null;
    if (!isControlled) setUncontrolledRevealed(true);
    onRevealedChange?.(true);
    onReveal?.();
    firePaperBurst();
  }, [firePaperBurst, isControlled, onReveal, onRevealedChange, progress]);

  const snapBack = React.useCallback(() => {
    springStopRef.current?.();
    if (reduced) {
      progress.jump(0);
      setPercent(0);
      return;
    }
    const ctrl = animate(progress, 0, {
      ...SNAP_BACK_SPRING,
      onUpdate: (latest) => setPercent(Math.round(latest * 100)),
    });
    springStopRef.current = () => ctrl.stop();
  }, [progress, reduced]);

  const animateFullTear = React.useCallback(() => {
    if (isRevealed) return;
    if (reduced) {
      completeTear();
      return;
    }
    springStopRef.current?.();
    const ctrl = animate(progress, 1, {
      duration: 0.36,
      ease: EASE_OUT,
      onUpdate: (latest) => setPercent(Math.round(latest * 100)),
      onComplete: () => completeTear(),
    });
    springStopRef.current = () => ctrl.stop();
  }, [completeTear, isRevealed, progress, reduced]);

  const handleReseal = () => {
    springStopRef.current?.();
    progress.jump(0);
    setPercent(0);
    setCopied(false);
    if (!isControlled) setUncontrolledRevealed(false);
    onRevealedChange?.(false);
    onReseal?.();
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (isRevealed || event.button !== 0) return;
    const track = trackRef.current;
    if (!track) return;
    springStopRef.current?.();
    const rect = track.getBoundingClientRect();
    const usableWidth = Math.max(80, rect.width - 44);
    event.currentTarget.setPointerCapture(event.pointerId);
    dragOriginRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      baseProgress: progress.get(),
      width: usableWidth,
    };
    setIsDragging(true);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragOriginRef.current;
    if (!drag || drag.pointerId !== event.pointerId || isRevealed) return;
    const delta = (event.clientX - drag.startX) / drag.width;
    const next = clamp(drag.baseProgress + delta, 0, 1);
    progress.set(next);
    setPercent(Math.round(next * 100));
    if (next >= safeThreshold) {
      try {
        event.currentTarget.releasePointerCapture(event.pointerId);
      } catch {
        // already released
      }
      completeTear();
    }
  };

  const handlePointerEnd = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragOriginRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    dragOriginRef.current = null;
    setIsDragging(false);
    if (!isRevealed) {
      if (progress.get() >= safeThreshold) {
        completeTear();
      } else {
        snapBack();
      }
    }
  };

  const handleSliderKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (isRevealed) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      animateFullTear();
      return;
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      const next = clamp(progress.get() + 0.18, 0, 1);
      progress.set(next);
      setPercent(Math.round(next * 100));
      if (next >= safeThreshold) completeTear();
      return;
    }
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      const next = clamp(progress.get() - 0.18, 0, 1);
      progress.set(next);
      setPercent(Math.round(next * 100));
    }
  };

  const handleCopy = async () => {
    if (!payload) return;
    try {
      await navigator.clipboard.writeText(payload);
    } catch {
      // Fallback ignored if clipboard is blocked
    }
    setCopied(true);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div
      className={`relative w-full max-w-full min-w-0 overflow-hidden rounded-2xl border border-border/80 bg-card text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_rgba(0,0,0,0.05)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.4),0_8px_26px_rgba(0,0,0,0.35)] ${className}`}
    >
      {/* Subtle monochrome paper-burst canvas overlay */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-30 h-full w-full"
      />

      {/* Perforated top tear-strip header */}
      <AnimatePresence initial={false} mode="wait">
        {!isRevealed ? (
          <motion.div
            key="sealed-strip"
            initial={reduced ? false : { opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0, transition: reduced ? { duration: 0 } : { duration: 0.22, ease: EASE_OUT } }}
            exit={{
              opacity: 0,
              x: reduced ? 0 : 28,
              rotate: reduced ? 0 : -4,
              transition: reduced ? { duration: 0 } : { duration: 0.2, ease: EASE_IN },
            }}
            className="relative"
          >
            <div
              ref={trackRef}
              role="slider"
              tabIndex={0}
              aria-label={text.pullAriaLabel}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={percent}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerEnd}
              onPointerCancel={handlePointerEnd}
              onKeyDown={handleSliderKeyDown}
              className={[
                "relative flex h-12 w-full select-none touch-none items-center overflow-hidden bg-muted/65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                isDragging ? "cursor-grabbing" : "cursor-grab",
              ].join(" ")}
            >
              {/* Revealed recessed channel underneath the torn portion */}
              <div className="pointer-events-none absolute inset-0 flex items-center justify-between px-4">
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground/80">
                  {percent > 4 ? `${percent}%` : ""}
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground/60">
                  {text.sealedBadge}
                </span>
              </div>

              {/* Subtle recessed progress groove */}
              <motion.div
                aria-hidden="true"
                style={{ width: tearFillWidth }}
                className={
                  reduced
                    ? "pointer-events-none absolute inset-y-0 left-0 z-20 bg-foreground/10"
                    : "pointer-events-none absolute inset-y-0 left-0 bg-foreground/[0.045]"
                }
              />

              {/* Intact top paper strip (clips away cleanly as user pulls right) */}
              <motion.div
                style={{ clipPath: reduced ? undefined : intactClip }}
                className="relative z-10 flex h-full w-full items-center justify-between bg-card px-3.5"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg border border-border/80 bg-muted/70 text-foreground shadow-[0_1px_1px_rgba(0,0,0,0.04)]">
                    <GripVertical className="size-3.5" />
                  </span>
                  <span className="truncate text-[13px] font-medium text-foreground">
                    {text.pullHint}
                  </span>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[11px] tabular-nums text-muted-foreground">
                  <Scissors className="size-3.5" />
                  <span>{percent}%</span>
                </span>
              </motion.div>

              {/* Curling peeled-back paper flap */}
              {!reduced && (
                <motion.div
                  aria-hidden="true"
                  style={{
                    left: curlLeft,
                    width: curlWidth,
                    rotate: curlRotate,
                    y: curlLift,
                    opacity: curlOpacity,
                    transformOrigin: "left bottom",
                  }}
                  className="pointer-events-none absolute inset-y-0.5 z-20 -translate-x-full rounded-r-md border border-border/80 bg-gradient-to-l from-muted via-card to-muted/80 shadow-[-4px_6px_14px_rgba(0,0,0,0.12)] dark:shadow-[-4px_6px_16px_rgba(0,0,0,0.5)]"
                />
              )}
            </div>

            {/* Perforated seam with side cutouts */}
            <div className="relative flex h-0 items-center" aria-hidden="true">
              <div className="w-full border-t border-dashed border-border" />
              <span className="absolute -left-2 size-4 rounded-full border border-border/80 bg-background" />
              <span className="absolute -right-2 size-4 rounded-full border border-border/80 bg-background" />
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="unsealed-header"
            initial={reduced ? false : { opacity: 0 }}
            animate={{ opacity: 1, transition: reduced ? { duration: 0 } : { duration: 0.24, ease: EASE_OUT } }}
            className="flex h-10 items-center justify-between border-b border-dashed border-border/80 bg-muted/35 px-4"
          >
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
              <span className="size-1.5 rounded-full bg-emerald-500" />
              {text.revealedBadge}
            </span>
            {resealable && (
              <button
                type="button"
                onClick={handleReseal}
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-2.5 text-[12px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96]"
              >
                <RotateCcw className="size-3.5" />
                <span>{text.reseal}</span>
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Card body: sealed mask vs unveiled payload */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="truncate text-[14px] font-semibold tracking-tight text-foreground">
              {title}
            </h3>
            {subtitle && (
              <p className="mt-0.5 truncate text-[12px] text-muted-foreground">{subtitle}</p>
            )}
          </div>
          {!isRevealed && (
            <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
              <Lock className="size-3.5" />
            </span>
          )}
        </div>

        <div className="mt-3.5">
          <AnimatePresence mode="wait" initial={false}>
            {!isRevealed ? (
              <motion.div
                key="sealed-body"
                initial={reduced ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, transition: reduced ? { duration: 0 } : { duration: 0.14 } }}
                className="flex h-11 items-center justify-between rounded-xl border border-border/70 bg-muted/45 px-3.5"
              >
                <span className="select-none font-mono text-[13px] tracking-[0.16em] text-muted-foreground/75">
                  {text.sealedPlaceholder}
                </span>
                <span className="rounded-md bg-background/80 px-1.5 py-0.5 font-mono text-[10px] tabular-nums text-muted-foreground">
                  {Math.round(safeThreshold * 100)}%
                </span>
              </motion.div>
            ) : (
              <motion.div
                key="revealed-body"
                initial={reduced ? false : { opacity: 0, y: 6 }}
                animate={{
                  opacity: 1,
                  y: 0,
                  transition: reduced ? { duration: 0 } : { duration: 0.28, ease: EASE_OUT },
                }}
                className="space-y-2.5"
              >
                {payload && (
                  <div className="flex items-center justify-between gap-2 rounded-xl border border-border bg-muted/40 px-3 py-2">
                    <code className="min-w-0 flex-1 truncate font-mono text-[13px] font-medium tabular-nums text-foreground">
                      {payload}
                    </code>
                    {copyable && (
                      <button
                        type="button"
                        onClick={handleCopy}
                        className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-foreground px-3 text-[12px] font-medium text-background transition-colors hover:bg-foreground/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96]"
                      >
                        {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                        <span>{copied ? text.copied : text.copy}</span>
                      </button>
                    )}
                  </div>
                )}
                {children}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <span className="sr-only" role="status" aria-live="polite">
        {isRevealed ? text.revealedAnnouncement : ""}
      </span>
    </div>
  );
}

export default TearStripReveal;
