"use client";

import * as React from "react";

export type DotMatrixStatusValue =
  | "idle"
  | "queued"
  | "thinking"
  | "searching"
  | "done"
  | "error";

export interface DotMatrixStatusProps {
  /** Current semantic agent status */
  status?: DotMatrixStatusValue;
  /** Visible status text label */
  label?: string;
  /** Grid resolution of the LED dot matrix (5x5 or 7x7) */
  matrixSize?: 5 | 7;
  /** Show an elapsed timer on the right side of the pill */
  showElapsed?: boolean;
  /** Externally controlled elapsed time in seconds (overrides internal counter) */
  elapsedSeconds?: number;
  /** Pill density preset */
  size?: "sm" | "md" | "lg";
  /** Optional click handler; renders an interactive button when provided */
  onClick?: () => void;
  /** Optional wrapper classes */
  className?: string;
}

const DEFAULT_LABELS: Record<DotMatrixStatusValue, string> = {
  idle: "Ready",
  queued: "Queued",
  thinking: "Thinking",
  searching: "Searching",
  done: "Complete",
  error: "Interrupted",
};

const TONE_CLASS: Record<DotMatrixStatusValue, string> = {
  idle: "text-foreground",
  queued: "text-foreground",
  thinking: "text-foreground",
  searching: "text-sky-600 dark:text-sky-400",
  done: "text-emerald-600 dark:text-emerald-400",
  error: "text-rose-600 dark:text-rose-400",
};

const SIZE_CONFIG = {
  sm: {
    pill: "h-8 gap-2 pl-1.5 pr-3 text-[12px]",
    well: "p-1",
    canvasPx: 15,
    timer: "text-[11px]",
  },
  md: {
    pill: "h-9 gap-2.5 pl-1.5 pr-3.5 text-[13px]",
    well: "p-1.5",
    canvasPx: 18,
    timer: "text-[12px]",
  },
  lg: {
    pill: "h-11 gap-3 pl-2 pr-4 text-[14px]",
    well: "p-1.5",
    canvasPx: 22,
    timer: "text-[13px]",
  },
} as const;

const CHECK_PATH_5: ReadonlyArray<[number, number]> = [
  [3, 0],
  [4, 1],
  [3, 2],
  [2, 3],
  [1, 4],
];

const CHECK_PATH_7: ReadonlyArray<[number, number]> = [
  [3, 0],
  [4, 1],
  [5, 2],
  [4, 3],
  [3, 4],
  [2, 5],
  [1, 6],
];

