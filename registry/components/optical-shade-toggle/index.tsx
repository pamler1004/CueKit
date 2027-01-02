"use client";

import * as React from "react";
import { GripHorizontal, Moon, Sun } from "lucide-react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";

export interface OpticalShadeStatus {
  badge: string;
  title: string;
  subtitle: string;
}

export interface OpticalShadeToggleProps {
  /** Scene revealed when the shade is open (value near 0) */
  dayScene?: React.ReactNode;
  /** Scene revealed as the shade sweeps down into darkroom/focus mode (value near 1) */
  nightScene?: React.ReactNode;
  /** Controlled shutter position from 0 (open/daylight) to 1 (drawn/darkroom) */
  value?: number;
  /** Initial shutter position (0–1) when uncontrolled */
  defaultValue?: number;
  /** Fired whenever the shutter position changes */
  onValueChange?: (value: number) => void;
  /** Snap gently to 0 or 1 when released near the ends or flicked quickly */
  snap?: boolean;
  /** Distance from 0 or 1 within which release snaps cleanly */
  snapThreshold?: number;
  /** Optional embedded status copy for daylight mode */
  dayStatus?: OpticalShadeStatus;
  /** Optional embedded status copy for darkroom/focus mode */
  nightStatus?: OpticalShadeStatus;
  /** Show subtle graduated millimeter ticks along the aperture bezel */
  showScale?: boolean;
  /** Accessible label for the vertical shutter handle */
  ariaLabel?: string;
  /** Keyboard step size in 0..1 units */
  step?: number;
  disabled?: boolean;
  className?: string;
}

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

const DEFAULT_DAY_STATUS: OpticalShadeStatus = {
  badge: "DAYLIGHT",
  title: "Open Studio",
  subtitle: "Ambient light active",
};

const DEFAULT_NIGHT_STATUS: OpticalShadeStatus = {
  badge: "DARKROOM",
  title: "Focus Shutter",
  subtitle: "Glare damped",
};

function ProceduralApertureScene({ mode }: { mode: "day" | "night" }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 480 300"
      preserveAspectRatio="xMidYMid slice"
      className="size-full select-none"
    >
      <defs>
        <linearGradient id={`cue-shade-sky-${mode}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={mode === "day" ? "oklch(0.94 0.008 85)" : "oklch(0.20 0.012 250)"} />
          <stop offset="100%" stopColor={mode === "day" ? "oklch(0.84 0.010 85)" : "oklch(0.12 0.008 250)"} />
        </linearGradient>
        <linearGradient id={`cue-shade-arch-${mode}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={mode === "day" ? "oklch(0.97 0.004 85)" : "oklch(0.28 0.008 250)"} />
          <stop offset="100%" stopColor={mode === "day" ? "oklch(0.76 0.008 85)" : "oklch(0.16 0.006 250)"} />
        </linearGradient>
      </defs>
      <rect width="480" height="300" fill={`url(#cue-shade-sky-${mode})`} />
      <circle
        cx={mode === "day" ? 350 : 350}
        cy={mode === "day" ? 86 : 86}
        r={mode === "day" ? 36 : 22}
        fill={mode === "day" ? "oklch(0.99 0.004 85)" : "oklch(0.84 0.014 245)"}
        opacity={mode === "day" ? 0.9 : 0.7}
      />
      <path d="M0 198 H480 V300 H0 Z" fill={mode === "day" ? "oklch(0.72 0.008 85)" : "oklch(0.14 0.006 250)"} />
      <path
        d="M54 300 V112 H244 V300 H204 V156 H94 V300 Z"
        fill={`url(#cue-shade-arch-${mode})`}
      />
      <rect
        x="266"
        y="150"
        width="160"
        height="10"
        rx="2"
        fill={mode === "day" ? "oklch(0.90 0.005 85)" : "oklch(0.32 0.010 250)"}
      />
      <rect
        x="284"
        y="160"
        width="12"
        height="140"
        fill={mode === "day" ? "oklch(0.82 0.006 85)" : "oklch(0.24 0.008 250)"}
      />
      <rect
        x="398"
        y="160"
        width="12"
        height="140"
        fill={mode === "day" ? "oklch(0.82 0.006 85)" : "oklch(0.24 0.008 250)"}
      />
    </svg>
  );
}

