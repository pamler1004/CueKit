"use client";

import * as React from "react";

export type EffortLevel = "low" | "medium" | "high" | "max";

export interface EffortLevelDisplay {
  label?: string;
  hint?: string;
}

export interface EffortGalaxySliderProps {
  /** Controlled reasoning effort level */
  value?: EffortLevel;
  /** Uncontrolled initial reasoning effort level */
  defaultValue?: EffortLevel;
  /** Fired when user commits a new reasoning effort level */
  onValueChange?: (value: EffortLevel) => void;
  /** Header label displayed in the galaxy stage */
  label?: string;
  /** Optional custom labels and hints per effort level (for localization or domain copy) */
  levels?: Partial<Record<EffortLevel, EffortLevelDisplay>>;
  /** Disable pointer and keyboard interaction */
  disabled?: boolean;
  /** Optional wrapper classes */
  className?: string;
}

const LEVELS: readonly EffortLevel[] = ["low", "medium", "high", "max"] as const;

const DEFAULT_DISPLAY: Record<EffortLevel, { label: string; hint: string; multiplier: string }> = {
  low: { label: "Low", hint: "Fast & direct", multiplier: "1×" },
  medium: { label: "Medium", hint: "Balanced depth", multiplier: "2×" },
  high: { label: "High", hint: "Deep reasoning", multiplier: "4×" },
  max: { label: "Max", hint: "Full synthesis", multiplier: "8×" },
};

interface GalaxyParticle {
  baseRadius: number;
  baseAngle: number;
  arm: number;
  inclination: number;
  eccentricity: number;
  speedScale: number;
  size: number;
  threshold: number;
  twinklePhase: number;
  zOffset: number;
}

const TOTAL_PARTICLES = 240;

function fract(n: number): number {
  return n - Math.floor(n);
}

function hash(n: number): number {
  return fract(Math.sin(n * 127.1 + 311.7) * 43758.5453123);
}

function createGalaxyParticles(): GalaxyParticle[] {
  const list: GalaxyParticle[] = [];
  for (let i = 0; i < TOTAL_PARTICLES; i++) {
    const h1 = hash(i + 1.3);
    const h2 = hash(i * 2.7 + 19.1);
    const h3 = hash(i * 3.9 + 73.4);
    const h4 = hash(i * 5.1 + 141.7);
    const arm = i % 3;
    const radialDist = Math.pow(h1, 0.72);
    list.push({
      baseRadius: 0.14 + radialDist * 0.86,
      baseAngle: (arm / 3) * Math.PI * 2 + radialDist * 2.35 + (h2 - 0.5) * 0.85,
      arm,
      inclination: (h3 - 0.5) * 0.55,
      eccentricity: 0.42 + h4 * 0.16,
      speedScale: 0.65 + (1 - radialDist) * 1.15,
      size: 0.9 + h4 * 1.45,
      threshold: i / TOTAL_PARTICLES,
      twinklePhase: h2 * Math.PI * 2,
      zOffset: (h3 - 0.5) * 0.28,
    });
  }
  return list;
}

