"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, Check, RotateCcw, ShieldCheck } from "lucide-react";

export type VeilStatus = "idle" | "verifying" | "committing" | "done";

export interface ProcessingVeilRow {
  label: string;
  value: string;
  mono?: boolean;
}

export interface ProcessingVeilLabels {
  confirm: string;
  cancel: string;
  reset: string;
  verifying: string;
  committing: string;
  doneTitle: string;
  doneSubtitle: string;
  referenceLabel: string;
  timestampLabel: string;
}

export interface ProcessingVeilCardProps {
  /** Controlled processing state */
  status?: VeilStatus;
  /** Initial state when uncontrolled */
  defaultStatus?: VeilStatus;
  /** Fired whenever processing state changes */
  onStatusChange?: (status: VeilStatus) => void;
  /** Card action headline */
  title: string;
  /** Optional concise badge (e.g. scope or route tag) */
  badge?: string;
  /** Key-value action summary rows */
  rows: readonly ProcessingVeilRow[];
  /** Reference identifier shown on the confirmed receipt */
  referenceId?: string;
  /** Formatted timestamp shown on the confirmed receipt */
  timestamp?: string;
  /** Durations in ms for [verifying, committing] when running uncontrolled */
  stepDurations?: readonly [number, number];
  /** Override UI labels for localization */
  labels?: Partial<ProcessingVeilLabels>;
  /** Triggered when the user clicks confirm */
  onConfirm?: () => void;
  /** Triggered when the user cancels or presses Escape while processing */
  onCancel?: () => void;
  /** Triggered when the user resets from the done receipt */
  onReset?: () => void;
  /** Compact padding variant for tight showcase containers */
  dense?: boolean;
  className?: string;
}

const DEFAULT_LABELS: ProcessingVeilLabels = {
  confirm: "Confirm action",
  cancel: "Cancel",
  reset: "Done",
  verifying: "Verifying execution guardrails…",
  committing: "Committing changes to cluster…",
  doneTitle: "Action confirmed",
  doneSubtitle: "Execution receipt recorded and verified.",
  referenceLabel: "Reference",
  timestampLabel: "Verified at",
};

interface MistParticle {
  x: number;
  y: number;
  vy: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  radius: number;
  alpha: number;
}

function parseRgbLuminance(colorStr: string): number {
  const match = colorStr.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i);
  if (!match) return 0.15;
  return (
    (0.2126 * Number(match[1]) +
      0.7152 * Number(match[2]) +
      0.0722 * Number(match[3])) /
    255
  );
}

function createParticles(count: number): MistParticle[] {
  return Array.from({ length: count }, (_, i) => {
    const s1 = ((i * 0.6180339887) % 1 + 1) % 1;
    const s2 = ((i * 0.3819660113 + 0.17) % 1 + 1) % 1;
    const s3 = ((i * 0.7548776662 + 0.31) % 1 + 1) % 1;
    return {
      x: 0.08 + s1 * 0.84,
      y: s2,
      vy: 0.09 + s3 * 0.14,
      swayAmp: 0.012 + s2 * 0.024,
      swayFreq: 1.4 + s1 * 2.2,
      phase: s3 * Math.PI * 2,
      radius: 0.95 + s2 * 1.35,
      alpha: 0.25 + s1 * 0.5,
    };
  });
}

