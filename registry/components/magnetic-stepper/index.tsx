"use client";

import * as React from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type AnimationPlaybackControls,
} from "motion/react";
import { Minus, Plus } from "lucide-react";

export interface MagneticStepperProps {
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Step increment when holding Shift (supports coarse e.g. step*10 or fine e.g. 0.1) */
  shiftStep?: number;
  /** Optional fine step increment when holding Alt / Option */
  fineStep?: number;
  /** Unit suffix displayed next to the readout (e.g. "px", "ms", "K") */
  unit?: string;
  /** Fixed decimal places; auto-inferred from step when omitted */
  precision?: number;
  /** Horizontal drag pixels per single step increment */
  sensitivity?: number;
  label?: string;
  disabled?: boolean;
  className?: string;
}

const TICK_SPACING = 8;
const TICKS_PER_MAJOR = 5;
const RULER_PERIOD = TICK_SPACING * TICKS_PER_MAJOR;
const RULER_INDICES = Array.from({ length: 45 }, (_, i) => i - 22);

const SPRING_SNAP = { type: "spring" as const, stiffness: 450, damping: 32 };
const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

function countDecimals(n: number): number {
  if (!Number.isFinite(n)) return 0;
  const str = n.toString().toLowerCase();
  if (str.includes("e-")) {
    const [, exp] = str.split("e-");
    return Number(exp) || 0;
  }
  const dot = str.indexOf(".");
  return dot === -1 ? 0 : str.length - dot - 1;
}

function clampAndRound(val: number, min: number, max: number, precision: number): number {
  const clamped = Math.min(max, Math.max(min, val));
  const factor = Math.pow(10, precision);
  return Math.round(clamped * factor) / factor;
}

function rubberBand(overshootPx: number): number {
  if (overshootPx === 0) return 0;
  const sign = overshootPx > 0 ? 1 : -1;
  return sign * Math.min(18, Math.log1p(Math.abs(overshootPx) / 14) * 9.5);
}

interface RollingDigitsProps {
  text: string;
  direction: 1 | -1;
  reduced: boolean;
  fast: boolean;
}

function RollingDigits({ text, direction, reduced, fast }: RollingDigitsProps) {
  const chars = React.useMemo(() => Array.from(text), [text]);
  const duration = fast ? 0.09 : 0.17;

  return (
    <span className="inline-flex items-baseline font-mono text-[20px] font-medium leading-none tracking-[-0.02em] tabular-nums text-foreground">
      {chars.map((char, index) => {
        const slotKey = `slot-${chars.length - 1 - index}`;
        const isDigit = char >= "0" && char <= "9";

        if (!isDigit || reduced) {
          return (
            <span key={slotKey} className="inline-block">
              {char}
            </span>
          );
        }

        return (
          <span
            key={slotKey}
            className="relative inline-flex h-[1.15em] w-[0.62em] items-center justify-center overflow-hidden"
          >
            <AnimatePresence mode="popLayout" initial={false} custom={direction}>
              <motion.span
                key={`${slotKey}-${char}`}
                custom={direction}
                initial={{ y: direction * 11, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: direction * -11, opacity: 0 }}
                transition={{ duration, ease: EASE_OUT }}
                className="inline-block"
              >
                {char}
              </motion.span>
            </AnimatePresence>
          </span>
        );
      })}
    </span>
  );
}

