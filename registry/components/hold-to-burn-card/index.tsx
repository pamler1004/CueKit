"use client";

import * as React from "react";
import { Check, Flame, RotateCcw, ShieldAlert } from "lucide-react";

export interface HoldToBurnCardLabels {
  holdButton: string;
  holdingButton: string;
  confirmedTitle: string;
  confirmedDescription: string;
  reset: string;
  holdHint: string;
  progressAnnouncement: (percent: number) => string;
  confirmedAnnouncement: string;
}

export interface HoldToBurnCardProps {
  /** High-stakes action heading */
  title: string;
  /** Concise impact explanation */
  description: string;
  /** Optional monospace identifier (e.g. key ID or workspace slug) */
  targetId?: string;
  /** Hold duration required to finish dissolving (ms) */
  durationMs?: number;
  /** Controlled confirmed state */
  confirmed?: boolean;
  /** Uncontrolled initial confirmed state */
  defaultConfirmed?: boolean;
  /** Fired whenever confirmed state changes */
  onConfirmedChange?: (confirmed: boolean) => void;
  /** Fired once when the burn reaches 100% */
  onConfirm?: () => void;
  /** Fired when user releases early before completion */
  onCancel?: () => void;
  /** Allow resetting back to intact state after confirmation */
  resettable?: boolean;
  /** Disable interactions */
  disabled?: boolean;
  /** Accessible & UI copy overrides */
  labels?: Partial<HoldToBurnCardLabels>;
  className?: string;
}

interface AshSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  ember: boolean;
}

const DEFAULT_LABELS: HoldToBurnCardLabels = {
  holdButton: "长按确认销毁",
  holdingButton: "持续按住…",
  confirmedTitle: "已永久销毁",
  confirmedDescription: "该凭证已从运行时移除，后续请求将立即失效。",
  reset: "恢复演示",
  holdHint: "支持长按鼠标或按住 Space / Enter",
  progressAnnouncement: (percent) => `销毁进度 ${percent}%`,
  confirmedAnnouncement: "操作已确认完成",
};

const FIELD_W = 120;
const FIELD_H = 84;

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

