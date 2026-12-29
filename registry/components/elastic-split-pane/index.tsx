import * as React from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type AnimationPlaybackControls,
} from "motion/react";

export interface ElasticSplitPaneProps {
  /** Content rendered inside the left pane */
  left: React.ReactNode;
  /** Content rendered inside the right pane */
  right: React.ReactNode;
  /** Controlled split ratio between minRatio and maxRatio (0–1) */
  ratio?: number;
  /** Initial ratio when uncontrolled; also used as the double-click reset target */
  defaultRatio?: number;
  /** Fired whenever the logical split ratio changes */
  onRatioChange?: (ratio: number) => void;
  /** Minimum logical ratio before rubber-band resistance engages (0.08–0.45) */
  minRatio?: number;
  /** Maximum logical ratio before rubber-band resistance engages (0.55–0.92) */
  maxRatio?: number;
  /** Maximum visual rubber-band overshoot beyond bounds (0–0.14) */
  maxOvershoot?: number;
  /** Keyboard Left/Right step size in ratio units (0–1) */
  step?: number;
  /** Show live monospace split readout chip while dragging or focused */
  showReadout?: boolean;
  /** Accessible name for the resize separator */
  ariaLabel?: string;
  disabled?: boolean;
  className?: string;
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Smooth asymptotic rubber-band transfer function: resists progressively, never exceeds limit. */
function rubberBand(excess: number, limit: number): number {
  if (excess <= 0 || limit <= 0) return 0;
  return (excess * limit) / (excess + limit * 1.45);
}

export function ElasticSplitPane({
  left,
  right,
  ratio,
  defaultRatio = 0.5,
  onRatioChange,
  minRatio = 0.25,
  maxRatio = 0.75,
  maxOvershoot = 0.085,
  step = 0.05,
  showReadout = true,
  ariaLabel = "Resizable split pane divider",
  disabled = false,
  className = "",
}: ElasticSplitPaneProps) {
  const prefersReduced = useReducedMotion();

  const safeMin = clamp(minRatio, 0.08, 0.45);
  const safeMax = clamp(maxRatio, Math.max(safeMin + 0.1, 0.55), 0.92);
  const safeOvershoot = clamp(maxOvershoot, 0, 0.14);
  const resetTarget = clamp(defaultRatio, safeMin, safeMax);

  const [innerRatio, setInnerRatio] = React.useState(resetTarget);
  const logicalRatio = clamp(ratio ?? innerRatio, safeMin, safeMax);

  const [dragging, setDragging] = React.useState(false);
  const [focused, setFocused] = React.useState(false);
  const [overshootSide, setOvershootSide] = React.useState<"min" | "max" | null>(null);
  const [tension, setTension] = React.useState(0);

  const containerRef = React.useRef<HTMLDivElement>(null);
  const separatorRef = React.useRef<HTMLDivElement>(null);
  const pointerIdRef = React.useRef<number | null>(null);
  const animRef = React.useRef<AnimationPlaybackControls | null>(null);
  const bumpTimerRef = React.useRef<number | null>(null);

  const visualRatio = useMotionValue(logicalRatio);
  const leftBasis = useTransform(visualRatio, (r) => `${(r * 100).toFixed(3)}%`);

  const stopAnim = React.useCallback(() => {
    animRef.current?.stop();
    animRef.current = null;
  }, []);

  const springTo = React.useCallback(
    (target: number) => {
      stopAnim();
      if (prefersReduced) {
        visualRatio.set(target);
        return;
      }
      animRef.current = animate(visualRatio, target, {
        type: "spring",
        stiffness: 450,
        damping: 28,
        mass: 0.65,
      });
    },
    [prefersReduced, stopAnim, visualRatio],
  );

  // Sync visual ratio when controlled prop or bounds change outside an active drag
  React.useEffect(() => {
    if (dragging) return;
    springTo(logicalRatio);
  }, [logicalRatio, dragging, springTo]);

  React.useEffect(() => {
    return () => {
      stopAnim();
      if (bumpTimerRef.current !== null) {
        window.clearTimeout(bumpTimerRef.current);
      }
    };
  }, [stopAnim]);

  const commitRatio = React.useCallback(
    (next: number) => {
      const clamped = Math.round(clamp(next, safeMin, safeMax) * 1000) / 1000;
      if (ratio === undefined) setInnerRatio(clamped);
      onRatioChange?.(clamped);
      return clamped;
    },
    [ratio, safeMin, safeMax, onRatioChange],
  );

  const triggerElasticBump = React.useCallback(
    (side: "min" | "max") => {
      if (prefersReduced || safeOvershoot <= 0) return;
      if (bumpTimerRef.current !== null) window.clearTimeout(bumpTimerRef.current);
      const bump = Math.min(0.018, safeOvershoot * 0.32);
      const target = side === "min" ? safeMin : safeMax;
      setOvershootSide(side);
      setTension(0.45);
      stopAnim();
      animRef.current = animate(visualRatio, side === "min" ? target - bump : target + bump, {
        duration: 0.09,
        ease: [0.22, 1, 0.36, 1],
      });
      bumpTimerRef.current = window.setTimeout(() => {
        bumpTimerRef.current = null;
        setOvershootSide(null);
        setTension(0);
        springTo(target);
      }, 95);
    },
    [prefersReduced, safeOvershoot, safeMin, safeMax, stopAnim, visualRatio, springTo],
  );

  const updateFromClientX = React.useCallback(
    (clientX: number) => {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect || rect.width <= 0) return;
      const raw = (clientX - rect.left) / rect.width;

      if (raw < safeMin) {
        const damped = prefersReduced ? 0 : rubberBand(safeMin - raw, safeOvershoot);
        visualRatio.set(clamp(safeMin - damped, 0.04, safeMin));
        setOvershootSide(damped > 0.002 ? "min" : null);
        setTension(safeOvershoot > 0 ? clamp(damped / safeOvershoot, 0, 1) : 0);
        commitRatio(safeMin);
        return;
      }

      if (raw > safeMax) {
        const damped = prefersReduced ? 0 : rubberBand(raw - safeMax, safeOvershoot);
        visualRatio.set(clamp(safeMax + damped, safeMax, 0.96));
        setOvershootSide(damped > 0.002 ? "max" : null);
        setTension(safeOvershoot > 0 ? clamp(damped / safeOvershoot, 0, 1) : 0);
        commitRatio(safeMax);
        return;
      }

      visualRatio.set(raw);
      setOvershootSide(null);
      setTension(0);
      commitRatio(raw);
    },
    [safeMin, safeMax, safeOvershoot, prefersReduced, visualRatio, commitRatio],
  );

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (disabled || event.button !== 0) return;
    event.preventDefault();
    stopAnim();
    pointerIdRef.current = event.pointerId;
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
    separatorRef.current?.focus({ preventScroll: true });
    updateFromClientX(event.clientX);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || pointerIdRef.current !== event.pointerId) return;
    updateFromClientX(event.clientX);
  };

  const endDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== event.pointerId) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    pointerIdRef.current = null;
    setDragging(false);
    setOvershootSide(null);
    setTension(0);
    springTo(logicalRatio);
  };

  const handleDoubleClick = () => {
    if (disabled) return;
    const committed = commitRatio(resetTarget);
    setOvershootSide(null);
    setTension(0);
    springTo(committed);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    const delta = event.shiftKey ? step * 2 : step;

    if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
      event.preventDefault();
      if (logicalRatio <= safeMin + 0.001) {
        triggerElasticBump("min");
        return;
      }
      const next = commitRatio(logicalRatio - delta);
      springTo(next);
    } else if (event.key === "ArrowRight" || event.key === "ArrowUp") {
      event.preventDefault();
      if (logicalRatio >= safeMax - 0.001) {
        triggerElasticBump("max");
        return;
      }
      const next = commitRatio(logicalRatio + delta);
      springTo(next);
    } else if (event.key === "Home") {
      event.preventDefault();
      const next = commitRatio(safeMin);
      springTo(next);
    } else if (event.key === "End") {
      event.preventDefault();
      const next = commitRatio(safeMax);
      springTo(next);
    } else if (event.key === "Enter" || event.key === "0") {
      event.preventDefault();
      const next = commitRatio(resetTarget);
      springTo(next);
    }
  };

  const leftPct = Math.round(logicalRatio * 100);
  const rightPct = 100 - leftPct;

  return (
    <div
      ref={containerRef}
      className={`relative flex w-full select-none overflow-hidden rounded-2xl border border-border bg-card shadow-[0_1px_2px_rgba(0,0,0,0.04)] ${
        dragging ? "cursor-col-resize" : ""
      } ${className}`}
    >
      {/* Left pane */}
      <motion.div
        style={{ flexBasis: leftBasis }}
        className="relative h-full min-w-0 shrink-0 grow-0 overflow-hidden"
      >
        {left}
        {/* Subtle boundary tension sheen when resisting past minRatio */}
        <div
          aria-hidden
          style={{ opacity: overshootSide === "min" ? 0.14 + tension * 0.24 : 0 }}
          className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-foreground to-transparent transition-opacity duration-150"
        />
      </motion.div>

      {/* Interactive elastic divider track */}
      <div
        ref={separatorRef}
        role="separator"
        tabIndex={disabled ? -1 : 0}
        aria-orientation="vertical"
        aria-label={ariaLabel}
        aria-valuemin={Math.round(safeMin * 100)}
        aria-valuemax={Math.round(safeMax * 100)}
        aria-valuenow={leftPct}
        aria-valuetext={`${leftPct}% / ${rightPct}%`}
        aria-disabled={disabled}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onDoubleClick={handleDoubleClick}
        onKeyDown={handleKeyDown}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        className={`group/divider relative z-20 flex w-px shrink-0 items-center justify-center outline-none touch-none ${
          disabled ? "cursor-default" : "cursor-col-resize"
        }`}
      >
        {/* Full-height hairline seam */}
        <span
          aria-hidden
          className={`pointer-events-none absolute inset-y-0 left-1/2 w-px -translate-x-1/2 transition-colors duration-150 ${
            dragging
              ? "bg-foreground/45"
              : "bg-border group-hover/divider:bg-foreground/30 group-focus-visible/divider:bg-foreground/45"
          }`}
        />

        {/* Generous invisible pointer hit target (20px wide) */}
        <span aria-hidden className="absolute inset-y-0 -left-2.5 -right-2.5" />

        {/* Tactile center grab pill that widens & illuminates on hover / drag */}
        <span
          aria-hidden
          style={{
            transform:
              overshootSide && !prefersReduced
                ? `scaleY(${(1 + tension * 0.12).toFixed(3)}) scaleX(${(1 - tension * 0.12).toFixed(3)})`
                : undefined,
          }}
          className={`pointer-events-none relative z-10 rounded-full transition-[width,height,background-color,box-shadow] duration-150 ${
            dragging
              ? "h-14 w-2 bg-foreground shadow-[0_0_0_3px_var(--card),0_4px_14px_rgba(0,0,0,0.18)]"
              : "h-9 w-[5px] bg-border shadow-[0_0_0_2px_var(--card)] group-hover/divider:h-11 group-hover/divider:w-1.5 group-hover/divider:bg-foreground/65 group-focus-visible/divider:h-12 group-focus-visible/divider:w-1.5 group-focus-visible/divider:bg-foreground group-focus-visible/divider:ring-2 group-focus-visible/divider:ring-ring group-focus-visible/divider:ring-offset-2 group-focus-visible/divider:ring-offset-card"
          }`}
        />

        {/* Live monospace ratio readout pill */}
        {showReadout ? (
          <span
            aria-hidden
            className={`pointer-events-none absolute top-3 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap rounded-full border border-border bg-card/95 px-2 py-0.5 font-mono text-[11px] tabular-nums text-foreground shadow-[0_2px_10px_rgba(0,0,0,0.08)] backdrop-blur-sm transition-all duration-150 ${
              dragging || focused ? "translate-y-0 opacity-100" : "-translate-y-1 opacity-0"
            }`}
          >
            {leftPct}
            <span className="mx-0.5 text-muted-foreground">/</span>
            {rightPct}
          </span>
        ) : null}
      </div>

      {/* Right pane */}
      <div className="relative h-full min-w-0 flex-1 overflow-hidden">
        {right}
        {/* Subtle boundary tension sheen when resisting past maxRatio */}
        <div
          aria-hidden
          style={{ opacity: overshootSide === "max" ? 0.14 + tension * 0.24 : 0 }}
          className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-foreground to-transparent transition-opacity duration-150"
        />
      </div>
    </div>
  );
}

export default ElasticSplitPane;