function OpticalVeilCanvas({ active, phase }: { active: boolean; phase: "verifying" | "committing" }) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const phaseRef = React.useRef(phase);

  React.useLayoutEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  React.useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const particles = createParticles(28);
    let rafId = 0;
    let lastNow = 0;
    let elapsed = 0;

    const isDark = () => parseRgbLuminance(getComputedStyle(canvas).color) > 0.55;

    const render = (now: number) => {
      rafId = 0;
      if (!canvas.isConnected) return;

      const reduced = reducedQuery.matches;
      const dt = lastNow ? Math.min(0.05, (now - lastNow) / 1000) : 0;
      lastNow = now;
      if (!reduced) elapsed += dt;

      const rect = canvas.getBoundingClientRect();
      const width = Math.max(1, Math.round(rect.width));
      const height = Math.max(1, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      const pxW = Math.round(width * dpr);
      const pxH = Math.round(height * dpr);

      if (canvas.width !== pxW || canvas.height !== pxH) {
        canvas.width = pxW;
        canvas.height = pxH;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const dark = isDark();
      const committing = phaseRef.current === "committing";
      const t = reduced ? 0.6 : elapsed;

      // Subtle drifting neutral-silver & ice-sky / warm-pearl optical mist blobs
      const blobs = [
        {
          cx: width * (0.32 + Math.sin(t * 0.9) * 0.16),
          cy: height * (0.48 + Math.cos(t * 0.75) * 0.14),
          r: Math.max(width, height) * 0.48,
          rgb: committing
            ? dark
              ? "52, 211, 153"
              : "16, 185, 129"
            : dark
              ? "125, 211, 252"
              : "56, 189, 248",
          alpha: dark ? 0.17 : 0.14,
        },
        {
          cx: width * (0.7 + Math.cos(t * 0.82 + 1.1) * 0.16),
          cy: height * (0.56 + Math.sin(t * 0.68) * 0.14),
          r: Math.max(width, height) * 0.44,
          rgb: dark ? "226, 232, 240" : "148, 163, 184",
          alpha: dark ? 0.14 : 0.13,
        },
      ];

      ctx.save();
      ctx.globalCompositeOperation = dark ? "screen" : "source-over";
      for (const b of blobs) {
        const g = ctx.createRadialGradient(b.cx, b.cy, 0, b.cx, b.cy, b.r);
        g.addColorStop(0, `rgba(${b.rgb}, ${b.alpha.toFixed(3)})`);
        g.addColorStop(0.55, `rgba(${b.rgb}, ${(b.alpha * 0.35).toFixed(3)})`);
        g.addColorStop(1, `rgba(${b.rgb}, 0)`);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, width, height);
      }

      // Rising micro-particles (disabled under prefers-reduced-motion)
      if (!reduced) {
        const moteRgb = dark ? "241, 245, 249" : "51, 65, 85";
        for (const p of particles) {
          p.y -= p.vy * dt * (committing ? 1.35 : 1);
          if (p.y < -0.05) p.y = 1.05;
          const xPos = (p.x + Math.sin(t * p.swayFreq + p.phase) * p.swayAmp) * width;
          const yPos = p.y * height;
          const edgeFade = Math.sin(Math.max(0, Math.min(1, p.y)) * Math.PI);
          const a = p.alpha * edgeFade * (dark ? 0.72 : 0.42);
          ctx.fillStyle = `rgba(${moteRgb}, ${a.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(xPos, yPos, p.radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();

      if (!reduced && !document.hidden) {
        rafId = requestAnimationFrame(render);
      }
    };

    const sync = () => {
      cancelAnimationFrame(rafId);
      rafId = 0;
      lastNow = 0;
      if (!document.hidden) render(performance.now());
    };

    render(performance.now());

    const mo = new MutationObserver(sync);
    for (let el: HTMLElement | null = canvas; el; el = el.parentElement) {
      mo.observe(el, {
        attributes: true,
        attributeFilter: ["class", "style", "data-theme", "data-stage-light"],
      });
    }
    document.addEventListener("visibilitychange", sync);
    reducedQuery.addEventListener("change", sync);

    return () => {
      cancelAnimationFrame(rafId);
      mo.disconnect();
      document.removeEventListener("visibilitychange", sync);
      reducedQuery.removeEventListener("change", sync);
    };
  }, [active]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 size-full text-foreground"
    />
  );
}

export function ProcessingVeilCard({
  status,
  defaultStatus = "idle",
  onStatusChange,
  title,
  badge,
  rows,
  referenceId = "CK-8492-A",
  timestamp = "14:28:06",
  stepDurations = [1150, 1250],
  labels,
  onConfirm,
  onCancel,
  onReset,
  dense = false,
  className = "",
}: ProcessingVeilCardProps) {
  const reducedMotion = Boolean(useReducedMotion());
  const [localStatus, setLocalStatus] = React.useState<VeilStatus>(defaultStatus);
  const currentStatus = status ?? localStatus;
  const copy = { ...DEFAULT_LABELS, ...labels };

  const timersRef = React.useRef<number[]>([]);
  const clearTimers = React.useCallback(() => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
  }, []);

  React.useEffect(() => clearTimers, [clearTimers]);

  const setStatusSafe = React.useCallback(
    (next: VeilStatus) => {
      if (status === undefined) setLocalStatus(next);
      onStatusChange?.(next);
    },
    [status, onStatusChange],
  );

  const isProcessing = currentStatus === "verifying" || currentStatus === "committing";

  React.useEffect(() => {
    if (!isProcessing) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      clearTimers();
      setStatusSafe("idle");
      onCancel?.();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isProcessing, clearTimers, setStatusSafe, onCancel]);

  const handleConfirm = () => {
    clearTimers();
    onConfirm?.();
    setStatusSafe("verifying");

    if (status === undefined) {
      const [d1, d2] = stepDurations;
      const t1 = window.setTimeout(() => {
        setStatusSafe("committing");
        const t2 = window.setTimeout(() => {
          setStatusSafe("done");
        }, d2);
        timersRef.current.push(t2);
      }, d1);
      timersRef.current.push(t1);
    }
  };

  const handleCancel = () => {
    clearTimers();
    setStatusSafe("idle");
    onCancel?.();
  };

  const handleReset = () => {
    clearTimers();
    setStatusSafe("idle");
    onReset?.();
  };

  const padClass = dense ? "p-4" : "p-5";

  return (
    <section
      aria-label={title}
      aria-busy={isProcessing}
      className={[
        "relative w-full max-w-[380px] min-w-0 overflow-hidden rounded-2xl bg-card text-foreground ring-1 ring-inset ring-foreground/[0.07] shadow-[0_1px_2px_rgba(0,0,0,0.04)]",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {/* Underlying Action Summary or Confirmed Receipt */}
      <motion.div
        animate={{
          opacity: isProcessing ? 0.28 : 1,
          scale: isProcessing && !reducedMotion ? 0.985 : 1,
        }}
        transition={
          reducedMotion
            ? { duration: 0 }
            : { duration: 0.26, ease: [0.22, 1, 0.36, 1] }
        }
        className={padClass}
      >
        <AnimatePresence mode="wait" initial={false}>
          {currentStatus === "done" ? (
            <motion.div
              key="receipt"
              initial={reducedMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
              transition={
                reducedMotion
                  ? { duration: 0 }
                  : { duration: 0.24, ease: [0.22, 1, 0.36, 1] }
              }
              className="space-y-3.5"
            >
              <div className="flex items-start gap-3">
                <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-emerald-500/12 text-emerald-600 ring-1 ring-inset ring-emerald-500/20 dark:text-emerald-400">
                  <Check aria-hidden="true" className="size-4 stroke-[2.25]" />
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-[15px] font-semibold tracking-tight text-foreground">
                    {copy.doneTitle}
                  </h3>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {copy.doneSubtitle}
                  </p>
                </div>
              </div>

              <dl className="divide-y divide-border/65 rounded-xl bg-muted/40 px-3 text-xs ring-1 ring-inset ring-foreground/[0.05]">
                <div className="flex items-center justify-between gap-3 py-2">
                  <dt className="text-muted-foreground">{copy.referenceLabel}</dt>
                  <dd className="font-mono font-medium text-foreground tabular-nums">
                    {referenceId}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3 py-2">
                  <dt className="text-muted-foreground">{copy.timestampLabel}</dt>
                  <dd className="font-mono text-foreground tabular-nums">{timestamp}</dd>
                </div>
                {rows[0] && (
                  <div className="flex items-center justify-between gap-3 py-2">
                    <dt className="text-muted-foreground">{rows[0].label}</dt>
                    <dd
                      className={`truncate font-medium text-foreground ${
                        rows[0].mono ? "font-mono tabular-nums" : ""
                      }`}
                    >
                      {rows[0].value}
                    </dd>
                  </div>
                )}
              </dl>

              <div className="flex items-center justify-end">
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-background px-3.5 text-[13px] font-medium text-foreground transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.96]"
                >
                  <RotateCcw aria-hidden="true" className="size-3.5" />
                  <span>{copy.reset}</span>
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="summary"
              initial={reducedMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0 }}
              transition={reducedMotion ? { duration: 0 } : { duration: 0.18 }}
              className="space-y-3.5"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  <ShieldCheck
                    aria-hidden="true"
                    className="size-4 shrink-0 text-muted-foreground"
                  />
                  <h3 className="truncate text-[15px] font-semibold tracking-tight text-foreground">
                    {title}
                  </h3>
                </div>
                {badge && (
                  <span className="shrink-0 rounded-md bg-muted px-2 py-0.5 font-mono text-[11px] text-muted-foreground tabular-nums">
                    {badge}
                  </span>
                )}
              </div>

              <dl className="divide-y divide-border/65 rounded-xl bg-muted/35 px-3 text-xs ring-1 ring-inset ring-foreground/[0.05]">
                {rows.map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between gap-3 py-2"
                  >
                    <dt className="shrink-0 text-muted-foreground">{row.label}</dt>
                    <dd
                      className={`truncate text-right font-medium text-foreground ${
                        row.mono ? "font-mono tabular-nums" : ""
                      }`}
                    >
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="flex items-center justify-end gap-2 pt-0.5">
                {onCancel && (
                  <button
                    type="button"
                    disabled={isProcessing}
                    onClick={handleCancel}
                    className="inline-flex h-8 cursor-pointer items-center justify-center rounded-full border border-border bg-card px-3.5 text-[13px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40 motion-safe:active:scale-[0.96]"
                  >
                    {copy.cancel}
                  </button>
                )}
                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={handleConfirm}
                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-foreground px-4 text-[13px] font-medium text-background transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 motion-safe:active:scale-[0.96]"
                >
                  <span>{copy.confirm}</span>
                  <ArrowRight aria-hidden="true" className="size-3.5" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Luminous Frosted Optical Mist Veil Overlay */}
      <AnimatePresence>
        {isProcessing && (
          <motion.div
            key="veil"
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={
              reducedMotion
                ? { duration: 0 }
                : { duration: 0.28, ease: [0.22, 1, 0.36, 1] }
            }
            role="status"
            aria-live="polite"
            className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-card/74 px-5 text-center backdrop-blur-md"
          >
            <OpticalVeilCanvas active={isProcessing} phase={currentStatus} />

            <div className="relative z-10 flex flex-col items-center gap-2.5">
              {/* Precision optical status ring */}
              <div className="relative flex size-10 items-center justify-center rounded-full border border-border/80 bg-card/85 shadow-xs">
                {reducedMotion ? (
                  <span className="size-2.5 rounded-full bg-sky-500 dark:bg-sky-400" />
                ) : (
                  <motion.span
                    aria-hidden="true"
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 1.4, ease: "linear" }}
                    className={`size-5 rounded-full border-2 border-border border-t-foreground ${
                      currentStatus === "committing"
                        ? "border-t-emerald-500 dark:border-t-emerald-400"
                        : "border-t-sky-500 dark:border-t-sky-400"
                    }`}
                  />
                )}
              </div>

              <div className="space-y-1">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.p
                    key={currentStatus}
                    initial={reducedMotion ? false : { opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -5 }}
                    transition={
                      reducedMotion
                        ? { duration: 0 }
                        : { duration: 0.2, ease: [0.22, 1, 0.36, 1] }
                    }
                    className="text-[13.5px] font-medium text-foreground"
                  >
                    {currentStatus === "verifying" ? copy.verifying : copy.committing}
                  </motion.p>
                </AnimatePresence>

                <p className="font-mono text-[11px] text-muted-foreground tabular-nums">
                  {currentStatus === "verifying" ? "01 / 02" : "02 / 02"}
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