function hash2(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function valueNoise2D(x: number, y: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash2(xi, yi);
  const b = hash2(xi + 1, yi);
  const c = hash2(xi, yi + 1);
  const d = hash2(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

function buildNoiseField(width: number, height: number): Float32Array {
  const field = new Float32Array(width * height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const nx = x / width;
      const ny = y / height;
      const fbm =
        valueNoise2D(nx * 5.2, ny * 5.2) * 0.56 +
        valueNoise2D(nx * 11.4 + 13.7, ny * 11.4 + 7.1) * 0.29 +
        valueNoise2D(nx * 23.0 + 3.1, ny * 23.0 + 19.4) * 0.15;
      field[y * width + x] = fbm;
    }
  }
  return field;
}

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = React.useState(false);
  React.useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return reduced;
}

export function HoldToBurnCard({
  title,
  description,
  targetId,
  durationMs = 1600,
  confirmed,
  defaultConfirmed = false,
  onConfirmedChange,
  onConfirm,
  onCancel,
  resettable = true,
  disabled = false,
  labels,
  className = "",
}: HoldToBurnCardProps) {
  const text = { ...DEFAULT_LABELS, ...labels };
  const reduced = usePrefersReducedMotion();
  const safeDuration = Math.max(400, durationMs);

  const [uncontrolledConfirmed, setUncontrolledConfirmed] = React.useState(defaultConfirmed);
  const isControlled = confirmed !== undefined;
  const isConfirmed = isControlled ? confirmed : uncontrolledConfirmed;

  const [holding, setHolding] = React.useState(false);
  const [percent, setPercent] = React.useState(isConfirmed ? 100 : 0);

  const cardRef = React.useRef<HTMLDivElement | null>(null);
  const buttonRef = React.useRef<HTMLButtonElement | null>(null);
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);

  // Offscreen field buffer & procedural fBm table created lazily once
  const noiseRef = React.useRef<Float32Array | null>(null);
  const bufferCanvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const imageDataRef = React.useRef<ImageData | null>(null);

  // Live animation refs
  const progressRef = React.useRef(isConfirmed ? 1 : 0);
  const holdingRef = React.useRef(false);
  const confirmedRef = React.useRef(isConfirmed);
  confirmedRef.current = isConfirmed;

  const originNormRef = React.useRef<{ x: number; y: number }>({ x: 0.5, y: 0.82 });
  const sparksRef = React.useRef<AshSpark[]>([]);
  const rafRef = React.useRef<number | null>(null);
  const lastTsRef = React.useRef<number>(0);

  const onConfirmRef = React.useRef(onConfirm);
  onConfirmRef.current = onConfirm;
  const onConfirmedChangeRef = React.useRef(onConfirmedChange);
  onConfirmedChangeRef.current = onConfirmedChange;

  const syncOrigin = React.useCallback(() => {
    const card = cardRef.current;
    const btn = buttonRef.current;
    if (!card || !btn) return;
    const cRect = card.getBoundingClientRect();
    const bRect = btn.getBoundingClientRect();
    if (cRect.width <= 0 || cRect.height <= 0) return;
    originNormRef.current = {
      x: clamp((bRect.left + bRect.width / 2 - cRect.left) / cRect.width, 0.1, 0.9),
      y: clamp((bRect.top + bRect.height / 2 - cRect.top) / cRect.height, 0.1, 0.95),
    };
  }, []);

  React.useLayoutEffect(() => {
    syncOrigin();
    const card = cardRef.current;
    if (!card || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(syncOrigin);
    ro.observe(card);
    return () => ro.disconnect();
  }, [syncOrigin]);

  const clearCanvas = React.useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
  }, []);

  // Sync controlled confirmed state changes
  React.useEffect(() => {
    if (isConfirmed) {
      progressRef.current = 1;
      setPercent(100);
      holdingRef.current = false;
      setHolding(false);
    } else {
      progressRef.current = 0;
      setPercent(0);
      sparksRef.current = [];
      clearCanvas();
    }
  }, [clearCanvas, isConfirmed]);

  // Ensure cleanup on unmount
  React.useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, []);

  const renderCanvasFrame = React.useCallback(
    (dt: number, nowSec: number) => {
      const canvas = canvasRef.current;
      const card = cardRef.current;
      if (!canvas || !card || reduced) return;

      const rect = card.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.round(rect.width * dpr);
      const targetH = Math.round(rect.height * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      if (!noiseRef.current) {
        noiseRef.current = buildNoiseField(FIELD_W, FIELD_H);
      }
      if (!bufferCanvasRef.current) {
        const buf = document.createElement("canvas");
        buf.width = FIELD_W;
        buf.height = FIELD_H;
        bufferCanvasRef.current = buf;
      }
      const bufCtx = bufferCanvasRef.current.getContext("2d");
      if (!bufCtx) return;
      if (!imageDataRef.current) {
        imageDataRef.current = bufCtx.createImageData(FIELD_W, FIELD_H);
      }

      const p = progressRef.current;
      const sparks = sparksRef.current;
      const dark = document.documentElement.classList.contains("dark");
      const { x: ox, y: oy } = originNormRef.current;
      const aspect = rect.width / Math.max(1, rect.height);

      // Compute max corner distance from button origin
      const maxCorner = Math.max(
        Math.hypot((0 - ox) * aspect, 0 - oy),
        Math.hypot((1 - ox) * aspect, 0 - oy),
        Math.hypot((0 - ox) * aspect, 1 - oy),
        Math.hypot((1 - ox) * aspect, 1 - oy),
      );
      const maxFront = maxCorner + 0.34;
      const front = p * maxFront - 0.04;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, rect.width, rect.height);

      if (p > 0.002) {
        const data = imageDataRef.current.data;
        const noise = noiseRef.current;
        const emberCandidates: Array<{ x: number; y: number }> = [];

        const voidR = dark ? 16 : 26;
        const voidG = dark ? 16 : 25;
        const voidB = dark ? 16 : 24;

        for (let y = 0; y < FIELD_H; y++) {
          const ny = y / (FIELD_H - 1);
          const dy = ny - oy;
          for (let x = 0; x < FIELD_W; x++) {
            const nx = x / (FIELD_W - 1);
            const dx = (nx - ox) * aspect;
            const nIdx = y * FIELD_W + x;
            const nVal = noise[nIdx];
            const dist = Math.hypot(dx, dy);
            const fieldVal = dist - nVal * 0.27;
            const delta = front - fieldVal;
            const outIdx = nIdx * 4;

            if (delta <= -0.025) {
              data[outIdx + 3] = 0;
            } else if (delta < 0.022) {
              // Subtle warm paper singe ahead of the ember line
              const t = clamp((delta + 0.025) / 0.047, 0, 1);
              data[outIdx] = dark ? 32 : 68;
              data[outIdx + 1] = dark ? 26 : 52;
              data[outIdx + 2] = dark ? 22 : 40;
              data[outIdx + 3] = Math.round(t * t * 145);
            } else if (delta < 0.062) {
              // Restrained museum-grade glowing ember ribbon (amber-gold hairline to burnt umber)
              const bandT = (delta - 0.022) / 0.04;
              const peak = 1 - Math.abs(bandT * 2 - 1);
              const flicker = 0.84 + 0.16 * Math.sin(nowSec * 9.5 + nVal * 18);
              const intensity = clamp(peak * flicker, 0, 1);

              data[outIdx] = Math.round(135 + intensity * 112);
              data[outIdx + 1] = Math.round(48 + intensity * 136);
              data[outIdx + 2] = Math.round(16 + intensity * 56);
              data[outIdx + 3] = Math.round(215 + intensity * 40);

              if (holdingRef.current && intensity > 0.72 && Math.random() < 0.022) {
                emberCandidates.push({ x: nx * rect.width, y: ny * rect.height });
              }
            } else if (delta < 0.125) {
              // Cooling charred transition
              const coolT = (delta - 0.062) / 0.063;
              data[outIdx] = Math.round(78 * (1 - coolT) + voidR * coolT);
              data[outIdx + 1] = Math.round(34 * (1 - coolT) + voidG * coolT);
              data[outIdx + 2] = Math.round(20 * (1 - coolT) + voidB * coolT);
              data[outIdx + 3] = 248;
            } else {
              // Matte dissolved ash void with fine charcoal grain
              const grain = Math.round((nVal - 0.5) * 14);
              data[outIdx] = clamp(voidR + grain, 8, 46);
              data[outIdx + 1] = clamp(voidG + grain, 8, 44);
              data[outIdx + 2] = clamp(voidB + grain, 8, 42);
              data[outIdx + 3] = 250;
            }
          }
        }

        bufCtx.putImageData(imageDataRef.current, 0, 0);
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(bufferCanvasRef.current, 0, 0, rect.width, rect.height);

        // Spawn restrained drifting ash & ember motes along active frontier
        if (emberCandidates.length > 0 && sparks.length < 52) {
          const toSpawn = Math.min(3, emberCandidates.length, 52 - sparks.length);
          for (let i = 0; i < toSpawn; i++) {
            const pt = emberCandidates[Math.floor(Math.random() * emberCandidates.length)];
            sparks.push({
              x: pt.x,
              y: pt.y,
              vx: (Math.random() - 0.5) * 28,
              vy: -18 - Math.random() * 42,
              size: 1.2 + Math.random() * 2.1,
              life: 0,
              maxLife: 0.55 + Math.random() * 0.65,
              ember: Math.random() < 0.58,
            });
          }
        }
      }

      // Advance and draw drifting ash & ember motes
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life += dt;
        if (s.life >= s.maxLife) {
          sparks.splice(i, 1);
          continue;
        }
        const t = s.life / s.maxLife;
        s.vx += Math.sin(nowSec * 3.5 + i) * 16 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;

        const alpha = (1 - t) * (s.ember ? 0.85 : 0.52);
        ctx.save();
        ctx.globalAlpha = alpha;
        if (s.ember && t < 0.55) {
          ctx.fillStyle = t < 0.25 ? "rgb(245, 178, 72)" : "rgb(198, 96, 32)";
        } else {
          ctx.fillStyle = dark ? "rgb(142, 138, 134)" : "rgb(82, 78, 74)";
        }
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * (1 - t * 0.45), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    },
    [reduced],
  );

  const ensureLoop = React.useCallback(() => {
    if (rafRef.current !== null) return;
    lastTsRef.current = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTsRef.current) / 1000));
      lastTsRef.current = now;

      if (holdingRef.current && !confirmedRef.current) {
        progressRef.current = clamp(progressRef.current + (dt * 1000) / safeDuration, 0, 1);
        setPercent(Math.round(progressRef.current * 100));

        if (progressRef.current >= 1) {
          holdingRef.current = false;
          setHolding(false);
          confirmedRef.current = true;
          sparksRef.current = [];
          clearCanvas();
          if (!isControlled) setUncontrolledConfirmed(true);
          onConfirmedChangeRef.current?.(true);
          onConfirmRef.current?.();
        }
      } else if (!confirmedRef.current && progressRef.current > 0) {
        // Smoothly pull burn edge back into the button on early release
        const retreatSpeed = 1.65;
        progressRef.current = Math.max(0, progressRef.current - dt * retreatSpeed);
        setPercent(Math.round(progressRef.current * 100));
      }

      renderCanvasFrame(dt, now / 1000);

      const keepRunning =
        holdingRef.current ||
        (!confirmedRef.current && progressRef.current > 0.001) ||
        sparksRef.current.length > 0;

      if (keepRunning) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        rafRef.current = null;
        if (!confirmedRef.current) clearCanvas();
      }
    };

    rafRef.current = requestAnimationFrame(step);
  }, [clearCanvas, isControlled, renderCanvasFrame, safeDuration]);

  const startHold = React.useCallback(() => {
    if (disabled || confirmedRef.current || holdingRef.current) return;
    syncOrigin();
    holdingRef.current = true;
    setHolding(true);
    ensureLoop();
  }, [disabled, ensureLoop, syncOrigin]);

  const cancelHold = React.useCallback(() => {
    if (!holdingRef.current) return;
    holdingRef.current = false;
    setHolding(false);
    if (!confirmedRef.current && progressRef.current < 1) {
      onCancel?.();
      ensureLoop();
    }
  }, [ensureLoop, onCancel]);

  const handleReset = () => {
    holdingRef.current = false;
    confirmedRef.current = false;
    progressRef.current = 0;
    sparksRef.current = [];
    setHolding(false);
    setPercent(0);
    clearCanvas();
    if (!isControlled) setUncontrolledConfirmed(false);
    onConfirmedChange?.(false);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.repeat) return;
    if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      startHold();
    }
  };

  const handleKeyUp = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      cancelHold();
    }
  };

  return (
    <div
      ref={cardRef}
      className={`relative w-full max-w-full min-w-0 overflow-hidden rounded-2xl border border-border/80 bg-card text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_rgba(0,0,0,0.05)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.42),0_10px_28px_rgba(0,0,0,0.38)] ${className}`}
    >
      {/* Procedural organic ember/ash dissolution layer */}
      {!reduced && !isConfirmed && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 h-full w-full"
        />
      )}

      {!isConfirmed ? (
        <div className="relative flex flex-col gap-3.5 p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-rose-500/10 text-rose-600 dark:bg-rose-400/12 dark:text-rose-400">
                  <ShieldAlert className="size-4" />
                </span>
                <h3 className="truncate text-[14px] font-semibold tracking-tight text-foreground">
                  {title}
                </h3>
              </div>
              <p className="mt-2 text-[12px] leading-relaxed text-muted-foreground">
                {description}
              </p>
            </div>
          </div>

          {targetId && (
            <div className="flex items-center justify-between gap-2 rounded-xl border border-border/75 bg-muted/45 px-3 py-2">
              <code className="min-w-0 truncate font-mono text-[12px] tabular-nums text-foreground">
                {targetId}
              </code>
              <span className="shrink-0 font-mono text-[11px] tabular-nums text-muted-foreground">
                {percent}%
              </span>
            </div>
          )}

          {/* Reduced-motion non-particle linear progress fallback */}
          {reduced && (
            <div className="space-y-1">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                <div
                  style={{ width: `${percent}%` }}
                  className="h-full rounded-full bg-rose-600 transition-[width] duration-75 dark:bg-rose-400"
                />
              </div>
            </div>
          )}

          {/* Hold trigger stays crisp above the dissolving wave so user retains tactile control */}
          <div className="relative z-20 flex flex-col gap-2 pt-0.5">
            <button
              ref={buttonRef}
              type="button"
              disabled={disabled}
              aria-pressed={holding}
              onPointerDown={(event) => {
                if (event.button !== 0) return;
                event.currentTarget.setPointerCapture(event.pointerId);
                startHold();
              }}
              onPointerUp={cancelHold}
              onPointerCancel={cancelHold}
              onLostPointerCapture={cancelHold}
              onKeyDown={handleKeyDown}
              onKeyUp={handleKeyUp}
              onBlur={cancelHold}
              className={[
                "relative inline-flex h-10 w-full cursor-pointer select-none touch-none items-center justify-between overflow-hidden rounded-xl border px-3.5 text-[13px] font-medium transition-transform duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50",
                holding
                  ? "scale-[0.985] border-amber-500/45 bg-foreground text-background"
                  : "border-rose-500/30 bg-rose-500/10 text-rose-600 hover:bg-rose-500/15 dark:border-rose-400/25 dark:text-rose-400 dark:hover:bg-rose-400/15",
              ].join(" ")}
            >
              {/* Crisp button progress rail */}
              <span
                aria-hidden="true"
                style={{ width: `${percent}%` }}
                className="pointer-events-none absolute inset-y-0 left-0 bg-amber-500/20"
              />
              <span className="relative z-10 flex items-center gap-2">
                <Flame
                  className={[
                    "size-4 transition-colors",
                    holding ? "text-amber-400" : "text-current",
                  ].join(" ")}
                />
                <span>{holding ? text.holdingButton : text.holdButton}</span>
              </span>
              <span className="relative z-10 font-mono text-[12px] tabular-nums opacity-85">
                {percent > 0 ? `${percent}%` : `${(safeDuration / 1000).toFixed(1)}s`}
              </span>
            </button>

            <p className="text-center font-mono text-[10px] text-muted-foreground">
              {text.holdHint}
            </p>
          </div>
        </div>
      ) : (
        <div className="relative z-20 flex flex-col items-start gap-3 p-4 sm:p-5">
          <div className="flex w-full items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-[14px] font-semibold tracking-tight text-foreground">
              <span className="inline-flex size-6 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:bg-emerald-400/15 dark:text-emerald-400">
                <Check className="size-3.5" strokeWidth={2.4} />
              </span>
              {text.confirmedTitle}
            </span>
            <span className="font-mono text-[11px] tabular-nums text-muted-foreground">100%</span>
          </div>

          <p className="text-[12px] leading-relaxed text-muted-foreground">
            {text.confirmedDescription}
          </p>

          {targetId && (
            <code className="max-w-full truncate rounded-lg border border-border/70 bg-muted/50 px-2.5 py-1 font-mono text-[11px] text-muted-foreground line-through">
              {targetId}
            </code>
          )}

          {resettable && (
            <button
              type="button"
              onClick={handleReset}
              className="mt-1 inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-muted/60 px-3.5 text-[13px] font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96]"
            >
              <RotateCcw className="size-3.5" />
              <span>{text.reset}</span>
            </button>
          )}
        </div>
      )}

      <span className="sr-only" role="status" aria-live="polite">
        {isConfirmed
          ? text.confirmedAnnouncement
          : holding && percent > 0 && percent % 25 === 0
            ? text.progressAnnouncement(percent)
            : ""}
      </span>
    </div>
  );
}

export default HoldToBurnCard;
