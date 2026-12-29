import * as React from "react";
import { GripVertical } from "lucide-react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";

export type InkRevealMode = "curtain" | "ink";

export interface InkRevealSliderProps {
  /** Content revealed on the left side of the divider */
  before: React.ReactNode;
  /** Content shown on the right side of the divider */
  after: React.ReactNode;
  /** Controlled split position from 0 to 100 */
  value?: number;
  /** Initial split position (0–100) when uncontrolled */
  defaultValue?: number;
  /** Fired whenever the split position changes */
  onValueChange?: (value: number) => void;
  /** Edge rendering style: crisp architectural curtain or organic feathered ink wave */
  mode?: InkRevealMode;
  /** Optional floating label in the top-left corner */
  beforeLabel?: string;
  /** Optional floating label in the top-right corner */
  afterLabel?: string;
  /** Accessible name for the comparison slider */
  ariaLabel?: string;
  /** Show live monospace percentage badge while dragging or focused */
  showPercentage?: boolean;
  /** Keyboard Left/Right step size in percent */
  step?: number;
  /** Allow clicking anywhere on the stage to smoothly glide the divider there */
  clickToSeek?: boolean;
  disabled?: boolean;
  className?: string;
}

const clamp = (val: number, min: number, max: number) => Math.min(max, Math.max(min, val));

/** Builds an organic vertical ink contour from top (y=0) to bottom (y=height) around xCenter. */
function buildInkContour(
  xCenter: number,
  height: number,
  phase: number,
  bow: number,
  layerOffset: number,
  ampScale: number,
): string {
  const steps = 28;
  const pts: Array<[number, number]> = [];
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const y = t * height;
    const parabolic = 1 - Math.pow(t * 2 - 1, 2);
    const wave =
      (Math.sin(t * Math.PI * 3.2 + phase) * 8.5 +
        Math.sin(t * Math.PI * 7.4 - phase * 0.65) * 4.2 +
        Math.cos(t * Math.PI * 12.1 + phase * 1.15) * 1.8) *
      ampScale;
    const x = xCenter + layerOffset + wave + bow * parabolic;
    pts.push([x, y]);
  }
  let d = `M -120 0 L ${pts[0][0].toFixed(2)} 0`;
  for (let i = 0; i < pts.length - 1; i += 1) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[i + 1];
    const mx = ((x0 + x1) / 2).toFixed(2);
    const my = ((y0 + y1) / 2).toFixed(2);
    d += ` Q ${x0.toFixed(2)} ${y0.toFixed(2)} ${mx} ${my}`;
  }
  const [lx, ly] = pts[pts.length - 1];
  d += ` L ${lx.toFixed(2)} ${ly.toFixed(2)} L -120 ${height.toFixed(2)} Z`;
  return d;
}

/** Builds just the open leading stroke path for the delicate wet-ink meniscus sheen. */
function buildInkStroke(xCenter: number, height: number, phase: number, bow: number): string {
  const steps = 28;
  const pts: Array<[number, number]> = [];
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const y = t * height;
    const parabolic = 1 - Math.pow(t * 2 - 1, 2);
    const wave =
      Math.sin(t * Math.PI * 3.2 + phase) * 8.5 +
      Math.sin(t * Math.PI * 7.4 - phase * 0.65) * 4.2 +
      Math.cos(t * Math.PI * 12.1 + phase * 1.15) * 1.8;
    pts.push([xCenter + wave + bow * parabolic, y]);
  }
  let d = `M ${pts[0][0].toFixed(2)} 0`;
  for (let i = 0; i < pts.length - 1; i += 1) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[i + 1];
    d += ` Q ${x0.toFixed(2)} ${y0.toFixed(2)} ${((x0 + x1) / 2).toFixed(2)} ${((y0 + y1) / 2).toFixed(2)}`;
  }
  const [lx, ly] = pts[pts.length - 1];
  d += ` L ${lx.toFixed(2)} ${ly.toFixed(2)}`;
  return d;
}

const INK_LAYERS = [
  { offset: 22, opacity: 0.14, phaseShift: 0.9, amp: 1.18 },
  { offset: 14, opacity: 0.28, phaseShift: 0.55, amp: 1.08 },
  { offset: 7, opacity: 0.52, phaseShift: 0.25, amp: 1.02 },
  { offset: 0, opacity: 1, phaseShift: 0, amp: 1 },
] as const;