function getPerimeterRing(n: number): Array<[number, number]> {
  const ring: Array<[number, number]> = [];
  for (let c = 0; c < n; c++) ring.push([0, c]);
  for (let r = 1; r < n; r++) ring.push([r, n - 1]);
  for (let c = n - 2; c >= 0; c--) ring.push([n - 1, c]);
  for (let r = n - 2; r >= 1; r--) ring.push([r, 0]);
  return ring;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function sampleCssRgb(el: HTMLElement): { r: number; g: number; b: number } {
  const colorStr = getComputedStyle(el).color || "rgb(23, 23, 23)";
  if (typeof document === "undefined") return { r: 23, g: 23, b: 23 };
  const probe = document.createElement("canvas");
  probe.width = 1;
  probe.height = 1;
  const pCtx = probe.getContext("2d", { willReadFrequently: true });
  if (!pCtx) return { r: 23, g: 23, b: 23 };
  pCtx.fillStyle = colorStr;
  pCtx.fillRect(0, 0, 1, 1);
  const d = pCtx.getImageData(0, 0, 1, 1).data;
  return { r: d[0], g: d[1], b: d[2] };
}

function computeMatrixFrame(
  n: number,
  status: DotMatrixStatusValue,
  t: number,
  reduced: boolean,
  out: Float32Array,
  ring: Array<[number, number]>,
) {
  const half = (n - 1) / 2;

  if (status === "idle") {
    const breath = reduced ? 0.85 : 0.45 + 0.45 * (0.5 + 0.5 * Math.sin(t * 2.1));
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        const dist = Math.hypot(r - half, c - half);
        let val = 0;
        if (dist < 0.75) {
          val = breath;
        } else if (dist < 1.5) {
          val = breath * 0.25;
        } else if ((r === 0 || r === n - 1) && (c === 0 || c === n - 1)) {
          val = 0.26;
        }
        out[r * n + c] = val;
      }
    }
    return;
  }

  if (status === "queued") {
    const phase = reduced ? 1.5 : t * 4.4;
    for (let r = 0; r < n; r++) {
      const rowDist = Math.abs(r - half);
      const rowWeight = rowDist <= 0.6 ? 1 : rowDist <= 1.6 ? 0.55 : 0.14;
      for (let c = 0; c < n; c++) {
        const wave = 0.5 + 0.5 * Math.sin(c * 1.15 - phase);
        const crest = Math.pow(wave, 2.2);
        out[r * n + c] = clamp(crest * rowWeight, 0, 1);
      }
    }
    return;
  }

  if (status === "thinking") {
    // Diagonal harmonic field + orbiting perimeter cursor
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (reduced) {
          const manhattan = Math.abs(r - half) + Math.abs(c - half);
          out[r * n + c] = manhattan <= half ? 0.85 : 0.12;
        } else {
          const diag = Math.sin((r + c) * 0.85 - t * 4.6) * 0.5 + 0.5;
          const dist = Math.hypot(r - half, c - half);
          const radial = Math.cos(dist * 1.3 - t * 3.4) * 0.5 + 0.5;
          out[r * n + c] = clamp(diag * 0.45 + radial * 0.4, 0, 0.82);
        }
      }
    }
    if (!reduced) {
      const len = ring.length;
      const head = (t * 10.5) % len;
      for (let k = 0; k < 5; k++) {
        const idx = (Math.floor(head) - k + len) % len;
        const [rr, cc] = ring[idx];
        const trail = 1 - k * 0.2;
        const pos = rr * n + cc;
        out[pos] = Math.max(out[pos], trail);
      }
    }
    return;
  }

  if (status === "searching") {
    // Rotating radar sweep with trailing phosphor decay
    const sweepAngle = reduced ? -Math.PI / 4 : (t * 3.8) % (Math.PI * 2);
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        const dx = c - half;
        const dy = r - half;
        const dist = Math.hypot(dx, dy);
        if (dist < 0.25) {
          out[r * n + c] = 0.85;
          continue;
        }
        if (reduced) {
          out[r * n + c] = r === Math.floor(half) || c === Math.floor(half) ? 0.8 : 0.12;
          continue;
        }
        const angle = Math.atan2(dy, dx);
        let diff = (sweepAngle - angle) % (Math.PI * 2);
        if (diff < 0) diff += Math.PI * 2;
        const tail = diff < 1.65 ? Math.pow(1 - diff / 1.65, 1.9) : 0;
        const ringMask = dist <= half + 0.45 ? 1 : 0.3;
        out[r * n + c] = clamp(tail * ringMask, 0, 1);
      }
    }
    return;
  }

  if (status === "done") {
    out.fill(0);
    const path = n === 5 ? CHECK_PATH_5 : CHECK_PATH_7;
    const progress = reduced ? path.length : Math.min(path.length, t * 18);
    const shimmer = reduced ? 1 : 0.86 + 0.14 * Math.sin(t * 2.6);
    for (let i = 0; i < path.length; i++) {
      const [r, c] = path[i];
      const reveal = clamp(progress - i, 0, 1);
      if (reveal > 0) {
        out[r * n + c] = reveal * shimmer;
      }
    }
    return;
  }

  // "error": crisp X cross with firm entry pulse
  out.fill(0);
  const pulse = reduced
    ? 1
    : t < 0.65
      ? 0.55 + 0.45 * Math.abs(Math.sin(t * Math.PI * 3.1))
      : 0.78 + 0.22 * Math.sin(t * 2.8);
  const inset = n === 7 ? 1 : 0;
  for (let r = inset; r < n - inset; r++) {
    for (let c = inset; c < n - inset; c++) {
      if (r === c || r + c === n - 1) {
        out[r * n + c] = pulse;
      }
    }
  }
}