export function MagneticStepper({
  value: controlledValue,
  defaultValue = 24,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  shiftStep,
  fineStep,
  unit,
  precision,
  sensitivity = 12,
  label = "Numeric stepper",
  disabled = false,
  className = "",
}: MagneticStepperProps) {
  const reduced = Boolean(useReducedMotion());

  const safeStep = step > 0 ? step : 1;
  const effectiveShiftStep = shiftStep && shiftStep > 0 ? shiftStep : safeStep * 10;
  const effectiveFineStep = fineStep && fineStep > 0 ? fineStep : undefined;

  const effectivePrecision = React.useMemo(() => {
    if (precision !== undefined) return Math.max(0, Math.min(6, precision));
    return Math.max(
      countDecimals(safeStep),
      countDecimals(effectiveShiftStep),
      effectiveFineStep ? countDecimals(effectiveFineStep) : 0
    );
  }, [precision, safeStep, effectiveShiftStep, effectiveFineStep]);

  const [uncontrolled, setUncontrolled] = React.useState(() =>
    clampAndRound(defaultValue, min, max, effectivePrecision)
  );
  const isControlled = controlledValue !== undefined;
  const current = clampAndRound(
    isControlled ? controlledValue : uncontrolled,
    min,
    max,
    effectivePrecision
  );

  const [isScrubbing, setIsScrubbing] = React.useState(false);
  const [boundEdge, setBoundEdge] = React.useState<"min" | "max" | null>(null);
  const directionRef = React.useRef<1 | -1>(1);
  const prevValueRef = React.useRef(current);

  if (current !== prevValueRef.current) {
    directionRef.current = current > prevValueRef.current ? 1 : -1;
    prevValueRef.current = current;
  }

  // Ruler & elastic rubber-band MotionValues (zero React re-renders during drag)
  const rulerSteps = useMotionValue(current / safeStep);
  const rubberX = useMotionValue(0);
  const rulerAnimRef = React.useRef<AnimationPlaybackControls | null>(null);
  const rubberAnimRef = React.useRef<AnimationPlaybackControls | null>(null);

  const rulerTrackX = useTransform([rulerSteps, rubberX], ([steps, rub]) => {
    const rawPx = -(steps as number) * TICK_SPACING;
    const wrapped = ((rawPx % RULER_PERIOD) + RULER_PERIOD) % RULER_PERIOD;
    return wrapped - RULER_PERIOD / 2 + (rub as number);
  });

  const readoutX = useTransform(rubberX, (r) => r * 0.45);

  const scrubbingRef = React.useRef(false);
  const startClientXRef = React.useRef(0);
  const startValueRef = React.useRef(current);
  const repeatTimeoutRef = React.useRef<number>(0);
  const repeatIntervalRef = React.useRef<number>(0);

  const commitValue = React.useCallback(
    (nextRaw: number) => {
      const next = clampAndRound(nextRaw, min, max, effectivePrecision);
      if (next === current) return false;
      if (!isControlled) {
        setUncontrolled(next);
      }
      onValueChange?.(next);
      return true;
    },
    [current, effectivePrecision, isControlled, max, min, onValueChange]
  );

  // Keep ruler synced smoothly when changed externally or via clicks/keys
  React.useEffect(() => {
    if (scrubbingRef.current) return;
    rulerAnimRef.current?.stop();
    const targetSteps = current / safeStep;
    if (reduced) {
      rulerSteps.set(targetSteps);
    } else {
      rulerAnimRef.current = animate(rulerSteps, targetSteps, SPRING_SNAP);
    }
  }, [current, reduced, rulerSteps, safeStep]);

  const stopRepeat = React.useCallback(() => {
    window.clearTimeout(repeatTimeoutRef.current);
    window.clearInterval(repeatIntervalRef.current);
  }, []);

  React.useEffect(() => {
    return () => {
      stopRepeat();
      rulerAnimRef.current?.stop();
      rubberAnimRef.current?.stop();
    };
  }, [stopRepeat]);

  const nudgeRubber = React.useCallback(
    (dir: -1 | 1) => {
      if (reduced) return;
      rubberAnimRef.current?.stop();
      rubberAnimRef.current = animate(rubberX, [0, dir * 5.5, 0], {
        duration: 0.24,
        ease: EASE_OUT,
      });
    },
    [reduced, rubberX]
  );

  const stepBy = React.useCallback(
    (deltaSign: -1 | 1, shiftKey: boolean, altKey: boolean) => {
      if (disabled) return;
      const inc = shiftKey
        ? effectiveShiftStep
        : altKey && effectiveFineStep
          ? effectiveFineStep
          : safeStep;
      const target = current + deltaSign * inc;
      const changed = commitValue(target);
      if (!changed) {
        nudgeRubber(deltaSign);
      }
    },
    [commitValue, current, disabled, effectiveFineStep, effectiveShiftStep, nudgeRubber, safeStep]
  );

  const startButtonHold = (
    deltaSign: -1 | 1,
    event: React.PointerEvent<HTMLButtonElement>
  ) => {
    if (disabled) return;
    if (event.button !== 0 && event.pointerType === "mouse") return;
    const shiftKey = event.shiftKey;
    const altKey = event.altKey;
    stepBy(deltaSign, shiftKey, altKey);
    stopRepeat();

    repeatTimeoutRef.current = window.setTimeout(() => {
      const inc = shiftKey
        ? effectiveShiftStep
        : altKey && effectiveFineStep
          ? effectiveFineStep
          : safeStep;
      let latest = clampAndRound(current + deltaSign * inc, min, max, effectivePrecision);
      repeatIntervalRef.current = window.setInterval(() => {
        const next = clampAndRound(latest + deltaSign * inc, min, max, effectivePrecision);
        if (next === latest) return;
        latest = next;
        if (!isControlled) setUncontrolled(latest);
        onValueChange?.(latest);
      }, 65);
    }, 360);
  };

  const handleWellPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    if (event.button !== 0 && event.pointerType === "mouse") return;

    event.currentTarget.focus();
    event.currentTarget.setPointerCapture?.(event.pointerId);
    rulerAnimRef.current?.stop();
    rubberAnimRef.current?.stop();

    scrubbingRef.current = true;
    setIsScrubbing(true);
    setBoundEdge(null);
    startClientXRef.current = event.clientX;
    startValueRef.current = current;
  };

  const handleWellPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!scrubbingRef.current) return;
    const dx = event.clientX - startClientXRef.current;

    const activeStep = event.shiftKey
      ? effectiveShiftStep
      : event.altKey && effectiveFineStep
        ? effectiveFineStep
        : safeStep;
    const safeSensitivity = Math.max(4, sensitivity);
    const rawDeltaSteps = dx / safeSensitivity;
    const rawTarget = startValueRef.current + rawDeltaSteps * activeStep;

    if (rawTarget < min) {
      commitValue(min);
      const overshootSteps = (rawTarget - min) / activeStep;
      const overshootPx = overshootSteps * safeSensitivity;
      rubberX.set(reduced ? 0 : rubberBand(overshootPx));
      rulerSteps.set(min / safeStep);
      if (boundEdge !== "min") setBoundEdge("min");
      return;
    }

    if (rawTarget > max) {
      commitValue(max);
      const overshootSteps = (rawTarget - max) / activeStep;
      const overshootPx = overshootSteps * safeSensitivity;
      rubberX.set(reduced ? 0 : rubberBand(overshootPx));
      rulerSteps.set(max / safeStep);
      if (boundEdge !== "max") setBoundEdge("max");
      return;
    }

    if (boundEdge !== null) setBoundEdge(null);
    rubberX.set(0);

    const snapped =
      Math.round((rawTarget - (Number.isFinite(min) ? min : 0)) / activeStep) * activeStep +
      (Number.isFinite(min) ? min : 0);
    commitValue(snapped);
    // Smooth sub-step visual travel on the ruler
    rulerSteps.set(rawTarget / safeStep);
  };

  const finishScrub = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!scrubbingRef.current) return;
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    scrubbingRef.current = false;
    setIsScrubbing(false);
    setBoundEdge(null);

    rubberAnimRef.current?.stop();
    rulerAnimRef.current?.stop();
    if (reduced) {
      rubberX.set(0);
      rulerSteps.set(current / safeStep);
    } else {
      rubberAnimRef.current = animate(rubberX, 0, SPRING_SNAP);
      rulerAnimRef.current = animate(rulerSteps, current / safeStep, SPRING_SNAP);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    if (event.key === "ArrowUp" || event.key === "ArrowRight") {
      event.preventDefault();
      stepBy(1, event.shiftKey, event.altKey);
    } else if (event.key === "ArrowDown" || event.key === "ArrowLeft") {
      event.preventDefault();
      stepBy(-1, event.shiftKey, event.altKey);
    } else if (event.key === "PageUp") {
      event.preventDefault();
      stepBy(1, true, false);
    } else if (event.key === "PageDown") {
      event.preventDefault();
      stepBy(-1, true, false);
    } else if (event.key === "Home" && Number.isFinite(min)) {
      event.preventDefault();
      commitValue(min);
    } else if (event.key === "End" && Number.isFinite(max)) {
      event.preventDefault();
      commitValue(max);
    }
  };

  const formatted = current.toFixed(effectivePrecision);
  const atMin = current <= min;
  const atMax = current >= max;

  return (
    <div
      className={[
        "inline-flex h-[56px] select-none items-center gap-1.5 rounded-2xl bg-muted/55 p-1.5 ring-1 ring-inset ring-foreground/[0.07] shadow-[inset_0_1px_2px_rgba(0,0,0,0.03)]",
        disabled ? "pointer-events-none opacity-45" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {/* Decrement detent button */}
      <button
        type="button"
        aria-label={`Decrease ${label}`}
        disabled={disabled || atMin}
        onPointerDown={(e) => startButtonHold(-1, e)}
        onPointerUp={stopRepeat}
        onPointerLeave={stopRepeat}
        onPointerCancel={stopRepeat}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            stepBy(-1, e.shiftKey, e.altKey);
          }
        }}
        className={[
          "flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-card text-foreground ring-1 ring-inset transition-all duration-150",
          "hover:bg-muted/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.95]",
          "disabled:cursor-not-allowed disabled:opacity-35",
          boundEdge === "min"
            ? "ring-amber-500/45 text-amber-600 dark:text-amber-400"
            : "ring-foreground/[0.07] shadow-[0_1px_2px_rgba(0,0,0,0.04)]",
        ].join(" ")}
      >
        <Minus className="size-4 stroke-[2.2]" />
      </button>

      {/* Central scrubbable value well + precision micro-tick ruler */}
      <div
        role="spinbutton"
        tabIndex={disabled ? -1 : 0}
        aria-label={label}
        aria-valuemin={Number.isFinite(min) ? min : undefined}
        aria-valuemax={Number.isFinite(max) ? max : undefined}
        aria-valuenow={current}
        aria-valuetext={unit ? `${formatted} ${unit}` : formatted}
        aria-disabled={disabled || undefined}
        onPointerDown={handleWellPointerDown}
        onPointerMove={handleWellPointerMove}
        onPointerUp={finishScrub}
        onPointerCancel={finishScrub}
        onLostPointerCapture={finishScrub}
        onKeyDown={handleKeyDown}
        className={[
          "relative flex h-11 min-w-[132px] touch-none flex-col items-center justify-between overflow-hidden rounded-xl bg-card px-4 pb-1 pt-1.5 ring-1 ring-inset transition-colors duration-150",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          isScrubbing
            ? "cursor-ew-resize ring-foreground/20"
            : "cursor-ew-resize ring-foreground/[0.07] hover:ring-foreground/15",
        ].join(" ")}
      >
        {/* Rolling numeric readout */}
        <motion.div
          style={reduced ? undefined : { x: readoutX }}
          className="relative z-10 flex items-baseline gap-1"
        >
          <RollingDigits
            text={formatted}
            direction={directionRef.current}
            reduced={reduced}
            fast={isScrubbing}
          />
          {unit && (
            <span className="font-mono text-[11.5px] font-medium tabular-nums text-muted-foreground">
              {unit}
            </span>
          )}
        </motion.div>

        {/* Precision micro-tick optical ruler */}
        <div
          aria-hidden="true"
          style={{
            maskImage:
              "linear-gradient(90deg, transparent 0%, black 20%, black 80%, transparent 100%)",
            WebkitMaskImage:
              "linear-gradient(90deg, transparent 0%, black 20%, black 80%, transparent 100%)",
          }}
          className="pointer-events-none relative h-[10px] w-full overflow-hidden"
        >
          {/* Fixed center vernier index pin */}
          <span className="absolute bottom-0 left-1/2 z-10 h-[8px] w-[1.5px] -translate-x-1/2 rounded-full bg-foreground/75" />

          {/* Moving tick scale */}
          <motion.div
            style={{ x: rulerTrackX }}
            className="absolute bottom-0 left-1/2 flex items-end"
          >
            {RULER_INDICES.map((idx) => {
              const isMajor = idx % TICKS_PER_MAJOR === 0;
              return (
                <span
                  key={idx}
                  style={{ left: `${idx * TICK_SPACING}px` }}
                  className={[
                    "absolute bottom-0 w-px -translate-x-1/2 rounded-full",
                    isMajor ? "h-[7px] bg-foreground/30" : "h-[4px] bg-foreground/15",
                  ].join(" ")}
                />
              );
            })}
          </motion.div>
        </div>
      </div>

      {/* Increment detent button */}
      <button
        type="button"
        aria-label={`Increase ${label}`}
        disabled={disabled || atMax}
        onPointerDown={(e) => startButtonHold(1, e)}
        onPointerUp={stopRepeat}
        onPointerLeave={stopRepeat}
        onPointerCancel={stopRepeat}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            stepBy(1, e.shiftKey, e.altKey);
          }
        }}
        className={[
          "flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-card text-foreground ring-1 ring-inset transition-all duration-150",
          "hover:bg-muted/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.95]",
          "disabled:cursor-not-allowed disabled:opacity-35",
          boundEdge === "max"
            ? "ring-amber-500/45 text-amber-600 dark:text-amber-400"
            : "ring-foreground/[0.07] shadow-[0_1px_2px_rgba(0,0,0,0.04)]",
        ].join(" ")}
      >
        <Plus className="size-4 stroke-[2.2]" />
      </button>
    </div>
  );
}

export default MagneticStepper;