const SCALE_TICKS = [0, 0.25, 0.5, 0.75, 1] as const;

export function OpticalShadeToggle({
  dayScene,
  nightScene,
  value,
  defaultValue = 0.28,
  onValueChange,
  snap = true,
  snapThreshold = 0.12,
  dayStatus = DEFAULT_DAY_STATUS,
  nightStatus = DEFAULT_NIGHT_STATUS,
  showScale = true,
  ariaLabel = "Optical window shade shutter",
  step = 0.1,
  disabled = false,
  className = "",
}: OpticalShadeToggleProps) {
  const prefersReduced = useReducedMotion();
  const [innerValue, setInnerValue] = React.useState(() => clamp(defaultValue, 0, 1));
  const currentValue = clamp(value ?? innerValue, 0, 1);
  const [dragging, setDragging] = React.useState(false);

  const stageRef = React.useRef<HTMLDivElement>(null);
  const handleRef = React.useRef<HTMLDivElement>(null);
  const pointerIdRef = React.useRef<number | null>(null);
  const dragOriginRef = React.useRef<{ y: number; value: number; lastY: number; lastT: number; velocity: number }>({
    y: 0,
    value: currentValue,
    lastY: 0,
    lastT: 0,
    velocity: 0,
  });

  const targetShade = useMotionValue(currentValue);
  const smoothShade = useSpring(
    targetShade,
    prefersReduced
      ? { stiffness: 2000, damping: 140, mass: 0.1 }
      : { stiffness: 420, damping: 34, mass: 0.48 },
  );

  React.useEffect(() => {
    targetShade.set(currentValue);
  }, [currentValue, targetShade]);

  // Derived motion transforms — 100% GPU-composited without per-frame React re-renders
  const shadeHeight = useTransform(smoothShade, (v) => `${(v * 100).toFixed(3)}%`);
  const nightClip = useTransform(smoothShade, (v) => `inset(0 0 ${Math.max(0, (1 - v) * 100).toFixed(3)}% 0)`);
  const ambientVeilOpacity = useTransform(smoothShade, [0, 0.5, 1], [0, 0.18, 0.46]);
  const sillShadowOpacity = useTransform(smoothShade, [0, 0.08, 0.94, 1], [0, 0.28, 0.22, 0]);
  const handleTop = useTransform(smoothShade, (v) => `${(8 + v * 74).toFixed(3)}%`);

  const commitValue = React.useCallback(
    (next: number) => {
      const clamped = Math.round(clamp(next, 0, 1) * 1000) / 1000;
      if (value === undefined) setInnerValue(clamped);
      targetShade.set(clamped);
      onValueChange?.(clamped);
    },
    [value, targetShade, onValueChange],
  );

  const clientYToShade = React.useCallback((clientY: number) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect || rect.height <= 0) return 0;
    const travelTop = rect.top + rect.height * 0.08;
    const travelHeight = Math.max(1, rect.height * 0.74);
    return clamp((clientY - travelTop) / travelHeight, 0, 1);
  }, []);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (disabled || event.button !== 0) return;
    event.preventDefault();
    pointerIdRef.current = event.pointerId;
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
    handleRef.current?.focus({ preventScroll: true });

    const isHandle = handleRef.current?.contains(event.target as Node) ?? false;
    const now = performance.now();
    if (isHandle) {
      dragOriginRef.current = {
        y: event.clientY,
        value: currentValue,
        lastY: event.clientY,
        lastT: now,
        velocity: 0,
      };
    } else {
      const next = clientYToShade(event.clientY);
      dragOriginRef.current = {
        y: event.clientY,
        value: next,
        lastY: event.clientY,
        lastT: now,
        velocity: 0,
      };
      commitValue(next);
    }
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || pointerIdRef.current !== event.pointerId) return;
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect || rect.height <= 0) return;
    const travelHeight = Math.max(1, rect.height * 0.74);
    const deltaShade = (event.clientY - dragOriginRef.current.y) / travelHeight;
    const next = clamp(dragOriginRef.current.value + deltaShade, 0, 1);

    const now = performance.now();
    const dt = Math.max(4, now - dragOriginRef.current.lastT);
    const instVel = ((event.clientY - dragOriginRef.current.lastY) / travelHeight / dt) * 1000;
    dragOriginRef.current.velocity = dragOriginRef.current.velocity * 0.55 + instVel * 0.45;
    dragOriginRef.current.lastY = event.clientY;
    dragOriginRef.current.lastT = now;

    commitValue(next);
  };

  const finishDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== event.pointerId) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    pointerIdRef.current = null;
    setDragging(false);

    if (snap) {
      const vel = dragOriginRef.current.velocity;
      if (vel > 1.35) {
        commitValue(1);
      } else if (vel < -1.35) {
        commitValue(0);
      } else if (currentValue <= snapThreshold) {
        commitValue(0);
      } else if (currentValue >= 1 - snapThreshold) {
        commitValue(1);
      }
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    const inc = event.shiftKey ? step * 2 : step;
    let next: number | null = null;
    if (event.key === "ArrowDown" || event.key === "ArrowRight") next = currentValue + inc;
    else if (event.key === "ArrowUp" || event.key === "ArrowLeft") next = currentValue - inc;
    else if (event.key === "PageDown") next = currentValue + step * 3;
    else if (event.key === "PageUp") next = currentValue - step * 3;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = 1;
    else if (event.key === "Enter" || event.key === " ") next = currentValue >= 0.5 ? 0 : 1;

    if (next === null) return;
    event.preventDefault();
    commitValue(next);
  };

  const isDarkroom = currentValue >= 0.5;
  const pct = Math.round(currentValue * 100);
  const exposureEv = -(currentValue * 3.2);
  const activeStatus = isDarkroom ? nightStatus : dayStatus;

  return (
    <div
      className={`relative flex w-full max-w-full min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-card p-2 shadow-[0_1px_2px_rgba(0,0,0,0.04)] ${className}`}
    >
      {/* Recessed architectural aperture stage */}
      <div
        ref={stageRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        className={`relative flex-1 overflow-hidden rounded-xl border border-border/80 bg-muted select-none touch-none ${
          disabled ? "cursor-default opacity-65" : dragging ? "cursor-grabbing" : "cursor-ns-resize"
        }`}
      >
        {/* Daylight base layer */}
        <div className="absolute inset-0 size-full">
          {dayScene ?? <ProceduralApertureScene mode="day" />}
        </div>

        {/* Darkroom / Night scene revealed progressively behind the sweeping shutter */}
        <motion.div
          style={{ clipPath: nightClip }}
          className="absolute inset-0 size-full will-change-[clip-path]"
        >
          {nightScene ?? <ProceduralApertureScene mode="night" />}
        </motion.div>

        {/* Progressive optical dimming veil */}
        <motion.div
          aria-hidden="true"
          style={{ opacity: ambientVeilOpacity }}
          className="pointer-events-none absolute inset-0 bg-foreground"
        />

        {/* Matte louvered optical shutter curtain */}
        <motion.div
          aria-hidden="true"
          style={{ height: shadeHeight }}
          className="pointer-events-none absolute inset-x-0 top-0 z-10 overflow-hidden border-b border-border/80 bg-card/65 backdrop-blur-[2px]"
        >
          <div
            className="size-full opacity-45"
            style={{
              backgroundImage:
                "repeating-linear-gradient(180deg, transparent 0px, transparent 9px, currentColor 9px, currentColor 10px)",
            }}
          />
          <div className="absolute inset-x-0 bottom-0 h-px bg-foreground/20" />
        </motion.div>

        {/* Soft cast shadow beneath the shutter sill */}
        <motion.div
          aria-hidden="true"
          style={{ top: shadeHeight, opacity: sillShadowOpacity }}
          className="pointer-events-none absolute inset-x-0 z-10 h-6 bg-gradient-to-b from-foreground/45 to-transparent"
        />

        {/* Precision side aperture rail ticks */}
        {showScale ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-[8%] left-2.5 z-20 flex flex-col justify-between"
          >
            {SCALE_TICKS.map((tick) => {
              const passed = currentValue >= tick - 0.02;
              return (
                <span
                  key={tick}
                  className={`block h-px rounded-full transition-all duration-200 ${
                    tick === 0 || tick === 0.5 || tick === 1 ? "w-2.5" : "w-1.5"
                  } ${passed ? "bg-foreground/75" : "bg-background/70"}`}
                />
              );
            })}
          </div>
        ) : null}

        {/* Top-right exposure telemetry pill */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-2.5 right-2.5 z-20 flex items-center gap-1.5 rounded-full border border-border/80 bg-background/85 px-2.5 py-0.5 font-mono text-[11px] tabular-nums text-foreground backdrop-blur-sm"
        >
          <span>{exposureEv === 0 ? "EV 0.0" : `EV ${exposureEv.toFixed(1)}`}</span>
          <span className="text-muted-foreground">·</span>
          <span>{pct}%</span>
        </div>

        {/* Tactile vertical pull-bar shutter handle */}
        <motion.div
          style={{ top: handleTop }}
          className="pointer-events-none absolute inset-x-0 z-30 flex -translate-y-1/2 justify-center px-6"
        >
          <motion.div
            ref={handleRef}
            role="slider"
            tabIndex={disabled ? -1 : 0}
            aria-label={ariaLabel}
            aria-orientation="vertical"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={pct}
            aria-valuetext={`${pct}% ${activeStatus.badge}`}
            aria-disabled={disabled}
            onKeyDown={handleKeyDown}
            animate={{ scale: dragging ? 1.04 : 1 }}
            transition={{ type: "spring", stiffness: 460, damping: 32 }}
            className={`pointer-events-auto flex h-8 min-w-[104px] cursor-ns-resize items-center justify-center gap-2 rounded-full border px-3.5 transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
              dragging
                ? "cursor-grabbing border-foreground bg-foreground text-background shadow-[0_8px_22px_rgba(0,0,0,0.22)]"
                : "border-border bg-card/95 text-foreground shadow-[0_4px_14px_rgba(0,0,0,0.12)] hover:border-foreground/40 hover:bg-card"
            }`}
          >
            <GripHorizontal className="size-3.5 shrink-0" aria-hidden="true" />
            <span className="font-mono text-[11px] font-medium tabular-nums">{pct}%</span>
          </motion.div>
        </motion.div>

        {/* Embedded status card transitioning between daylight & darkroom focus */}
        <div className="pointer-events-none absolute inset-x-2.5 bottom-2.5 z-20">
          <div
            className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 backdrop-blur-md transition-colors duration-300 ${
              isDarkroom
                ? "border-border bg-foreground/92 text-background"
                : "border-border/80 bg-card/90 text-foreground"
            }`}
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <span
                className={`flex size-7 shrink-0 items-center justify-center rounded-lg border transition-colors duration-300 ${
                  isDarkroom
                    ? "border-background/20 bg-background/12 text-background"
                    : "border-border bg-muted/70 text-foreground"
                }`}
              >
                {isDarkroom ? (
                  <Moon className="size-3.5" aria-hidden="true" />
                ) : (
                  <Sun className="size-3.5" aria-hidden="true" />
                )}
              </span>
              <div className="min-w-0">
                <p className="truncate text-[12px] font-semibold leading-tight">{activeStatus.title}</p>
                <p
                  className={`truncate text-[11px] leading-tight transition-colors duration-300 ${
                    isDarkroom ? "text-background/70" : "text-muted-foreground"
                  }`}
                >
                  {activeStatus.subtitle}
                </p>
              </div>
            </div>
            <span
              className={`shrink-0 rounded-md border px-2 py-0.5 font-mono text-[10px] font-medium tracking-wider uppercase tabular-nums transition-colors duration-300 ${
                isDarkroom
                  ? "border-background/25 bg-background/12 text-background"
                  : "border-border bg-muted/60 text-muted-foreground"
              }`}
            >
              {activeStatus.badge}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default OpticalShadeToggle;
