"use client";

import * as React from "react";
import { Mic, MicOff, Sparkles, Volume2 } from "lucide-react";

export type VoiceGlowState = "idle" | "listening" | "thinking" | "speaking";

export interface AmbientVoiceGlowProps {
  /** Controlled voice activity state */
  state?: VoiceGlowState;
  /** Initial state when uncontrolled */
  defaultState?: VoiceGlowState;
  /** Fired when internal interactive trigger changes state */
  onStateChange?: (state: VoiceGlowState) => void;
  /** Controlled audio input/output energy in [0, 1] */
  level?: number;
  /** Initial level when uncontrolled */
  defaultLevel?: number;
  /** Fired when internal level changes while uncontrolled */
  onLevelChange?: (level: number) => void;
  /** Optional headline inside the voice surface */
  title?: string;
  /** Optional secondary prompt or live caption */
  subtitle?: string;
  /** Optional status pill label override */
  statusLabel?: string;
  /** Optional bottom-left optical channel caption */
  footerLabel?: string;
  /** Optional custom surface body */
  children?: React.ReactNode;
  /** Surface minimum height in px */
  height?: number;
  /** Allow clicking the surface mic button to toggle listening when uncontrolled */
  interactive?: boolean;
  /** Accessible label for the voice surface region */
  ariaLabel?: string;
  className?: string;
}

const DEFAULT_STATUS_LABELS: Record<VoiceGlowState, string> = {
  idle: "Standby",
  listening: "Listening",
  thinking: "Thinking",
  speaking: "Speaking",
};

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