function sampleCssRgb(el: HTMLElement): { r: number; g: number; b: number; isDark: boolean } {
  const colorStr = getComputedStyle(el).color || "rgb(23, 23, 23)";
  if (typeof document === "undefined") {
    return { r: 23, g: 23, b: 23, isDark: false };
  }
  const probe = document.createElement("canvas");
  probe.width = 1;
  probe.height = 1;
  const pCtx = probe.getContext("2d", { willReadFrequently: true });
  if (!pCtx) return { r: 23, g: 23, b: 23, isDark: false };
  pCtx.fillStyle = colorStr;
  pCtx.fillRect(0, 0, 1, 1);
  const data = pCtx.getImageData(0, 0, 1, 1).data;
  const r = data[0];
  const g = data[1];
  const b = data[2];
  const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  return { r, g, b, isDark: luminance > 0.55 };
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function levelToIndex(level: EffortLevel): number {
  const idx = LEVELS.indexOf(level);
  return idx === -1 ? 1 : idx;
}

export function EffortGalaxySlider({
  value,
  defaultValue = "medium",
  onValueChange,
  label = "Reasoning Effort",
  levels,
  disabled = false,
  className = "",
}: EffortGalaxySliderProps) {
  const isControlled = value !== undefined;
  const [uncontrolledValue, setUncontrolledValue] = React.useState<EffortLevel>(defaultValue);
  const activeValue = isControlled ? value : uncontrolledValue;
  const committedIndex = levelToIndex(activeValue);

  const [previewIndex, setPreviewIndex] = React.useState<number>(committedIndex);
  const [thumbPct, setThumbPct] = React.useState<number>((committedIndex / 3) * 100);
  const [dragging, setDragging] = React.useState(false);

  const containerRef = React.useRef<HTMLDivElement>(null);
  const stageRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const trackRef = React.useRef<HTMLDivElement>(null);

  const dragStateRef = React.useRef<{
    active: boolean;
    pointerId: number | null;
    startIndex: number;
  }>({ active: false, pointerId: null, startIndex: committedIndex });

  const springRef = React.useRef<{
    position: number;
    velocity: number;
    target: number;
    corona: number;
    coronaVel: number;
    maxEnteredAt: number;
  }>({
    position: committedIndex,
    velocity: 0,
    target: committedIndex,
    corona: committedIndex === 3 ? 1 : 0,
    coronaVel: 0,
    maxEnteredAt: -10,
  });

  const particlesRef = React.useRef<GalaxyParticle[] | null>(null);
  if (!particlesRef.current) {
    particlesRef.current = createGalaxyParticles();
  }
  const reducedRedrawRef = React.useRef<(() => void) | null>(null);

  // Sync external committed index when not actively dragging
  React.useEffect(() => {
    if (!dragStateRef.current.active) {
      springRef.current.target = committedIndex;
      setPreviewIndex(committedIndex);
    }
  }, [committedIndex]);

  const commitIndex = React.useCallback(
    (nextIdx: number) => {
      const clampedIdx = clamp(Math.round(nextIdx), 0, 3);
      const nextLevel = LEVELS[clampedIdx];
      springRef.current.target = clampedIdx;
      setPreviewIndex(clampedIdx);
      if (!isControlled) {
        setUncontrolledValue(nextLevel);
      }
      if (nextLevel !== activeValue) {
        onValueChange?.(nextLevel);
      }
    },
    [activeValue, isControlled, onValueChange],
  );

  // Canvas animation + physics spring loop
  React.useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    const container = containerRef.current;
    if (!canvas || !stage || !container) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const particles = particlesRef.current ?? createGalaxyParticles();
    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    let ink = sampleCssRgb(container);
    let width = stage.clientWidth || 340;
    let height = stage.clientHeight || 116;
    let visible = true;
    let rafId = 0;
    let lastTime = performance.now();
    let clock = 0;
    let wasMax = springRef.current.target >= 2.5;

    const syncSize = () => {
      width = Math.max(160, stage.clientWidth || 340);
      height = Math.max(96, stage.clientHeight || 116);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const pw = Math.round(width * dpr);
      const ph = Math.round(height * dpr);
      if (canvas.width !== pw || canvas.height !== ph) {
        canvas.width = pw;
        canvas.height = ph;
      }
    };
    syncSize();

    const drawGalaxy = (pos: number, coronaVal: number, t: number, reduced: boolean) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const norm = clamp(pos / 3, 0, 1);
      const cx = width * 0.5;
      const cy = height * 0.53;
      const rxBase = Math.min(width * 0.37, 138);
      const ryBase = Math.min(height * 0.36, 44);

      const { r, g, b, isDark } = ink;
      const rgb = `${r}, ${g}, ${b}`;

      // 1. Subtle core nebula aura (strictly monochromatic ink/pearl)
      const auraRadius = rxBase * (0.58 + norm * 0.42 + coronaVal * 0.14);
      const aura = ctx.createRadialGradient(cx, cy, 2, cx, cy, auraRadius);
      const baseAuraAlpha = isDark
        ? 0.08 + norm * 0.12 + coronaVal * 0.08
        : 0.05 + norm * 0.075 + coronaVal * 0.05;
      aura.addColorStop(0, `rgba(${rgb}, ${baseAuraAlpha.toFixed(3)})`);
      aura.addColorStop(0.55, `rgba(${rgb}, ${(baseAuraAlpha * 0.32).toFixed(3)})`);
      aura.addColorStop(1, `rgba(${rgb}, 0)`);
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(cx, cy, auraRadius, 0, Math.PI * 2);
      ctx.fill();

      // 2. Precision orbital rings (1 -> 4 concentric elliptical tracks)
      const ringProgress = 1 + norm * 3;
      const tilt = -0.14 - norm * 0.08;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(tilt);

      for (let ringIdx = 0; ringIdx < 4; ringIdx++) {
        const ringAlpha = clamp(ringProgress - ringIdx, 0, 1);
        if (ringAlpha <= 0.01) continue;
        const scaleFactor = 0.34 + ringIdx * 0.22;
        const rrX = rxBase * scaleFactor * (1 + coronaVal * 0.04 * Math.sin(t * 2.2 + ringIdx));
        const rrY = ryBase * scaleFactor * (1 + coronaVal * 0.04 * Math.cos(t * 2.2 + ringIdx));

        ctx.beginPath();
        ctx.ellipse(0, 0, rrX, rrY, 0, 0, Math.PI * 2);
        const strokeAlpha = ringAlpha * (isDark ? 0.16 + coronaVal * 0.1 : 0.12 + coronaVal * 0.08);
        ctx.strokeStyle = `rgba(${rgb}, ${strokeAlpha.toFixed(3)})`;
        ctx.lineWidth = ringIdx === 0 ? 1.15 : 0.85;
        ctx.stroke();
      }
      ctx.restore();

      // 3. Subtle radial spark rays emerging at High -> Max
      if (coronaVal > 0.02) {
        const rayCount = 16;
        ctx.save();
        ctx.translate(cx, cy);
        for (let k = 0; k < rayCount; k++) {
          const angle = (k / rayCount) * Math.PI * 2 + (reduced ? 0 : t * 0.22);
          const pulse = reduced ? 0.8 : 0.55 + 0.45 * Math.sin(t * 3.1 + k * 1.7);
          const innerR = 10;
          const outerR = innerR + (24 + hash(k + 31) * 34) * coronaVal * pulse;
          const x1 = Math.cos(angle) * innerR;
          const y1 = Math.sin(angle) * innerR * 0.46;
          const x2 = Math.cos(angle) * outerR;
          const y2 = Math.sin(angle) * outerR * 0.46;

          const grad = ctx.createLinearGradient(x1, y1, x2, y2);
          const peakAlpha = coronaVal * pulse * (isDark ? 0.36 : 0.22);
          grad.addColorStop(0, `rgba(${rgb}, ${peakAlpha.toFixed(3)})`);
          grad.addColorStop(1, `rgba(${rgb}, 0)`);
          ctx.strokeStyle = grad;
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 4. Orbital particle galaxy (240 particles, density & angular velocity driven by effort)
      const activeRatio = lerp(0.24, 1.0, norm);
      const angularVelocity = lerp(0.32, 1.65, Math.pow(norm, 1.15));
      const cohesion = lerp(0.45, 1.0, norm);
      const cosTilt = Math.cos(tilt);
      const sinTilt = Math.sin(tilt);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const visibility = clamp((activeRatio - p.threshold) * 8, 0, 1);
        if (visibility <= 0.01) continue;

        const spin = reduced ? 0 : t * angularVelocity * p.speedScale;
        const spiralTwist = (1 - p.baseRadius) * (0.4 + norm * 1.1);
        const theta = p.baseAngle + spin + spiralTwist;

        const rScale = lerp(1.08, 0.92, cohesion) * p.baseRadius;
        const localX = Math.cos(theta) * rxBase * rScale;
        const localY = Math.sin(theta) * ryBase * rScale + p.zOffset * ryBase * (1 - cohesion * 0.55);
        const depthZ = Math.sin(theta) * 0.8 + p.inclination * 0.35;

        const rotX = localX * cosTilt - localY * sinTilt;
        const rotY = localX * sinTilt + localY * cosTilt;

        const perspective = 2.6 / (2.6 - depthZ * 0.55);
        const sx = cx + rotX * perspective;
        const sy = cy + rotY * perspective;

        const depthFactor = clamp((depthZ + 1.1) / 2.2, 0.2, 1);
        const twinkle = reduced ? 0.85 : 0.72 + 0.28 * Math.sin(t * (2.2 + norm * 2.4) + p.twinklePhase);
        const alpha =
          visibility *
          depthFactor *
          twinkle *
          (isDark ? 0.34 + norm * 0.58 : 0.28 + norm * 0.54);

        const radius = p.size * (0.68 + norm * 0.26) * (0.7 + perspective * 0.3);

        ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // 5. Luminous precision core nucleus
      const coreR = 2.6 + norm * 2.4 + coronaVal * 1.4;
      const coreHalo = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreR * 4.2);
      coreHalo.addColorStop(0, `rgba(${rgb}, ${(isDark ? 0.85 : 0.62).toFixed(3)})`);
      coreHalo.addColorStop(0.35, `rgba(${rgb}, ${(isDark ? 0.28 : 0.16).toFixed(3)})`);
      coreHalo.addColorStop(1, `rgba(${rgb}, 0)`);
      ctx.fillStyle = coreHalo;
      ctx.beginPath();
      ctx.arc(cx, cy, coreR * 4.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = `rgba(${rgb}, ${(0.78 + norm * 0.22).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(cx, cy, coreR * 0.72, 0, Math.PI * 2);
      ctx.fill();
    };

    const tick = (now: number) => {
      const dt = Math.min(0.032, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      if (!visible || document.hidden) {
        rafId = requestAnimationFrame(tick);
        return;
      }

      const reduced = reducedQuery.matches;
      const sp = springRef.current;

      if (reduced) {
        sp.position = sp.target;
        sp.velocity = 0;
        sp.corona = sp.target >= 2.5 ? 1 : 0;
        sp.coronaVel = 0;
        setThumbPct((clamp(sp.position, 0, 3) / 3) * 100);
        drawGalaxy(sp.position, sp.corona, 0, true);
        return;
      }

      clock += dt;

      const isMax = sp.target >= 2.5;
      if (isMax && !wasMax) {
        sp.maxEnteredAt = clock;
      }
      wasMax = isMax;

      // 3-substep precision spring integration (stiffness 420, damping 32)
      const subDt = dt / 3;
      const coronaTarget = isMax ? 1 : 0;
      for (let s = 0; s < 3; s++) {
        const accel = (sp.target - sp.position) * 420 - sp.velocity * 32;
        sp.velocity += accel * subDt;
        sp.position += sp.velocity * subDt;

        const cAccel = (coronaTarget - sp.corona) * 190 - sp.coronaVel * 24;
        sp.coronaVel += cAccel * subDt;
        sp.corona += sp.coronaVel * subDt;
      }

      if (Math.abs(sp.target - sp.position) < 0.0004 && Math.abs(sp.velocity) < 0.002) {
        sp.position = sp.target;
        sp.velocity = 0;
      }

      const nextPct = (clamp(sp.position, 0, 3) / 3) * 100;
      setThumbPct((prev) => (Math.abs(prev - nextPct) > 0.05 ? nextPct : prev));

      drawGalaxy(sp.position, clamp(sp.corona, 0, 1), clock, false);
      rafId = requestAnimationFrame(tick);
    };

    const restartLoop = () => {
      cancelAnimationFrame(rafId);
      lastTime = performance.now();
      ink = sampleCssRgb(container);
      rafId = requestAnimationFrame(tick);
    };

    reducedRedrawRef.current = () => {
      ink = sampleCssRgb(container);
      const sp = springRef.current;
      drawGalaxy(sp.position, sp.corona, 0, true);
    };

    const resizeObserver = new ResizeObserver(() => {
      syncSize();
      if (reducedQuery.matches) {
        drawGalaxy(springRef.current.target, springRef.current.target >= 2.5 ? 1 : 0, 0, true);
      }
    });
    resizeObserver.observe(stage);

    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) {
          lastTime = performance.now();
        }
      },
      { threshold: 0.05 },
    );
    intersectionObserver.observe(container);

    const themeObserver = new MutationObserver(() => {
      ink = sampleCssRgb(container);
      if (reducedQuery.matches) {
        const { position, corona } = springRef.current;
        drawGalaxy(position, corona, 0, true);
      }
    });
    const themeAttributes = {
      attributes: true,
      attributeFilter: ["class", "style", "data-theme"],
    };
    const localTheme = container.closest("[data-theme]");
    themeObserver.observe(document.documentElement, themeAttributes);
    if (localTheme && localTheme !== document.documentElement) {
      themeObserver.observe(localTheme, themeAttributes);
    }

    const onVisibilityChange = () => {
      if (!document.hidden) {
        lastTime = performance.now();
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    reducedQuery.addEventListener("change", restartLoop);

    rafId = requestAnimationFrame(tick);

    return () => {
      reducedRedrawRef.current = null;
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      themeObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      reducedQuery.removeEventListener("change", restartLoop);
    };
  }, []);

  // Ensure reduced-motion redraws immediately when committed value changes
  React.useEffect(() => {
    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reducedQuery.matches) {
      springRef.current.position = committedIndex;
      springRef.current.target = committedIndex;
      springRef.current.corona = committedIndex === 3 ? 1 : 0;
      setThumbPct((committedIndex / 3) * 100);
      reducedRedrawRef.current?.();
    }
  }, [committedIndex]);

  const pointerToPosition = (clientX: number): number => {
    const track = trackRef.current;
    if (!track) return committedIndex;
    const rect = track.getBoundingClientRect();
    const padding = 10;
    const usable = Math.max(1, rect.width - padding * 2);
    const ratio = clamp((clientX - rect.left - padding) / usable, 0, 1);
    return ratio * 3;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled || dragStateRef.current.active) return;
    if (e.button !== 0 && e.pointerType === "mouse") return;
    e.currentTarget.focus();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStateRef.current = {
      active: true,
      pointerId: e.pointerId,
      startIndex: committedIndex,
    };
    setDragging(true);
    const pos = pointerToPosition(e.clientX);
    springRef.current.target = pos;
    setPreviewIndex(Math.round(pos));
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.active || dragStateRef.current.pointerId !== e.pointerId) return;
    const pos = pointerToPosition(e.clientX);
    springRef.current.target = pos;
    setPreviewIndex(Math.round(pos));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.active || dragStateRef.current.pointerId !== e.pointerId) return;
    const pos = pointerToPosition(e.clientX);
    dragStateRef.current.active = false;
    dragStateRef.current.pointerId = null;
    setDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    commitIndex(Math.round(pos));
  };

  const handlePointerCancel = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.active || dragStateRef.current.pointerId !== e.pointerId) return;
    const revertIdx = dragStateRef.current.startIndex;
    dragStateRef.current.active = false;
    dragStateRef.current.pointerId = null;
    setDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    springRef.current.target = revertIdx;
    setPreviewIndex(revertIdx);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    let next: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") next = Math.min(3, committedIndex + 1);
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") next = Math.max(0, committedIndex - 1);
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = 3;
    else if (e.key === "PageUp") next = Math.min(3, committedIndex + 2);
    else if (e.key === "PageDown") next = Math.max(0, committedIndex - 2);

    if (next !== null) {
      e.preventDefault();
      if (dragStateRef.current.active) {
        dragStateRef.current.active = false;
        dragStateRef.current.pointerId = null;
        setDragging(false);
      }
      commitIndex(next);
    }
  };

  const shownLevel = LEVELS[clamp(previewIndex, 0, 3)];
  const shownLabel = levels?.[shownLevel]?.label ?? DEFAULT_DISPLAY[shownLevel].label;
  const shownHint = levels?.[shownLevel]?.hint ?? DEFAULT_DISPLAY[shownLevel].hint;
  const shownMultiplier = DEFAULT_DISPLAY[shownLevel].multiplier;

  return (
    <div
      ref={containerRef}
      className={[
        "w-full max-w-[392px] rounded-2xl border border-border bg-card p-3.5 text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)] select-none",
        disabled ? "opacity-60" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {/* Orbital Galaxy Stage */}
      <div
        ref={stageRef}
        className="relative h-[112px] w-full overflow-hidden rounded-xl border border-border/70 bg-muted/45"
      >
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none block h-full w-full"
        />

        {/* Top-left title & live level */}
        <div className="pointer-events-none absolute top-2.5 left-3 flex items-baseline gap-2">
          <span className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
            {label}
          </span>
          <span className="text-[13px] font-semibold tracking-tight text-foreground">
            {shownLabel}
          </span>
        </div>

        {/* Top-right telemetry multiplier */}
        <div className="pointer-events-none absolute top-2.5 right-3 flex items-center gap-1.5">
          <span className="rounded-md border border-border/70 bg-background/80 px-1.5 py-0.5 font-mono text-[11px] font-medium tabular-nums text-foreground">
            {shownMultiplier}
          </span>
        </div>

        {/* Bottom-left subtle hint */}
        <div className="pointer-events-none absolute bottom-2 left-3">
          <span className="text-[11px] text-muted-foreground">{shownHint}</span>
        </div>
      </div>

      {/* Tactile Slider Track */}
      <div className="mt-3 px-1">
        <div
          ref={trackRef}
          role="slider"
          tabIndex={disabled ? -1 : 0}
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={3}
          aria-valuenow={committedIndex}
          aria-valuetext={`${shownLabel} — ${shownHint}`}
          aria-disabled={disabled || undefined}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
          onKeyDown={handleKeyDown}
          className={[
            "relative flex h-9 w-full touch-none items-center rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
            disabled ? "cursor-not-allowed" : dragging ? "cursor-grabbing" : "cursor-pointer",
          ].join(" ")}
        >
          {/* Base rail */}
          <div className="relative mx-[10px] h-1.5 w-full rounded-full bg-muted ring-1 ring-inset ring-border/70">
            {/* Active fill */}
            <div
              className="absolute inset-y-0 left-0 rounded-full bg-foreground/85"
              style={{ width: `${thumbPct}%` }}
            />

            {/* 4 precision detent notches */}
            {LEVELS.map((lvl, idx) => {
              const pct = (idx / 3) * 100;
              const passed = thumbPct >= pct - 1;
              return (
                <span
                  key={lvl}
                  aria-hidden="true"
                  className={[
                    "pointer-events-none absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full transition-colors duration-150",
                    idx === 1 ? "h-2.5 w-[3px]" : "size-1.5",
                    passed ? "bg-background/85" : "bg-foreground/25",
                  ].join(" ")}
                  style={{ left: `${pct}%` }}
                />
              );
            })}

            {/* Tactile precision thumb */}
            <span
              aria-hidden="true"
              className={[
                "pointer-events-none absolute top-1/2 flex size-5 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-foreground bg-background shadow-[0_1px_4px_rgba(0,0,0,0.16)] transition-transform duration-150",
                dragging ? "scale-110" : "scale-100",
              ].join(" ")}
              style={{ left: `${thumbPct}%` }}
            >
              <span
                className={[
                  "rounded-full bg-foreground transition-all duration-150",
                  previewIndex === 3 ? "size-2" : "size-1.5",
                ].join(" ")}
              />
            </span>
          </div>
        </div>

        {/* Segmented detent buttons */}
        <div className="mt-1 grid grid-cols-4 gap-1" role="group" aria-label={label}>
          {LEVELS.map((lvl, idx) => {
            const isSelected = previewIndex === idx;
            const itemLabel = levels?.[lvl]?.label ?? DEFAULT_DISPLAY[lvl].label;
            return (
              <button
                key={lvl}
                type="button"
                disabled={disabled}
                aria-pressed={isSelected}
                onClick={() => commitIndex(idx)}
                className={[
                  "h-8 cursor-pointer rounded-lg px-2 text-[12px] font-medium transition-colors duration-150 active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed",
                  isSelected
                    ? "bg-muted text-foreground ring-1 ring-inset ring-border/70"
                    : "text-muted-foreground hover:bg-muted/50 hover:text-foreground",
                ].join(" ")}
              >
                {itemLabel}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
