"use client";

import * as React from "react";
import {
  animate,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type AnimationPlaybackControls,
} from "motion/react";
import { Check, ShieldAlert } from "lucide-react";

export type HoldToConfirmVariant = "neutral" | "danger";

export interface HoldToConfirmProps {
  label?: string;
  holdingLabel?: string;
  confirmedLabel?: string;
  /** Required hold duration in milliseconds */
  durationMs?: number;
  variant?: HoldToConfirmVariant;
  /** Controlled confirmed state */
  confirmed?: boolean;
  /** Initial confirmed state when uncontrolled */
  defaultConfirmed?: boolean;
  onConfirmedChange?: (confirmed: boolean) => void;
  /** Fired once hold reaches 100% */
  onConfirm?: () => void;
  /** Fired if released early before reaching 100% */
  onCancel?: () => void;
  /** Optional auto-reset delay in ms after confirming */
  resetDelayMs?: number;
  disabled?: boolean;
  className?: string;
}

const ROLLBACK_SPRING = { type: "spring" as const, stiffness: 420, damping: 32 };

export function HoldToConfirm({
  label = "Hold to confirm",
  holdingLabel,
  confirmedLabel = "Confirmed",
  durationMs = 1200,
  variant = "neutral",
  confirmed: controlledConfirmed,
  defaultConfirmed = false,
  onConfirmedChange,
  onConfirm,
  onCancel,
  resetDelayMs,
  disabled = false,
  className = "",
}: HoldToConfirmProps) {
  const reduced = Boolean(useReducedMotion());

  const [uncontrolledConfirmed, setUncontrolledConfirmed] = React.useState(defaultConfirmed);
  const isControlled = controlledConfirmed !== undefined;
  const isConfirmed = isControlled ? controlledConfirmed : uncontrolledConfirmed;

  const [isHolding, setIsHolding] = React.useState(false);

  const progress = useMotionValue(isConfirmed ? 1 : 0);
  const tensionX = useMotionValue(0);
  const tensionY = useMotionValue(0);
  const pressScale = useMotionValue(1);

  const remainingPercent = useTransform(progress, (v) => (1 - Math.max(0, Math.min(1, v))) * 100);
  const sweepClip = useMotionTemplate`inset(0 ${remainingPercent}% 0 0)`;

  const holdingRef = React.useRef(false);
  const rafRef = React.useRef<number>(0);
  const rollbackRef = React.useRef<AnimationPlaybackControls | null>(null);
  const scaleAnimRef = React.useRef<AnimationPlaybackControls | null>(null);
  const resetTimerRef = React.useRef<number>(0);
  const confirmedRef = React.useRef(isConfirmed);
  confirmedRef.current = isConfirmed;

  const setConfirmedState = React.useCallback(
    (next: boolean) => {
      if (!isControlled) {
        setUncontrolledConfirmed(next);
      }
      onConfirmedChange?.(next);
    },
    [isControlled, onConfirmedChange]
  );

  const clearTimersAndMotion = React.useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    rollbackRef.current?.stop();
    scaleAnimRef.current?.stop();
    window.clearTimeout(resetTimerRef.current);
  }, []);

  // Sync controlled prop changes
  React.useEffect(() => {
    if (isConfirmed) {
      cancelAnimationFrame(rafRef.current);
      rollbackRef.current?.stop();
      holdingRef.current = false;
      setIsHolding(false);
      progress.set(1);
      tensionX.set(0);
      tensionY.set(0);
      pressScale.set(1);
    } else if (!holdingRef.current) {
      progress.set(0);
      tensionX.set(0);
      tensionY.set(0);
      pressScale.set(1);
    }
  }, [isConfirmed, pressScale, progress, tensionX, tensionY]);

  // Cleanup everything on unmount
  React.useEffect(() => {
    return () => {
      clearTimersAndMotion();
    };
  }, [clearTimersAndMotion]);

  const finishConfirm = React.useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    holdingRef.current = false;
    setIsHolding(false);
    progress.set(1);
    tensionX.set(0);
    tensionY.set(0);

    if (!reduced) {
      scaleAnimRef.current?.stop();
      scaleAnimRef.current = animate(pressScale, [0.972, 1.018, 1], {
        duration: 0.28,
        ease: [0.22, 1, 0.36, 1],
      });
    } else {
      pressScale.set(1);
    }

    setConfirmedState(true);
    onConfirm?.();

    if (resetDelayMs && resetDelayMs > 0) {
      window.clearTimeout(resetTimerRef.current);
      resetTimerRef.current = window.setTimeout(() => {
        setConfirmedState(false);
        rollbackRef.current?.stop();
        if (reduced) {
          progress.set(0);
        } else {
          rollbackRef.current = animate(progress, 0, ROLLBACK_SPRING);
        }
      }, resetDelayMs);
    }
  }, [onConfirm, pressScale, progress, reduced, resetDelayMs, setConfirmedState, tensionX, tensionY]);

  const startHold = React.useCallback(() => {
    if (disabled || confirmedRef.current || holdingRef.current) return;

    window.clearTimeout(resetTimerRef.current);
    rollbackRef.current?.stop();
    scaleAnimRef.current?.stop();
    cancelAnimationFrame(rafRef.current);

    holdingRef.current = true;
    setIsHolding(true);

    const safeDuration = Math.max(120, durationMs);
    const startProgress = Math.max(0, Math.min(0.99, progress.get()));
    const startTime = performance.now() - startProgress * safeDuration;

    const tick = (now: number) => {
      if (!holdingRef.current) return;
      const elapsed = now - startTime;
      const next = Math.min(1, elapsed / safeDuration);
      progress.set(next);

      if (!reduced) {
        // Subtle compression while holding + progressive micro-tension in final 15%
        if (next >= 0.85 && next < 1) {
          const intensity = (next - 0.85) / 0.15;
          const phase = now * 0.065;
          tensionX.set(Math.sin(phase) * 1.25 * intensity);
          tensionY.set(Math.cos(phase * 1.3) * 0.5 * intensity);
          pressScale.set(0.984 - 0.012 * intensity);
        } else {
          tensionX.set(0);
          tensionY.set(0);
          pressScale.set(0.986);
        }
      }

      if (next >= 1) {
        finishConfirm();
        return;
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [disabled, durationMs, finishConfirm, pressScale, progress, reduced, tensionX, tensionY]);

  const cancelHold = React.useCallback(() => {
    if (!holdingRef.current) return;
    holdingRef.current = false;
    setIsHolding(false);
    cancelAnimationFrame(rafRef.current);

    tensionX.set(0);
    tensionY.set(0);
    scaleAnimRef.current?.stop();
    if (reduced) {
      pressScale.set(1);
    } else {
      scaleAnimRef.current = animate(pressScale, 1, {
        duration: 0.16,
        ease: [0.22, 1, 0.36, 1],
      });
    }

    if (!confirmedRef.current) {
      rollbackRef.current?.stop();
      if (reduced) {
        progress.set(0);
      } else {
        rollbackRef.current = animate(progress, 0, ROLLBACK_SPRING);
      }
      onCancel?.();
    }
  }, [onCancel, pressScale, progress, reduced, tensionX, tensionY]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== " " && event.key !== "Enter") return;
    event.preventDefault();
    if (event.repeat) return;
    startHold();
  };

  const handleKeyUp = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== " " && event.key !== "Enter") return;
    event.preventDefault();
    cancelHold();
  };

  const activeText = isConfirmed
    ? confirmedLabel
    : isHolding && holdingLabel
      ? holdingLabel
      : label;

  const baseVariantClasses = isConfirmed
    ? variant === "danger"
      ? "border-rose-600 bg-rose-600 text-rose-50 dark:border-rose-500 dark:bg-rose-500"
      : "border-emerald-600 bg-emerald-600 text-emerald-50 dark:border-emerald-500 dark:bg-emerald-500"
    : variant === "danger"
      ? "border-rose-500/35 bg-card text-rose-600 hover:border-rose-500/55 dark:text-rose-400"
      : "border-border bg-card text-foreground hover:border-foreground/30";

  const sweepOverlayClasses =
    variant === "danger"
      ? "bg-rose-600 text-rose-50 dark:bg-rose-500"
      : "bg-foreground text-background";

  const renderContent = (inverted: boolean) => (
    <span className="inline-flex items-center justify-center gap-2.5">
      <span className="relative flex size-[18px] shrink-0 items-center justify-center">
        {isConfirmed ? (
          <motion.span
            initial={reduced ? false : { scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="inline-flex items-center justify-center"
          >
            <Check className="size-4 stroke-[2.4]" />
          </motion.span>
        ) : (
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            className="size-[18px] -rotate-90"
          >
            <circle
              cx="10"
              cy="10"
              r="7.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              className={inverted ? "opacity-25" : "opacity-20"}
            />
            <motion.circle
              cx="10"
              cy="10"
              r="7.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              style={{ pathLength: progress }}
            />
          </svg>
        )}
        {!isConfirmed && variant === "danger" && !isHolding && (
          <ShieldAlert className="pointer-events-none absolute size-2.5 opacity-80" />
        )}
      </span>
      <span className="whitespace-nowrap">{activeText}</span>
    </span>
  );

  return (
    <motion.button
      type="button"
      disabled={disabled}
      aria-pressed={isConfirmed}
      aria-busy={isHolding}
      style={reduced ? undefined : { x: tensionX, y: tensionY, scale: pressScale }}
      onPointerDown={(event) => {
        if (event.button !== 0 && event.pointerType === "mouse") return;
        event.currentTarget.setPointerCapture?.(event.pointerId);
        startHold();
      }}
      onPointerUp={(event) => {
        if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
          event.currentTarget.releasePointerCapture(event.pointerId);
        }
        cancelHold();
      }}
      onPointerCancel={cancelHold}
      onLostPointerCapture={cancelHold}
      onKeyDown={handleKeyDown}
      onKeyUp={handleKeyUp}
      onBlur={cancelHold}
      onContextMenu={(event) => event.preventDefault()}
      className={[
        "relative inline-flex h-11 min-w-[200px] touch-none select-none items-center justify-center overflow-hidden rounded-full border px-5 text-[14px] font-medium tracking-[-0.01em] shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-colors",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        "disabled:pointer-events-none disabled:opacity-45",
        disabled ? "cursor-not-allowed" : isConfirmed ? "cursor-default" : "cursor-pointer",
        baseVariantClasses,
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {/* Resting base layer */}
      <span className="relative z-10 inline-flex items-center justify-center">
        {renderContent(false)}
      </span>

      {/* Inverted fill sweep overlay clipped precisely to 60fps progress */}
      {!isConfirmed && (
        <motion.span
          aria-hidden="true"
          style={{ clipPath: sweepClip }}
          className={[
            "pointer-events-none absolute inset-0 z-20 inline-flex items-center justify-center px-5",
            sweepOverlayClasses,
          ].join(" ")}
        >
          {renderContent(true)}
        </motion.span>
      )}

      <span className="sr-only" aria-live="polite">
        {isConfirmed ? confirmedLabel : isHolding ? holdingLabel ?? label : ""}
      </span>
    </motion.button>
  );
}