export function DotMatrixStatus({
  status = "thinking",
  label,
  matrixSize = 5,
  showElapsed = false,
  elapsedSeconds,
  size = "md",
  onClick,
  className = "",
}: DotMatrixStatusProps) {
  const pillRef = React.useRef<HTMLDivElement | HTMLButtonElement>(null);
  const toneRef = React.useRef<HTMLSpanElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const labelMeasureRef = React.useRef<HTMLSpanElement>(null);

  const [measuredWidth, setMeasuredWidth] = React.useState<number | null>(null);
  const [internalElapsed, setInternalElapsed] = React.useState<number>(0);

  const statusRef = React.useRef<DotMatrixStatusValue>(status);
  const prevStatusRef = React.useRef<DotMatrixStatusValue>(status);
  const statusEnteredAtRef = React.useRef<number>(0);
  const clockRef = React.useRef<number>(0);
  const internalElapsedRef = React.useRef<number>(0);
  const reducedRedrawRef = React.useRef<(() => void) | null>(null);

  const displayLabel = label ?? DEFAULT_LABELS[status];
  const preset = SIZE_CONFIG[size];

  // Track status transitions for stroke-by-stroke entry choreography
  React.useEffect(() => {
    statusRef.current = status;
    statusEnteredAtRef.current = clockRef.current;
  }, [status]);

  // Measure label width so pill transitions smoothly without text scaling distortion
  React.useLayoutEffect(() => {
    const node = labelMeasureRef.current;
    if (!node) return;
    const updateWidth = () => {
      const next = Math.ceil(node.getBoundingClientRect().width);
      if (next > 0) setMeasuredWidth(next);
    };
    updateWidth();
    const ro = new ResizeObserver(updateWidth);
    ro.observe(node);
    return () => ro.disconnect();
  }, [displayLabel, size]);

  // Internal elapsed seconds counter when showElapsed is true and uncontrolled
  const isActiveStatus = status === "queued" || status === "thinking" || status === "searching";
  React.useEffect(() => {
    const prev = prevStatusRef.current;
    prevStatusRef.current = status;

    if (!showElapsed || elapsedSeconds !== undefined) return;
    if (status === "idle") {
      internalElapsedRef.current = 0;
      setInternalElapsed(0);
      return;
    }
    if (!isActiveStatus) return;

    const wasInactive = prev === "idle" || prev === "done" || prev === "error";
    if (wasInactive) {
      internalElapsedRef.current = 0;
      setInternalElapsed(0);
    }

    const base = internalElapsedRef.current;
    const startedAt = performance.now();
    let raf = 0;
    let lastShown = -1;
    const step = (now: number) => {
      const nextSec = base + (now - startedAt) / 1000;
      internalElapsedRef.current = nextSec;
      const rounded = Math.floor(nextSec * 10) / 10;
      if (rounded !== lastShown) {
        lastShown = rounded;
        setInternalElapsed(rounded);
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [showElapsed, elapsedSeconds, status, isActiveStatus]);

  // HiDPI LED Dot-Matrix Canvas renderer
  React.useEffect(() => {
    const canvas = canvasRef.current;
    const toneEl = toneRef.current;
    const pillEl = pillRef.current;
    if (!canvas || !toneEl || !pillEl) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const n = matrixSize;
    const px = preset.canvasPx;
    const ring = getPerimeterRing(n);
    const targetBuf = new Float32Array(n * n);
    const displayBuf = new Float32Array(n * n);
    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    let activeRgb = sampleCssRgb(toneEl);
    let baseRgb = sampleCssRgb(pillEl);
    let visible = true;
    let rafId = 0;
    let lastTime = performance.now();

    const syncCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const scaled = Math.round(px * dpr);
      if (canvas.width !== scaled || canvas.height !== scaled) {
        canvas.width = scaled;
        canvas.height = scaled;
      }
    };
    syncCanvas();

    const drawGrid = (buf: Float32Array) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, px, px);

      const cell = px / n;
      const baseRadius = Math.max(0.95, cell * 0.31);
      const baseStr = `${baseRgb.r}, ${baseRgb.g}, ${baseRgb.b}`;
      const activeStr = `${activeRgb.r}, ${activeRgb.g}, ${activeRgb.b}`;

      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          const cx = (c + 0.5) * cell;
          const cy = (r + 0.5) * cell;
          const intensity = clamp(buf[r * n + c], 0, 1);

          // Recessed inactive LED cell
          ctx.fillStyle = `rgba(${baseStr}, 0.14)`;
          ctx.beginPath();
          ctx.arc(cx, cy, baseRadius * 0.86, 0, Math.PI * 2);
          ctx.fill();

          // Illuminated active LED dot
          if (intensity > 0.03) {
            const dotR = baseRadius * (0.85 + intensity * 0.22);
            ctx.fillStyle = `rgba(${activeStr}, ${(0.18 + intensity * 0.82).toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(cx, cy, dotR, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      if (!visible || document.hidden) {
        rafId = requestAnimationFrame(tick);
        return;
      }

      const reduced = reducedQuery.matches;
      if (!reduced) {
        clockRef.current += dt;
      }

      const localT = Math.max(0, clockRef.current - statusEnteredAtRef.current);
      computeMatrixFrame(n, statusRef.current, localT, reduced, targetBuf, ring);

      if (reduced) {
        displayBuf.set(targetBuf);
        drawGrid(displayBuf);
        return;
      }

      // Smooth phosphor rise & decay per LED cell
      const rise = Math.min(1, dt * 24);
      const decay = Math.min(1, dt * 11);
      for (let i = 0; i < displayBuf.length; i++) {
        const diff = targetBuf[i] - displayBuf[i];
        displayBuf[i] += diff * (diff > 0 ? rise : decay);
      }

      drawGrid(displayBuf);
      rafId = requestAnimationFrame(tick);
    };

    const refreshColors = () => {
      activeRgb = sampleCssRgb(toneEl);
      baseRgb = sampleCssRgb(pillEl);
      if (reducedQuery.matches) {
        computeMatrixFrame(n, statusRef.current, 0, true, targetBuf, ring);
        drawGrid(targetBuf);
      }
    };
    reducedRedrawRef.current = refreshColors;

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) lastTime = performance.now();
      },
      { threshold: 0.05 },
    );
    io.observe(pillEl);

    const mo = new MutationObserver(refreshColors);
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "style", "data-theme"],
    });
    mo.observe(toneEl, { attributes: true, attributeFilter: ["class"] });

    const onVis = () => {
      if (!document.hidden) lastTime = performance.now();
    };
    const onReduced = () => {
      cancelAnimationFrame(rafId);
      lastTime = performance.now();
      refreshColors();
      rafId = requestAnimationFrame(tick);
    };

    document.addEventListener("visibilitychange", onVis);
    reducedQuery.addEventListener("change", onReduced);
    rafId = requestAnimationFrame(tick);

    return () => {
      reducedRedrawRef.current = null;
      cancelAnimationFrame(rafId);
      io.disconnect();
      mo.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      reducedQuery.removeEventListener("change", onReduced);
    };
  }, [matrixSize, preset.canvasPx]);

  // Redraw static frame immediately when status changes under reduced motion
  React.useEffect(() => {
    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reducedQuery.matches) {
      reducedRedrawRef.current?.();
    }
  }, [status]);

  const effectiveElapsed = elapsedSeconds !== undefined ? elapsedSeconds : internalElapsed;
  const shouldRenderTimer = showElapsed || elapsedSeconds !== undefined;

  const sharedClass = [
    "inline-flex items-center rounded-full border border-border bg-card text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-colors duration-150 select-none",
    preset.pill,
    onClick
      ? "cursor-pointer hover:bg-muted/60 active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const innerContent = (
    <>
      {/* Recessed precision LED matrix well */}
      <span
        ref={toneRef}
        className={[
          "inline-flex shrink-0 items-center justify-center rounded-full bg-muted/80 ring-1 ring-inset ring-border/70",
          preset.well,
          TONE_CLASS[status],
        ].join(" ")}
      >
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          style={{ width: preset.canvasPx, height: preset.canvasPx }}
          className="block"
        />
      </span>

      {/* Measured-width label wrapper (never stretches typography) */}
      <span
        className="relative inline-flex items-center overflow-hidden transition-[width] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={measuredWidth !== null ? { width: measuredWidth } : undefined}
      >
        <span
          ref={labelMeasureRef}
          className="whitespace-nowrap font-medium tracking-[-0.01em] text-foreground"
        >
          {displayLabel}
        </span>
      </span>

      {/* Optional tabular elapsed counter */}
      {shouldRenderTimer && (
        <>
          <span aria-hidden="true" className="h-3 w-px shrink-0 bg-border" />
          <span
            className={[
              "shrink-0 font-mono tabular-nums text-muted-foreground",
              preset.timer,
            ].join(" ")}
          >
            {effectiveElapsed.toFixed(1)}s
          </span>
        </>
      )}
    </>
  );

  if (onClick) {
    return (
      <button
        ref={pillRef as React.RefObject<HTMLButtonElement>}
        type="button"
        onClick={onClick}
        aria-live="polite"
        className={sharedClass}
      >
        {innerContent}
      </button>
    );
  }

  return (
    <div
      ref={pillRef as React.RefObject<HTMLDivElement>}
      role="status"
      aria-live="polite"
      className={sharedClass}
    >
      {innerContent}
    </div>
  );
}
