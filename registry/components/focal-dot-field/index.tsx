"use client";

import * as React from "react";
import { Check } from "lucide-react";

export type FocalFieldState = "generating" | "refining" | "complete";

export interface FocalDotFieldProps {
  /** Controlled generation state */
  state?: FocalFieldState;
  /** Optional status caption shown in the telemetry footer */
  label?: string;
  /** Optional numeric progress (0..100) rendered in tabular monospace */
  progress?: number;
  /** Optional secondary telemetry token (e.g. step or resolution) */
  meta?: string;
  /** Grid dimension per axis (defaults to 18x18) */
  gridSize?: number;
  /** Interactive pointer gravitational attraction on hover/drag */
  interactive?: boolean;
  /** Render the crisp telemetry footer bar */
  showFooter?: boolean;
  /** Accessible label for the field region */
  ariaLabel?: string;
  className?: string;
}

const DEFAULT_LABELS: Record<FocalFieldState, string> = {
  generating: "Generating",
  refining: "Refining",
  complete: "Complete",
};

function parseRgb(colorStr: string): [number, number, number] {
  const match = colorStr.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i);
  if (!match) return [24, 24, 27];
  return [Number(match[1]), Number(match[2]), Number(match[3])];
}

export function FocalDotField({
  state = "generating",
  label,
  progress,
  meta,
  gridSize = 18,
  interactive = true,
  showFooter = true,
  ariaLabel,
  className = "",
}: FocalDotFieldProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const stateRef = React.useRef<FocalFieldState>(state);
  const pointerRef = React.useRef<{ x: number; y: number; active: boolean; strength: number }>({
    x: 0.5,
    y: 0.5,
    active: false,
    strength: 0,
  });
  const invalidateRef = React.useRef<(() => void) | null>(null);

  const clampedGrid = Math.max(8, Math.min(28, Math.round(gridSize)));

  React.useLayoutEffect(() => {
    stateRef.current = state;
    invalidateRef.current?.();
  }, [state, clampedGrid, className]);

  React.useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!container || !canvas || !ctx) return;

    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = true;
    let rafId = 0;
    let lastNow = 0;
    let elapsed = 0;

    // Smoothly interpolated mode weights
    let refineMix = stateRef.current === "refining" ? 1 : 0;
    let completeMix = stateRef.current === "complete" ? 1 : 0;
    let settlePulse = 0;
    let prevState = stateRef.current;

    const schedule = () => {
      if (visible && !document.hidden && !rafId) {
        rafId = requestAnimationFrame(render);
      }
    };

    const render = (now: number) => {
      rafId = 0;
      if (!canvas.isConnected) return;

      const reduced = reducedQuery.matches;
      const dt = lastNow ? Math.min(0.05, (now - lastNow) / 1000) : 0;
      lastNow = now;
      if (!reduced) elapsed += dt;

      const current = stateRef.current;
      if (current !== prevState) {
        if (current === "complete") settlePulse = 1;
        prevState = current;
      }

      const rect = canvas.getBoundingClientRect();
      const width = Math.max(1, Math.round(rect.width));
      const height = Math.max(1, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      const pxW = Math.round(width * dpr);
      const pxH = Math.round(height * dpr);

      if (canvas.width !== pxW || canvas.height !== pxH) {
        canvas.width = pxW;
        canvas.height = pxH;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const rate = reduced || !dt ? 1 : 1 - Math.exp(-7.5 * dt);
      const targetRefine = current === "refining" ? 1 : 0;
      const targetComplete = current === "complete" ? 1 : 0;
      refineMix += (targetRefine - refineMix) * rate;
      completeMix += (targetComplete - completeMix) * rate;
      settlePulse = reduced ? 0 : Math.max(0, settlePulse - dt * 1.15);

      const ptr = pointerRef.current;
      const ptrTarget = !reduced && interactive && ptr.active ? 1 : 0;
      ptr.strength += (ptrTarget - ptr.strength) * (reduced || !dt ? 1 : 1 - Math.exp(-12 * dt));

      const [fgR, fgG, fgB] = parseRgb(getComputedStyle(canvas).color);
      const isDark = (0.2126 * fgR + 0.7152 * fgG + 0.0722 * fgB) / 255 > 0.55;
      const skyTint: [number, number, number] = isDark ? [125, 211, 252] : [14, 165, 233];
      const emeraldTint: [number, number, number] = isDark ? [52, 211, 153] : [5, 150, 105];

      const t = reduced ? 1.45 : elapsed;

      // Two smoothly orbiting gravitational focal points (normalized 0..1)
      const orbitAmp = (0.31 - refineMix * 0.14) * (1 - completeMix * 0.72);
      const f1x = 0.5 + Math.cos(t * 0.92) * orbitAmp + Math.sin(t * 0.41) * 0.05 * (1 - completeMix);
      const f1y = 0.5 + Math.sin(t * 0.73) * orbitAmp;
      const f2x = 0.5 + Math.cos(t * 0.67 + Math.PI * 1.08) * orbitAmp;
      const f2y = 0.5 + Math.sin(t * 1.04 + 0.9) * orbitAmp * 0.9;

      const pad = Math.min(width, height) * 0.095;
      const spanX = width - pad * 2;
      const spanY = height - pad * 2;
      const step = Math.min(spanX, spanY) / Math.max(1, clampedGrid - 1);
      const minRadius = Math.max(0.85, step * 0.11);
      const maxRadius = Math.max(2.1, step * 0.36);

      const sigma = 0.23 - refineMix * 0.05;
      const invTwoSigmaSq = 1 / (2 * sigma * sigma);
      const ptrInvSigmaSq = 1 / (2 * 0.18 * 0.18);

      for (let row = 0; row < clampedGrid; row++) {
        const ny = clampedGrid === 1 ? 0.5 : row / (clampedGrid - 1);
        const y = pad + ny * spanY;

        for (let col = 0; col < clampedGrid; col++) {
          const nx = clampedGrid === 1 ? 0.5 : col / (clampedGrid - 1);
          const x = pad + nx * spanX;

          const d1Sq = (nx - f1x) ** 2 + (ny - f1y) ** 2;
          const d2Sq = (nx - f2x) ** 2 + (ny - f2y) ** 2;
          const g1 = Math.exp(-d1Sq * invTwoSigmaSq);
          const g2 = Math.exp(-d2Sq * invTwoSigmaSq);

          // Harmonic phase breathing around the orbiting foci
          const d1 = Math.sqrt(d1Sq);
          const d2 = Math.sqrt(d2Sq);
          const ripple = reduced
            ? 0
            : 0.08 * Math.sin(d1 * 14 - t * 3.1) * g1 +
              0.08 * Math.sin(d2 * 14 - t * 2.7) * g2;

          // Optional pointer gravitational attraction
          let gPtr = 0;
          if (ptr.strength > 0.005) {
            const dpSq = (nx - ptr.x) ** 2 + (ny - ptr.y) ** 2;
            gPtr = Math.exp(-dpSq * ptrInvSigmaSq) * ptr.strength * 0.92;
          }

          // Active generating/refining energy
          const activeField = Math.min(1, Math.max(0, (g1 + g2 * 0.92 + gPtr) * 0.78 + ripple));

          // Complete architectural symmetry pattern (calm centered ring + diamond)
          const dc = Math.hypot(nx - 0.5, ny - 0.5);
          const completeRing = Math.exp(-((dc - 0.24) ** 2) / (2 * 0.065 * 0.065)) * 0.65;
          const completeCore = Math.exp(-(dc * dc) / (2 * 0.09 * 0.09)) * 0.45;
          const pulseWave =
            settlePulse > 0
              ? Math.exp(-((dc - (1 - settlePulse) * 0.65) ** 2) / (2 * 0.055 * 0.055)) *
                settlePulse *
                0.7
              : 0;
          const completeField = Math.min(1, completeRing + completeCore + pulseWave + gPtr * 0.6);

          const energy = activeField * (1 - completeMix) + completeField * completeMix;

          // Gentle gravitational pull toward nearby focal center (subtle precision displacement)
          const pullScale = step * 0.16 * (1 - completeMix * 0.7);
          const pullX = ((f1x - nx) * g1 + (f2x - nx) * g2) * pullScale;
          const pullY = ((f1y - ny) * g1 + (f2y - ny) * g2) * pullScale;

          const radius = minRadius + (maxRadius - minRadius) * energy ** 1.15;
          const alpha = 0.14 + energy * 0.78;

          // Restrained semantic core tint only on the highest-energy focal dots
          const tintAmount = Math.max(0, (energy - 0.62) / 0.38) * (completeMix > 0.5 ? 0.55 : 0.42);
          const targetTint = completeMix > 0.5 ? emeraldTint : skyTint;
          const r = Math.round(fgR + (targetTint[0] - fgR) * tintAmount);
          const g = Math.round(fgG + (targetTint[1] - fgG) * tintAmount);
          const b = Math.round(fgB + (targetTint[2] - fgB) * tintAmount);

          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(x + pullX, y + pullY, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      const settledComplete =
        current === "complete" &&
        completeMix > 0.995 &&
        settlePulse <= 0.001 &&
        ptr.strength <= 0.005;

      if (!reduced && !settledComplete) {
        schedule();
      }
    };

    const sync = () => {
      cancelAnimationFrame(rafId);
      rafId = 0;
      lastNow = 0;
      if (visible && !document.hidden) {
        render(performance.now());
      }
    };

    invalidateRef.current = () => {
      if (reducedQuery.matches) {
        render(performance.now());
      } else {
        schedule();
      }
    };

    // Paint initial frame immediately
    render(performance.now());

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    io.observe(container);

    const ro = new ResizeObserver(() => {
      invalidateRef.current?.();
    });
    ro.observe(container);

    const mo = new MutationObserver(() => {
      invalidateRef.current?.();
    });
    for (let el: HTMLElement | null = container; el; el = el.parentElement) {
      mo.observe(el, {
        attributes: true,
        attributeFilter: ["class", "style", "data-theme", "data-stage-light"],
      });
    }

    document.addEventListener("visibilitychange", sync);
    reducedQuery.addEventListener("change", sync);

    return () => {
      invalidateRef.current = null;
      cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      mo.disconnect();
      document.removeEventListener("visibilitychange", sync);
      reducedQuery.removeEventListener("change", sync);
    };
  }, [clampedGrid, interactive]);

  const updatePointer = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!interactive) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    pointerRef.current.x = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    pointerRef.current.y = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
    pointerRef.current.active = true;
    invalidateRef.current?.();
  };

  const clearPointer = () => {
    pointerRef.current.active = false;
    invalidateRef.current?.();
  };

  const resolvedLabel = label ?? DEFAULT_LABELS[state];
  const clampedProgress =
    typeof progress === "number" && Number.isFinite(progress)
      ? Math.max(0, Math.min(100, Math.round(progress)))
      : undefined;

  return (
    <section
      ref={containerRef}
      aria-label={ariaLabel ?? `${resolvedLabel} dot matrix field`}
      className={[
        "flex w-full max-w-[272px] min-w-0 flex-col overflow-hidden rounded-2xl bg-card text-foreground ring-1 ring-inset ring-foreground/[0.07] shadow-[0_1px_2px_rgba(0,0,0,0.04)]",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div className="relative aspect-square w-full bg-muted/25">
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          onPointerMove={updatePointer}
          onPointerEnter={updatePointer}
          onPointerDown={updatePointer}
          onPointerLeave={clearPointer}
          onPointerCancel={clearPointer}
          onPointerUp={(event) => {
            if (event.pointerType !== "mouse") clearPointer();
          }}
          className={`size-full touch-none select-none ${interactive ? "cursor-crosshair" : ""}`}
        />
      </div>

      {showFooter && (
        <div
          aria-live="polite"
          className="flex items-center justify-between gap-2 border-t border-border/70 px-3.5 py-2.5 text-xs"
        >
          <div className="flex min-w-0 items-center gap-2">
            {state === "complete" ? (
              <span className="inline-flex size-4 shrink-0 items-center justify-center rounded-full bg-emerald-500/12 text-emerald-600 dark:text-emerald-400">
                <Check aria-hidden="true" className="size-2.5 stroke-[2.5]" />
              </span>
            ) : (
              <span
                aria-hidden="true"
                className={`size-2 shrink-0 rounded-full ${
                  state === "refining"
                    ? "bg-amber-500 dark:bg-amber-400"
                    : "bg-sky-500 dark:bg-sky-400"
                }`}
              />
            )}
            <span className="truncate font-medium text-foreground">{resolvedLabel}</span>
          </div>

          <div className="flex shrink-0 items-center gap-2 font-mono text-[11px] text-muted-foreground tabular-nums">
            {meta && <span>{meta}</span>}
            {clampedProgress !== undefined && <span>{clampedProgress}%</span>}
          </div>
        </div>
      )}
    </section>
  );
}
