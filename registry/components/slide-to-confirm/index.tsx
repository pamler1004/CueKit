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
import { ArrowRight, Check, RotateCcw, ShieldAlert } from "lucide-react";

export type SlideToConfirmVariant = "neutral" | "danger";

export interface SlideToConfirmProps {
  label?: string;
  confirmedLabel?: string;
  variant?: SlideToConfirmVariant;
  /** Progress ratio [0.75..0.99] required to lock and confirm */
  threshold?: number;
  /** Controlled confirmed state */
  confirmed?: boolean;
  /** Initial confirmed state when uncontrolled */
  defaultConfirmed?: boolean;
  onConfirmedChange?: (confirmed: boolean) => void;
  /** Fired when slide crosses threshold and confirms */
  onConfirm?: () => void;
  /** Optional reset callback; when provided, shows an inline reset trigger in confirmed state */
  onReset?: () => void;
  resetLabel?: string;
  disabled?: boolean;
  ariaLabel?: string;
  className?: string;
}

const TRACK_PADDING = 4;
const THUMB_SIZE = 44;
const SNAP_BACK_SPRING = { type: "spring" as const, stiffness: 440, damping: 33 };
const LOCK_SPRING = { type: "spring" as const, stiffness: 460, damping: 32 };
const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];
const EASE_IN: [number, number, number, number] = [0.4, 0, 1, 1];

function applyLockResistance(rawProgress: number): number {
  const clamped = Math.max(0, Math.min(1, rawProgress));
  if (clamped <= 0.75) return clamped;
  // Subtle progressive mechanical weight approaching the lock threshold
  const t = (clamped - 0.75) / 0.25;
  return 0.75 + 0.25 * Math.pow(t, 1.22);
}