export function InkRevealSlider({
  before,
  after,
  value,
  defaultValue = 50,
  onValueChange,
  mode = "ink",
  beforeLabel,
  afterLabel,
  ariaLabel = "Image comparison slider",
  showPercentage = true,
  step = 5,
  clickToSeek = true,
  disabled = false,
  className = "",
}: InkRevealSliderProps) {
  const prefersReduced = useReducedMotion();
  const maskId = React.useId().replace(/:/g, "");
  const [innerValue, setInnerValue] = React.useState(() => clamp(defaultValue, 0, 100));
  const currentValue = clamp(value ?? innerValue, 0, 100);

  const [dragging, setDragging] = React.useState(false);
  const [focused, setFocused] = React.useState(false);
  const [size, setSize] = React.useState<{ w: number; h: number }>({ w: 480, h: 280 });

  const containerRef = React.useRef<HTMLDivElement>(null);
  const handleRef = React.useRef<HTMLDivElement>(null);
  const maskPathRefs = React.useRef<Array<SVGPathElement | null>>([]);
  const meniscusRef = React.useRef<SVGPathElement | null>(null);
  const pointerIdRef = React.useRef<number | null>(null);
  const lastSampleRef = React.useRef<{ x: number; t: number }>({ x: currentValue, t: 0 });
  const phaseRef = React.useRef(1.1);
  const bowRef = React.useRef(0);

  // Damped spring driving both the curtain geometry and the floating tactile handle
  const targetPct = useMotionValue(currentValue);
  const smoothPct = useSpring(
    targetPct,
    prefersReduced
      ? { stiffness: 2000, damping: 120, mass: 0.1 }
      : { stiffness: 420, damping: 34, mass: 0.45 },
  );

  // Velocity-driven subtle pendulum tilt on the floating handle
  const rawTilt = useMotionValue(0);
  const smoothTilt = useSpring(rawTilt, { stiffness: 360, damping: 24, mass: 0.4 });

  const leftStyle = useTransform(smoothPct, (p) => `${p}%`);
  const curtainClip = useTransform(smoothPct, (p) => `inset(0 ${Math.max(0, 100 - p).toFixed(3)}% 0 0)`);

  React.useEffect(() => {
    targetPct.set(currentValue);
  }, [currentValue, targetPct]);

  React.useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const w = Math.max(1, Math.round(entry.contentRect.width));
      const h = Math.max(1, Math.round(entry.contentRect.height));
      setSize((prev) => (prev.w === w && prev.h === h ? prev : { w, h }));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Update the feathered ink SVG mask directly in sync with smoothPct without React re-renders
  const updateInkPaths = React.useCallback(
    (pct: number, width: number, height: number) => {
      if (mode !== "ink") return;
      const xCenter = (pct / 100) * width;
      const edgeFade = Math.min(1, Math.min(pct, 100 - pct) / 6);
      const effectiveAmp = prefersReduced ? 0.35 * edgeFade : edgeFade;
      const effectiveBow = prefersReduced ? 0 : bowRef.current * edgeFade;

      for (let i = 0; i < INK_LAYERS.length; i += 1) {
        const pathEl = maskPathRefs.current[i];
        if (!pathEl) continue;
        const layer = INK_LAYERS[i];
        const d = buildInkContour(
          xCenter,
          height,
          phaseRef.current + layer.phaseShift,
          effectiveBow,
          layer.offset * edgeFade,
          layer.amp * effectiveAmp,
        );
        pathEl.setAttribute("d", d);
      }

      if (meniscusRef.current) {
        const strokeD = buildInkStroke(xCenter, height, phaseRef.current, effectiveBow);
        meniscusRef.current.setAttribute("d", strokeD);
        meniscusRef.current.setAttribute("stroke-opacity", (0.42 * edgeFade).toFixed(3));
      }
    },
    [mode, prefersReduced],
  );

  React.useEffect(() => {
    updateInkPaths(smoothPct.get(), size.w, size.h);
  }, [size, mode, updateInkPaths, smoothPct]);

  React.useEffect(() => {
    let prev = smoothPct.get();
    let prevTime = performance.now();
    let settleRaf = 0;

    const decayTiltAndBow = () => {
      settleRaf = 0;
      bowRef.current *= 0.84;
      if (Math.abs(bowRef.current) < 0.15) {
        bowRef.current = 0;
        updateInkPaths(smoothPct.get(), size.w, size.h);
        return;
      }
      updateInkPaths(smoothPct.get(), size.w, size.h);
      settleRaf = requestAnimationFrame(decayTiltAndBow);
    };

    const unsub = smoothPct.on("change", (latest) => {
      const now = performance.now();
      const dt = Math.max(4, now - prevTime);
      const velocityPctPerSec = ((latest - prev) / dt) * 1000;
      prev = latest;
      prevTime = now;

      if (!prefersReduced) {
        // Subtle organic phase drift & parabolic drag bow
        phaseRef.current += (velocityPctPerSec * dt) * 0.00018;
        const desiredBow = clamp(-velocityPctPerSec * 0.095, -18, 18);
        bowRef.current += (desiredBow - bowRef.current) * 0.28;
        rawTilt.set(clamp(velocityPctPerSec * 0.032, -8, 8));
      } else {
        bowRef.current = 0;
        rawTilt.set(0);
      }

      updateInkPaths(latest, size.w, size.h);

      if (settleRaf) cancelAnimationFrame(settleRaf);
      settleRaf = requestAnimationFrame(() => {
        rawTilt.set(0);
        decayTiltAndBow();
      });
    });

    return () => {
      unsub();
      if (settleRaf) cancelAnimationFrame(settleRaf);
    };
  }, [smoothPct, rawTilt, prefersReduced, size.w, size.h, updateInkPaths]);

  const commitValue = React.useCallback(
    (next: number) => {
      const clamped = Math.round(clamp(next, 0, 100) * 10) / 10;
      if (value === undefined) setInnerValue(clamped);
      targetPct.set(clamped);
      onValueChange?.(clamped);
    },
    [value, targetPct, onValueChange],
  );

  const clientXToPct = React.useCallback((clientX: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return 50;
    return clamp(((clientX - rect.left) / rect.width) * 100, 0, 100);
  }, []);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (disabled || event.button !== 0) return;
    const isHandle = handleRef.current?.contains(event.target as Node) ?? false;
    if (!isHandle && !clickToSeek) return;

    event.preventDefault();
    pointerIdRef.current = event.pointerId;
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
    handleRef.current?.focus({ preventScroll: true });

    const next = clientXToPct(event.clientX);
    lastSampleRef.current = { x: next, t: performance.now() };
    commitValue(next);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || pointerIdRef.current !== event.pointerId) return;
    const next = clientXToPct(event.clientX);
    const now = performance.now();
    const dt = Math.max(4, now - lastSampleRef.current.t);
    const vel = ((next - lastSampleRef.current.x) / dt) * 1000;
    lastSampleRef.current = { x: next, t: now };
    if (!prefersReduced) {
      rawTilt.set(clamp(vel * 0.036, -8.5, 8.5));
    }
    commitValue(next);
  };

  const endDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== event.pointerId) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    pointerIdRef.current = null;
    setDragging(false);
    rawTilt.set(0);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    const delta = event.shiftKey ? step * 2 : step;
    let next: number | null = null;
    if (event.key === "ArrowLeft" || event.key === "ArrowDown") next = currentValue - delta;
    else if (event.key === "ArrowRight" || event.key === "ArrowUp") next = currentValue + delta;
    else if (event.key === "PageDown") next = currentValue - step * 3;
    else if (event.key === "PageUp") next = currentValue + step * 3;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = 100;

    if (next === null) return;
    event.preventDefault();
    commitValue(next);
  };

  const roundedPct = Math.round(currentValue);
  const hideBeforeLabel = currentValue < 18;
  const hideAfterLabel = currentValue > 82;

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      className={`group/ink relative select-none overflow-hidden rounded-2xl border border-border bg-card shadow-[0_1px_2px_rgba(0,0,0,0.04)] touch-none ${
        disabled ? "cursor-default opacity-65" : dragging ? "cursor-grabbing" : clickToSeek ? "cursor-ew-resize" : "cursor-default"
      } ${className}`}
    >
      {/* Hidden SVG mask definition for organic feathered ink wave mode */}
      {mode === "ink" ? (
        <svg
          aria-hidden
          width={size.w}
          height={size.h}
          viewBox={`0 0 ${size.w} ${size.h}`}
          className="pointer-events-none absolute inset-0 z-10 size-full"
        >
          <defs>
            <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width={size.w} height={size.h}>
              <rect x="0" y="0" width={size.w} height={size.h} fill="black" />
              {INK_LAYERS.map((layer, index) => (
                <path
                  key={layer.offset}
                  ref={(el) => {
                    maskPathRefs.current[index] = el;
                  }}
                  fill="white"
                  fillOpacity={layer.opacity}
                />
              ))}
            </mask>
          </defs>
          {/* Subtle luminous meniscus line riding the ink wave crest */}
          <path
            ref={meniscusRef}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
            className="text-foreground/70"
          />
        </svg>
      ) : null}

      {/* Base layer (after) */}
      <div className="absolute inset-0 size-full">{after}</div>

      {/* Revealed layer (before) */}
      <motion.div
        style={
          mode === "curtain"
            ? { clipPath: curtainClip }
            : {
                maskImage: `url(#${maskId})`,
                WebkitMaskImage: `url(#${maskId})`,
              }
        }
        className="absolute inset-0 size-full will-change-[clip-path]"
      >
        {before}
      </motion.div>

      {/* Corner scene labels */}
      {beforeLabel ? (
        <span
          aria-hidden
          className={`pointer-events-none absolute top-3 left-3 z-20 inline-flex items-center rounded-full border border-border/80 bg-background/80 px-2.5 py-1 text-[11px] font-medium tracking-wide text-foreground backdrop-blur-sm transition-opacity duration-200 ${
            hideBeforeLabel ? "opacity-0" : "opacity-100"
          }`}
        >
          {beforeLabel}
        </span>
      ) : null}
      {afterLabel ? (
        <span
          aria-hidden
          className={`pointer-events-none absolute top-3 right-3 z-20 inline-flex items-center rounded-full border border-border/80 bg-background/80 px-2.5 py-1 text-[11px] font-medium tracking-wide text-foreground backdrop-blur-sm transition-opacity duration-200 ${
            hideAfterLabel ? "opacity-0" : "opacity-100"
          }`}
        >
          {afterLabel}
        </span>
      ) : null}

      {/* Curtain hairline divider (crisp architectural mode) */}
      {mode === "curtain" ? (
        <motion.div
          aria-hidden
          style={{ left: leftStyle }}
          className="pointer-events-none absolute inset-y-0 z-20 w-px -translate-x-1/2 bg-background/90 shadow-[0_0_0_1px_rgba(0,0,0,0.16)]"
        />
      ) : null}

      {/* Tactile floating handle with velocity pendulum tilt */}
      <motion.div
        style={{ left: leftStyle }}
        className="pointer-events-none absolute inset-y-0 z-30 flex items-center justify-center -translate-x-1/2"
      >
        <motion.div
          ref={handleRef}
          role="slider"
          tabIndex={disabled ? -1 : 0}
          aria-label={ariaLabel}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={roundedPct}
          aria-valuetext={`${roundedPct}%`}
          aria-disabled={disabled}
          onKeyDown={handleKeyDown}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={{ rotate: prefersReduced ? 0 : smoothTilt }}
          animate={{
            scale: dragging ? 1.07 : 1,
          }}
          transition={{ type: "spring", stiffness: 460, damping: 32 }}
          className={`pointer-events-auto relative flex h-10 w-8 cursor-ew-resize items-center justify-center rounded-full border transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
            dragging
              ? "cursor-grabbing border-foreground bg-foreground text-background shadow-[0_8px_24px_rgba(0,0,0,0.22)]"
              : "border-border bg-card/95 text-foreground shadow-[0_4px_16px_rgba(0,0,0,0.12)] hover:border-foreground/40 hover:bg-card"
          }`}
        >
          <GripVertical className="size-3.5" aria-hidden />

          {/* Monospace live readout badge on active drag / keyboard focus */}
          {showPercentage ? (
            <span
              aria-hidden
              className={`pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 rounded-md border border-border bg-card px-1.5 py-0.5 font-mono text-[11px] tabular-nums text-foreground shadow-[0_2px_8px_rgba(0,0,0,0.08)] transition-all duration-150 ${
                dragging || focused ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0"
              }`}
            >
              {roundedPct}%
            </span>
          ) : null}
        </motion.div>
      </motion.div>
    </div>
  );
}

export default InkRevealSlider;