function parseRgbLuminance(colorStr: string): number {
  const match = colorStr.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i);
  if (!match) return 0.15;
  const r = Number(match[1]) / 255;
  const g = Number(match[2]) / 255;
  const b = Number(match[3]) / 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function AmbientVoiceGlow({
  state,
  defaultState = "listening",
  onStateChange,
  level,
  defaultLevel = 0.42,
  onLevelChange,
  title,
  subtitle,
  statusLabel,
  footerLabel,
  children,
  height = 208,
  interactive = false,
  ariaLabel,
  className = "",
}: AmbientVoiceGlowProps) {
  const [localState, setLocalState] = React.useState<VoiceGlowState>(defaultState);
  const [localLevel, setLocalLevel] = React.useState<number>(defaultLevel);
  const currentState = state ?? localState;
  const currentLevel = clamp01(level ?? localLevel);

  const containerRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const stateRef = React.useRef<VoiceGlowState>(currentState);
  const levelRef = React.useRef<number>(currentLevel);
  const invalidateRef = React.useRef<(() => void) | null>(null);

  React.useLayoutEffect(() => {
    stateRef.current = currentState;
    levelRef.current = currentLevel;
    invalidateRef.current?.();
  }, [currentState, currentLevel, className]);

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

    // Smoothly damped state parameters
    let smoothLevel = levelRef.current;
    let smoothHeight = 0.34;
    let smoothSpread = 0.42;
    let smoothIntensity = 0.55;
    let smoothScan = 0;

    const detectDarkSurface = () => {
      // Foreground text luminance > 0.55 reliably indicates a dark surface in both .dark and light/dark stage overrides
      const fg = getComputedStyle(container).color;
      return parseRgbLuminance(fg) > 0.55;
    };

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

      const rect = container.getBoundingClientRect();
      const width = Math.max(1, Math.round(rect.width));
      const boxHeight = Math.max(1, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      const pxW = Math.round(width * dpr);
      const pxH = Math.round(boxHeight * dpr);

      if (canvas.width !== pxW || canvas.height !== pxH) {
        canvas.width = pxW;
        canvas.height = pxH;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, boxHeight);

      const activeState = stateRef.current;
      const targetLvl = levelRef.current;
      const isDark = detectDarkSurface();

      let targetHeight = 0.24;
      let targetSpread = 0.38;
      let targetIntensity = 0.36;
      let targetScan = 0;

      if (activeState === "idle") {
        targetHeight = 0.22;
        targetSpread = 0.36;
        targetIntensity = 0.3;
        targetScan = 0;
      } else if (activeState === "listening") {
        targetHeight = 0.34 + targetLvl * 0.42;
        targetSpread = 0.46 + targetLvl * 0.32;
        targetIntensity = 0.52 + targetLvl * 0.45;
        targetScan = 0.15;
      } else if (activeState === "thinking") {
        targetHeight = 0.36;
        targetSpread = 0.52;
        targetIntensity = 0.68;
        targetScan = 1;
      } else if (activeState === "speaking") {
        const cadence = reduced
          ? 0.5
          : 0.55 + 0.25 * Math.sin(elapsed * 4.2) + 0.2 * Math.sin(elapsed * 7.1 + 1.1);
        const eff = clamp01(0.28 + targetLvl * 0.72) * cadence;
        targetHeight = 0.38 + eff * 0.44;
        targetSpread = 0.54 + eff * 0.3;
        targetIntensity = 0.58 + eff * 0.4;
        targetScan = 0.4;
      }

      const rate = reduced || !dt ? 1 : 1 - Math.exp(-9.5 * dt);
      const fastRate = reduced || !dt ? 1 : 1 - Math.exp(-15 * dt);
      smoothLevel += (targetLvl - smoothLevel) * fastRate;
      smoothHeight += (targetHeight - smoothHeight) * rate;
      smoothSpread += (targetSpread - smoothSpread) * rate;
      smoothIntensity += (targetIntensity - smoothIntensity) * rate;
      smoothScan += (targetScan - smoothScan) * rate;

      const t = reduced ? 0 : elapsed;

      // Optical palette: refined neutral silver + restrained ice-sky dispersion (never loud neon)
      const primaryRgb = isDark ? "226, 232, 240" : "71, 85, 105";
      const skyRgb = isDark ? "125, 211, 252" : "14, 165, 233";
      const mistRgb = isDark ? "148, 163, 184" : "100, 116, 139";
      const baseAlpha = isDark ? 0.34 : 0.2;

      ctx.save();
      ctx.globalCompositeOperation = isDark ? "screen" : "source-over";

      // 1. Wide horizon wash along the bottom edge
      const washHeight = boxHeight * (0.34 + smoothHeight * 0.52);
      const washGrad = ctx.createLinearGradient(0, boxHeight, 0, boxHeight - washHeight);
      washGrad.addColorStop(0, `rgba(${skyRgb}, ${(baseAlpha * 0.75 * smoothIntensity).toFixed(4)})`);
      washGrad.addColorStop(0.42, `rgba(${mistRgb}, ${(baseAlpha * 0.36 * smoothIntensity).toFixed(4)})`);
      washGrad.addColorStop(1, `rgba(${mistRgb}, 0)`);
      ctx.fillStyle = washGrad;
      ctx.fillRect(0, boxHeight - washHeight, width, washHeight);

      // 2. Three harmonic optical lobes rising from the bottom perimeter
      const lobes = [
        {
          cx:
            width *
            (0.5 +
              Math.sin(t * (0.75 + smoothScan * 1.15)) * (0.14 + smoothScan * 0.19)),
          rx: width * (0.34 + smoothSpread * 0.24),
          ry: boxHeight * (0.28 + smoothHeight * 0.48),
          rgb: skyRgb,
          alpha: baseAlpha * 0.92 * smoothIntensity,
        },
        {
          cx:
            width *
            (0.32 +
              Math.cos(t * (0.62 + smoothScan * 0.95) + 0.8) * (0.16 + smoothScan * 0.12)),
          rx: width * (0.28 + smoothSpread * 0.18),
          ry: boxHeight * (0.22 + smoothHeight * (0.38 + 0.08 * Math.sin(t * 2.6))),
          rgb: primaryRgb,
          alpha: baseAlpha * 0.72 * smoothIntensity,
        },
        {
          cx:
            width *
            (0.68 +
              Math.sin(t * (0.58 + smoothScan * 1.05) + 2.1) * (0.16 + smoothScan * 0.12)),
          rx: width * (0.28 + smoothSpread * 0.2),
          ry: boxHeight * (0.22 + smoothHeight * (0.36 + 0.08 * Math.cos(t * 2.9))),
          rgb: mistRgb,
          alpha: baseAlpha * 0.68 * smoothIntensity,
        },
      ];

      for (const lobe of lobes) {
        ctx.save();
        ctx.translate(lobe.cx, boxHeight + lobe.ry * 0.14);
        ctx.scale(1, lobe.ry / Math.max(1, lobe.rx));
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, lobe.rx);
        g.addColorStop(0, `rgba(${lobe.rgb}, ${lobe.alpha.toFixed(4)})`);
        g.addColorStop(0.52, `rgba(${lobe.rgb}, ${(lobe.alpha * 0.34).toFixed(4)})`);
        g.addColorStop(1, `rgba(${lobe.rgb}, 0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, lobe.rx, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 3. Subtle perimeter side-edge wrap when voice energy rises
      const edgeEnergy = Math.max(0, smoothHeight - 0.32) * smoothIntensity;
      if (edgeEnergy > 0.01) {
        const edgeW = Math.min(48, width * 0.16);
        const edgeH = boxHeight * (0.45 + edgeEnergy * 0.45);
        const edgeAlpha = Math.min(0.24, baseAlpha * 0.72 * edgeEnergy);

        const leftGrad = ctx.createLinearGradient(0, boxHeight, edgeW, boxHeight - edgeH * 0.3);
        leftGrad.addColorStop(0, `rgba(${skyRgb}, ${edgeAlpha.toFixed(4)})`);
        leftGrad.addColorStop(1, `rgba(${skyRgb}, 0)`);
        ctx.fillStyle = leftGrad;
        ctx.fillRect(0, boxHeight - edgeH, edgeW, edgeH);

        const rightGrad = ctx.createLinearGradient(width, boxHeight, width - edgeW, boxHeight - edgeH * 0.3);
        rightGrad.addColorStop(0, `rgba(${skyRgb}, ${edgeAlpha.toFixed(4)})`);
        rightGrad.addColorStop(1, `rgba(${skyRgb}, 0)`);
        ctx.fillStyle = rightGrad;
        ctx.fillRect(width - edgeW, boxHeight - edgeH, edgeW, edgeH);
      }

      // 4. Precision optical aperture hairline along the bottom rim
      const focusX =
        width * (0.5 + Math.sin(t * (0.9 + smoothScan * 1.4)) * (0.08 + smoothScan * 0.24));
      const rimGrad = ctx.createLinearGradient(0, boxHeight - 1, width, boxHeight - 1);
      const peakX = Math.max(0.12, Math.min(0.88, focusX / width));
      const rimAlpha = Math.min(0.9, (isDark ? 0.58 : 0.45) * smoothIntensity);
      rimGrad.addColorStop(0, `rgba(${mistRgb}, 0)`);
      rimGrad.addColorStop(Math.max(0.02, peakX - 0.26), `rgba(${mistRgb}, ${(rimAlpha * 0.28).toFixed(4)})`);
      rimGrad.addColorStop(peakX, `rgba(${skyRgb}, ${rimAlpha.toFixed(4)})`);
      rimGrad.addColorStop(Math.min(0.98, peakX + 0.26), `rgba(${mistRgb}, ${(rimAlpha * 0.28).toFixed(4)})`);
      rimGrad.addColorStop(1, `rgba(${mistRgb}, 0)`);
      ctx.fillStyle = rimGrad;
      ctx.fillRect(0, boxHeight - 2, width, 2);

      // 5. Fine harmonic voice wave crest floating cleanly above the rim
      if (activeState === "listening" || activeState === "speaking") {
        const waveAmp = (3 + smoothLevel * 12) * (activeState === "speaking" ? 1.1 : 0.95);
        const baseline = boxHeight - 12 - smoothLevel * 8;
        ctx.beginPath();
        const steps = 64;
        for (let i = 0; i <= steps; i++) {
          const u = i / steps;
          const x = u * width;
          const envelope = Math.sin(u * Math.PI) ** 1.6;
          const y =
            baseline -
            (Math.sin(u * Math.PI * 4 + t * 5.2) * 0.55 +
              Math.cos(u * Math.PI * 7 - t * 3.8) * 0.3 +
              Math.sin(u * Math.PI * 2 + t * 2.1) * 0.15) *
              waveAmp *
              envelope;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = `rgba(${skyRgb}, ${((isDark ? 0.34 : 0.26) * smoothIntensity).toFixed(4)})`;
        ctx.lineWidth = 1.25;
        ctx.stroke();
      }

      ctx.restore();

      if (!reduced) {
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

    // Paint initial frame immediately so first render / snapshot is never blank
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
  }, []);

  const handleToggleListening = () => {
    const next: VoiceGlowState = currentState === "idle" ? "listening" : "idle";
    if (state === undefined) setLocalState(next);
    onStateChange?.(next);
    const nextLevel = next === "idle" ? 0 : Math.max(0.42, clamp01(defaultLevel));
    if (level === undefined) setLocalLevel(nextLevel);
    onLevelChange?.(nextLevel);
  };

  const resolvedStatus = statusLabel ?? DEFAULT_STATUS_LABELS[currentState];
  const levelPercent = Math.round(currentLevel * 100);

  const StateIcon =
    currentState === "idle"
      ? MicOff
      : currentState === "thinking"
        ? Sparkles
        : currentState === "speaking"
          ? Volume2
          : Mic;

  const dotClass =
    currentState === "idle"
      ? "bg-muted-foreground/45"
      : currentState === "thinking"
        ? "bg-amber-500 dark:bg-amber-400"
        : currentState === "speaking"
          ? "bg-emerald-500 dark:bg-emerald-400"
          : "bg-sky-500 dark:bg-sky-400";

  return (
    <section
      ref={containerRef}
      aria-label={ariaLabel ?? `Ambient voice surface: ${resolvedStatus}`}
      style={{ minHeight: height }}
      className={[
        "relative flex w-full max-w-full min-w-0 flex-col justify-between overflow-hidden rounded-2xl bg-card text-foreground ring-1 ring-inset ring-foreground/[0.07] shadow-[0_1px_2px_rgba(0,0,0,0.04)]",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 size-full"
      />

      <div className="relative z-10 flex items-center justify-between gap-2 px-4 pt-3.5">
        <div className="flex min-w-0 items-center gap-2">
          <span
            aria-hidden="true"
            className={`size-2 shrink-0 rounded-full transition-colors duration-200 ${dotClass}`}
          />
          <span className="truncate text-xs font-medium text-foreground">
            {resolvedStatus}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
            {levelPercent}%
          </span>
          {interactive && (
            <button
              type="button"
              onClick={handleToggleListening}
              aria-pressed={currentState !== "idle"}
              aria-label={resolvedStatus}
              className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full border border-border/80 bg-background/80 text-foreground backdrop-blur-xs transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.96]"
            >
              <StateIcon aria-hidden="true" className="size-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="relative z-10 flex flex-1 flex-col justify-center px-4 py-4">
        {children ?? (
          <div className="space-y-1.5">
            {title && (
              <p className="text-[15px] font-medium leading-snug tracking-tight text-foreground">
                {title}
              </p>
            )}
            {subtitle && (
              <p className="text-[13px] leading-relaxed text-muted-foreground">
                {subtitle}
              </p>
            )}
          </div>
        )}
      </div>

      <div
        aria-hidden="true"
        className="relative z-10 flex items-center justify-between px-4 pb-3 text-[11px] text-muted-foreground"
      >
        <span className="inline-flex items-center gap-1.5 font-mono tracking-wide opacity-75">
          <StateIcon className="size-3" />
          {footerLabel ?? resolvedStatus}
        </span>
        <span className="font-mono tabular-nums opacity-75">
          {currentState === "idle" ? "-60 dB" : `${Math.round(-48 + currentLevel * 44)} dB`}
        </span>
      </div>
    </section>
  );
}