export function SlideToConfirm({
  label = "Slide to confirm",
  confirmedLabel = "Confirmed",
  variant = "neutral",
  threshold = 0.92,
  confirmed: controlledConfirmed,
  defaultConfirmed = false,
  onConfirmedChange,
  onConfirm,
  onReset,
  resetLabel = "Reset",
  disabled = false,
  ariaLabel,
  className = "",
}: SlideToConfirmProps) {
  const reduced = Boolean(useReducedMotion());
  const safeThreshold = Math.max(0.75, Math.min(0.99, threshold));

  const [uncontrolledConfirmed, setUncontrolledConfirmed] = React.useState(defaultConfirmed);
  const isControlled = controlledConfirmed !== undefined;
  const isConfirmed = isControlled ? controlledConfirmed : uncontrolledConfirmed;

  const [isDragging, setIsDragging] = React.useState(false);
  const [isNearLock, setIsNearLock] = React.useState(false);
  const [ariaPercent, setAriaPercent] = React.useState(isConfirmed ? 100 : 0);

  const trackRef = React.useRef<HTMLDivElement | null>(null);
  const maxTravelRef = React.useRef(0);
  const maxTravelMV = useMotionValue(0);
  const progress = useMotionValue(isConfirmed ? 1 : 0);
  const thumbScale = useMotionValue(1);

  const progressAnimRef = React.useRef<AnimationPlaybackControls | null>(null);
  const scaleAnimRef = React.useRef<AnimationPlaybackControls | null>(null);
  const draggingRef = React.useRef(false);
  const dragStartClientXRef = React.useRef(0);
  const dragStartProgressRef = React.useRef(0);
  const confirmedRef = React.useRef(isConfirmed);
  confirmedRef.current = isConfirmed;

  const thumbX = useTransform(
    [progress, maxTravelMV],
    ([p, max]) => (p as number) * (max as number)
  );
  const fillClip = useTransform([progress, maxTravelMV], ([p, max]) => {
    const travel = max as number;
    if (travel <= 0) return "inset(0 100% 0 0 round 9999px)";
    const rightPx = Math.max(0, travel * (1 - (p as number)));
    return `inset(0 ${rightPx.toFixed(2)}px 0 0 round 9999px)`;
  });
  const promptOpacity = useTransform(progress, [0, 0.55], [1, 0]);
  const promptX = useTransform(progress, [0, 0.55], [0, 12]);
  const arrowNudge = useTransform(progress, [0, 1], [0, 2]);

  const setConfirmedState = React.useCallback(
    (next: boolean) => {
      if (!isControlled) {
        setUncontrolledConfirmed(next);
      }
      onConfirmedChange?.(next);
    },
    [isControlled, onConfirmedChange]
  );

  // Keep track travel width measured via ResizeObserver
  React.useLayoutEffect(() => {
    const node = trackRef.current;
    if (!node) return;

    const updateBounds = () => {
      const width = node.getBoundingClientRect().width;
      const travel = Math.max(0, width - TRACK_PADDING * 2 - THUMB_SIZE);
      maxTravelRef.current = travel;
      maxTravelMV.set(travel);
    };

    updateBounds();

    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(updateBounds);
    observer.observe(node);
    return () => observer.disconnect();
  }, [maxTravelMV]);

  // Sync controlled/uncontrolled confirmed prop changes
  React.useEffect(() => {
    progressAnimRef.current?.stop();
    scaleAnimRef.current?.stop();
    if (isConfirmed) {
      draggingRef.current = false;
      setIsDragging(false);
      setIsNearLock(false);
      progress.set(1);
      thumbScale.set(1);
      setAriaPercent(100);
    } else if (!draggingRef.current) {
      setIsNearLock(false);
      if (reduced) {
        progress.set(0);
      } else {
        progressAnimRef.current = animate(progress, 0, SNAP_BACK_SPRING);
      }
      thumbScale.set(1);
      setAriaPercent(0);
    }
  }, [isConfirmed, progress, reduced, thumbScale]);

  // Cleanup animations on unmount
  React.useEffect(() => {
    return () => {
      progressAnimRef.current?.stop();
      scaleAnimRef.current?.stop();
    };
  }, []);

  const snapBack = React.useCallback(() => {
    setIsNearLock(false);
    setAriaPercent(0);
    trackRef.current?.setAttribute("aria-valuenow", "0");
    progressAnimRef.current?.stop();
    scaleAnimRef.current?.stop();
    if (reduced) {
      progress.set(0);
      thumbScale.set(1);
    } else {
      progressAnimRef.current = animate(progress, 0, SNAP_BACK_SPRING);
      scaleAnimRef.current = animate(thumbScale, 1, { duration: 0.14, ease: EASE_OUT });
    }
  }, [progress, reduced, thumbScale]);

  const lockConfirm = React.useCallback(() => {
    if (confirmedRef.current) return;
    draggingRef.current = false;
    setIsDragging(false);
    setIsNearLock(false);
    setAriaPercent(100);

    progressAnimRef.current?.stop();
    scaleAnimRef.current?.stop();
    if (reduced) {
      progress.set(1);
      thumbScale.set(1);
    } else {
      progressAnimRef.current = animate(progress, 1, LOCK_SPRING);
      scaleAnimRef.current = animate(thumbScale, [0.95, 1.04, 1], {
        duration: 0.24,
        ease: EASE_OUT,
      });
    }

    setConfirmedState(true);
    onConfirm?.();
  }, [onConfirm, progress, reduced, setConfirmedState, thumbScale]);

  const handleReset = React.useCallback(() => {
    if (disabled) return;
    setConfirmedState(false);
    onReset?.();
  }, [disabled, onReset, setConfirmedState]);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (disabled || isConfirmed) return;
    if (event.button !== 0 && event.pointerType === "mouse") return;

    event.currentTarget.setPointerCapture?.(event.pointerId);
    progressAnimRef.current?.stop();
    scaleAnimRef.current?.stop();

    draggingRef.current = true;
    setIsDragging(true);
    dragStartClientXRef.current = event.clientX;
    dragStartProgressRef.current = progress.get();

    if (!reduced) {
      scaleAnimRef.current = animate(thumbScale, 0.96, { duration: 0.12, ease: EASE_OUT });
    }
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current || confirmedRef.current) return;
    const maxTravel = maxTravelRef.current;
    if (maxTravel <= 0) return;

    const deltaX = event.clientX - dragStartClientXRef.current;
    const rawProgress = dragStartProgressRef.current + deltaX / maxTravel;
    const resisted = applyLockResistance(rawProgress);

    progress.set(resisted);
    trackRef.current?.setAttribute("aria-valuenow", String(Math.round(resisted * 100)));

    const near = resisted >= safeThreshold;
    if (near !== isNearLock) {
      setIsNearLock(near);
    }

    if (resisted >= 0.992) {
      if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
      lockConfirm();
    }
  };

  const finishDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    draggingRef.current = false;
    setIsDragging(false);

    if (confirmedRef.current) return;
    if (progress.get() >= safeThreshold) {
      lockConfirm();
    } else {
      snapBack();
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled || isConfirmed) return;

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      progressAnimRef.current?.stop();
      if (reduced) {
        lockConfirm();
      } else {
        progressAnimRef.current = animate(progress, 1, {
          duration: 0.3,
          ease: EASE_OUT,
          onComplete: () => {
            lockConfirm();
          },
        });
      }
      return;
    }

    if (event.key === "ArrowRight") {
      event.preventDefault();
      const next = Math.min(1, progress.get() + 0.25);
      if (next >= safeThreshold) {
        lockConfirm();
      } else {
        progressAnimRef.current?.stop();
        if (reduced) {
          progress.set(next);
        } else {
          progressAnimRef.current = animate(progress, next, SNAP_BACK_SPRING);
        }
        setAriaPercent(Math.round(next * 100));
      }
      return;
    }

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      const next = Math.max(0, progress.get() - 0.25);
      progressAnimRef.current?.stop();
      if (reduced) {
        progress.set(next);
      } else {
        progressAnimRef.current = animate(progress, next, SNAP_BACK_SPRING);
      }
      setAriaPercent(Math.round(next * 100));
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      snapBack();
    }
  };

  const isDanger = variant === "danger";

  const trackSurfaceClass = isConfirmed
    ? isDanger
      ? "bg-card ring-1 ring-inset ring-rose-500/30"
      : "bg-card ring-1 ring-inset ring-emerald-500/30"
    : isDanger
      ? "bg-muted/70 ring-1 ring-inset ring-rose-500/20 shadow-[inset_0_1px_2px_rgba(0,0,0,0.04)]"
      : "bg-muted/70 ring-1 ring-inset ring-foreground/[0.07] shadow-[inset_0_1px_2px_rgba(0,0,0,0.04)]";

  const fillClass = isDanger
    ? "bg-rose-500/[0.12] dark:bg-rose-500/[0.16]"
    : "bg-foreground/[0.08] dark:bg-foreground/[0.11]";

  const shimmerStyle: React.CSSProperties | undefined =
    reduced || isDragging
      ? undefined
      : {
          backgroundImage: isDanger
            ? "linear-gradient(108deg, color-mix(in oklch, currentColor 46%, transparent) 30%, currentColor 50%, color-mix(in oklch, currentColor 46%, transparent) 70%)"
            : "linear-gradient(108deg, color-mix(in oklch, var(--foreground) 44%, transparent) 30%, var(--foreground) 50%, color-mix(in oklch, var(--foreground) 44%, transparent) 70%)",
          backgroundSize: "240% 100%",
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
          WebkitTextFillColor: "transparent",
        };

  return (
    <div
      ref={trackRef}
      role={isConfirmed ? "status" : "slider"}
      aria-roledescription={isConfirmed ? undefined : "slide to confirm"}
      aria-label={ariaLabel ?? label}
      aria-valuemin={isConfirmed ? undefined : 0}
      aria-valuemax={isConfirmed ? undefined : 100}
      aria-valuenow={isConfirmed ? undefined : ariaPercent}
      aria-disabled={disabled || undefined}
      tabIndex={disabled || isConfirmed ? -1 : 0}
      onKeyDown={handleKeyDown}
      className={[
        "relative flex h-[52px] w-full min-w-[240px] max-w-[340px] select-none items-center overflow-hidden rounded-full p-1 transition-colors duration-200",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        disabled ? "pointer-events-none opacity-45" : "",
        trackSurfaceClass,
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <AnimatePresence mode="wait" initial={false}>
        {isConfirmed ? (
          <motion.div
            key="confirmed"
            initial={reduced ? false : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduced ? undefined : { opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.22, ease: EASE_OUT }}
            className="flex w-full items-center justify-between gap-2 pl-1.5 pr-1.5"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <motion.span
                initial={reduced ? false : { scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 460, damping: 30 }}
                className={[
                  "flex size-9 shrink-0 items-center justify-center rounded-full",
                  isDanger
                    ? "bg-rose-500/12 text-rose-600 dark:text-rose-400"
                    : "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400",
                ].join(" ")}
              >
                <Check className="size-4 stroke-[2.4]" />
              </motion.span>
              <span className="truncate text-[13.5px] font-medium tracking-[-0.01em] text-foreground">
                {confirmedLabel}
              </span>
            </div>

            {onReset && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-full bg-muted/80 px-3 text-[12px] font-medium text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96]"
              >
                <RotateCcw className="size-3" />
                <span>{resetLabel}</span>
              </button>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="track"
            initial={reduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduced ? undefined : { opacity: 0, transition: { duration: 0.14, ease: EASE_IN } }}
            transition={{ duration: 0.2, ease: EASE_OUT }}
            className="relative flex h-full w-full items-center"
          >
            {/* Progress fill smoothly clipped to circular thumb leading edge */}
            <motion.div
              aria-hidden="true"
              style={{ clipPath: fillClip }}
              className={["pointer-events-none absolute inset-0 rounded-full", fillClass].join(" ")}
            />

            {/* Centered shimmer prompt that fades smoothly as thumb advances */}
            <motion.div
              aria-hidden="true"
              style={{ opacity: promptOpacity, x: promptX }}
              className="pointer-events-none flex w-full items-center justify-center pl-11 pr-4"
            >
              <motion.span
                style={shimmerStyle}
                animate={
                  reduced || isDragging
                    ? undefined
                    : { backgroundPosition: ["120% 0%", "-120% 0%"] }
                }
                transition={
                  reduced || isDragging
                    ? undefined
                    : { duration: 2.8, repeat: Infinity, ease: "linear" }
                }
                className={[
                  "truncate text-[13.5px] font-medium tracking-[-0.01em]",
                  isDanger
                    ? "text-rose-600/85 dark:text-rose-400/85"
                    : "text-foreground/80",
                ].join(" ")}
              >
                {label}
              </motion.span>
            </motion.div>

            {/* Circular high-contrast draggable thumb */}
            <motion.div
              style={{ x: thumbX, scale: thumbScale }}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={finishDrag}
              onPointerCancel={finishDrag}
              onLostPointerCapture={finishDrag}
              className={[
                "absolute left-0 top-0 z-10 flex size-11 touch-none items-center justify-center rounded-full bg-foreground text-background shadow-[0_1px_3px_rgba(0,0,0,0.16),0_1px_1px_rgba(0,0,0,0.08)] transition-shadow duration-150",
                isDragging ? "cursor-grabbing" : "cursor-grab",
                isNearLock
                  ? isDanger
                    ? "ring-2 ring-rose-500/55"
                    : "ring-2 ring-emerald-500/45"
                  : isDanger
                    ? "ring-1 ring-rose-500/30"
                    : "ring-1 ring-foreground/10",
              ].join(" ")}
            >
              <motion.span
                style={reduced ? undefined : { x: arrowNudge }}
                className={[
                  "inline-flex items-center justify-center",
                  isNearLock
                    ? isDanger
                      ? "text-rose-400 dark:text-rose-600"
                      : "text-emerald-400 dark:text-emerald-600"
                    : isDanger
                      ? "text-rose-400 dark:text-rose-600"
                      : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                {isNearLock ? (
                  <Check className="size-4 stroke-[2.5]" />
                ) : isDanger ? (
                  <ShieldAlert className="size-4 stroke-[2.1]" />
                ) : (
                  <ArrowRight className="size-4 stroke-[2.2]" />
                )}
              </motion.span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <span className="sr-only" aria-live="polite">
        {isConfirmed ? confirmedLabel : ""}
      </span>
    </div>
  );
}

export default SlideToConfirm;
