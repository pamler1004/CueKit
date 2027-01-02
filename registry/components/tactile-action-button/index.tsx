"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { AlertCircle, ArrowRight, Loader2 } from "lucide-react";

export type TactileActionStatus = "idle" | "loading" | "success" | "error";
export type TactileActionVariant = "primary" | "secondary" | "destructive";
export type TactileActionSize = "sm" | "md" | "lg";

export interface TactileActionButtonProps {
  /** Controlled status; omit to let onAction drive status automatically */
  status?: TactileActionStatus;
  /** Initial status when uncontrolled */
  defaultStatus?: TactileActionStatus;
  /** Callback invoked when status transitions */
  onStatusChange?: (status: TactileActionStatus) => void;
  /** Click handler; returning a Promise automatically drives loading -> success / error */
  onAction?: () => void | Promise<void>;
  /** Visual variant */
  variant?: TactileActionVariant;
  /** Button size preset */
  size?: TactileActionSize;
  /** Label displayed in idle state */
  idleLabel?: string;
  /** Label displayed in loading state */
  loadingLabel?: string;
  /** Label displayed in success state */
  successLabel?: string;
  /** Label displayed in error state */
  errorLabel?: string;
  /** Optional leading icon rendered in idle state */
  icon?: React.ReactNode;
  /** Show subtle animated trailing arrow in idle state */
  showTrailingArrow?: boolean;
  /** Auto-reset delay in ms after uncontrolled success/error (0 disables auto-reset) */
  resetDelay?: number;
  /** Native button type */
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  className?: string;
}

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];
const SPRING_WIDTH = { type: "spring" as const, stiffness: 440, damping: 34 };

const SIZE_CLASSES: Record<TactileActionSize, string> = {
  sm: "h-8 px-3.5 text-[13px] rounded-lg",
  md: "h-10 px-4 text-[13.5px] rounded-xl",
  lg: "h-11 px-5 text-[14px] rounded-xl",
};

function CheckDrawIcon({ reduced }: { reduced: boolean }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className="size-4 shrink-0"
    >
      <motion.path
        d="M3.2 8.4L6.4 11.6L12.8 4.8"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={reduced ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0.4 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={reduced ? { duration: 0 } : { duration: 0.24, ease: EASE_OUT }}
      />
    </svg>
  );
}

export function TactileActionButton({
  status: controlledStatus,
  defaultStatus = "idle",
  onStatusChange,
  onAction,
  variant = "primary",
  size = "md",
  idleLabel = "Deploy changes",
  loadingLabel = "Deploying",
  successLabel = "Deployed",
  errorLabel = "Action failed",
  icon,
  showTrailingArrow = true,
  resetDelay = 2000,
  type = "button",
  disabled = false,
  className = "",
}: TactileActionButtonProps) {
  const reduced = Boolean(useReducedMotion());
  const isControlled = controlledStatus !== undefined;
  const [uncontrolledStatus, setUncontrolledStatus] =
    React.useState<TactileActionStatus>(defaultStatus);
  const status = isControlled ? controlledStatus : uncontrolledStatus;

  const [isPressed, setIsPressed] = React.useState(false);
  const [shakeTick, setShakeTick] = React.useState(0);
  const [measuredWidth, setMeasuredWidth] = React.useState<number | null>(null);

  const measureRef = React.useRef<HTMLSpanElement | null>(null);
  const resetTimerRef = React.useRef<number | null>(null);
  const mountedRef = React.useRef(true);
  const prevStatusRef = React.useRef<TactileActionStatus>(status);

  React.useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  React.useEffect(() => {
    if (status === "error" && prevStatusRef.current !== "error") {
      setShakeTick((n) => n + 1);
    }
    prevStatusRef.current = status;
  }, [status]);

  // Measure natural content width so width morphs smoothly without stretching glyphs
  React.useLayoutEffect(() => {
    const el = measureRef.current;
    if (!el) return;

    const update = () => {
      const nextWidth = Math.ceil(el.getBoundingClientRect().width);
      if (nextWidth > 0) {
        setMeasuredWidth(nextWidth);
      }
    };
    update();

    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [status, idleLabel, loadingLabel, successLabel, errorLabel, size, showTrailingArrow]);

  const setStatus = React.useCallback(
    (next: TactileActionStatus) => {
      if (!isControlled) {
        setUncontrolledStatus(next);
      }
      onStatusChange?.(next);
    },
    [isControlled, onStatusChange]
  );

  const scheduleReset = React.useCallback(() => {
    if (isControlled || resetDelay <= 0) return;
    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current);
    }
    resetTimerRef.current = window.setTimeout(() => {
      if (!mountedRef.current) return;
      setStatus("idle");
    }, resetDelay);
  }, [isControlled, resetDelay, setStatus]);

  const handleClick = async () => {
    if (disabled || status === "loading") return;
    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current);
      resetTimerRef.current = null;
    }

    if (!onAction) {
      return;
    }

    if (isControlled) {
      await onAction();
      return;
    }

    try {
      const maybePromise = onAction();
      if (maybePromise && typeof (maybePromise as Promise<void>).then === "function") {
        setStatus("loading");
        await maybePromise;
        if (!mountedRef.current) return;
        setStatus("success");
        scheduleReset();
      } else {
        setStatus("success");
        scheduleReset();
      }
    } catch {
      if (!mountedRef.current) return;
      setStatus("error");
      scheduleReset();
    }
  };

  const isBusy = status === "loading";
  const isDisabled = disabled || isBusy;

  const variantClasses = React.useMemo(() => {
    if (status === "success") {
      if (variant === "primary") {
        return "bg-foreground text-background ring-1 ring-inset ring-foreground/20";
      }
      return "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 ring-1 ring-inset ring-emerald-500/30";
    }
    if (status === "error") {
      return "bg-rose-500/12 text-rose-600 dark:text-rose-400 ring-1 ring-inset ring-rose-500/35";
    }
    if (variant === "primary") {
      return "bg-foreground text-background ring-1 ring-inset ring-background/12 hover:opacity-95";
    }
    if (variant === "destructive") {
      return "bg-rose-500/12 text-rose-600 dark:text-rose-400 ring-1 ring-inset ring-rose-500/30 hover:bg-rose-500/18";
    }
    return "bg-card text-foreground ring-1 ring-inset ring-border hover:bg-muted/75";
  }, [status, variant]);

  // Tactile keycap depth & machined catchlight via CSS variables (zero hardcoded hex)
  const tactileShadowStyle = React.useMemo<React.CSSProperties>(() => {
    const depressed = isPressed && !isDisabled;
    if (variant === "primary" && status !== "error") {
      return {
        boxShadow: depressed
          ? "inset 0 1px 1px color-mix(in oklch, var(--background) 10%, transparent), 0 0 0 0 transparent"
          : "inset 0 1px 0 color-mix(in oklch, var(--background) 20%, transparent), 0 2.5px 0 0 color-mix(in oklch, var(--foreground) 58%, var(--background)), 0 6px 14px -6px color-mix(in oklch, var(--foreground) 28%, transparent)",
      };
    }
    return {
      boxShadow: depressed
        ? "inset 0 1px 2px color-mix(in oklch, var(--foreground) 8%, transparent), 0 0 0 0 transparent"
        : "inset 0 1px 0 color-mix(in oklch, var(--background) 65%, transparent), 0 2px 0 0 color-mix(in oklch, var(--foreground) 14%, var(--border)), 0 4px 10px -6px color-mix(in oklch, var(--foreground) 14%, transparent)",
    };
  }, [isDisabled, isPressed, status, variant]);

  const currentLabel =
    status === "loading"
      ? loadingLabel
      : status === "success"
        ? successLabel
        : status === "error"
          ? errorLabel
          : idleLabel;

  const renderInnerContent = (forMeasure: boolean) => (
    <span className="inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium tracking-[-0.01em]">
      {status === "idle" && icon && (
        <span className="inline-flex shrink-0 items-center">{icon}</span>
      )}
      {status === "loading" && (
        <Loader2
          aria-hidden="true"
          className={[
            "size-4 shrink-0",
            reduced ? "" : "animate-spin",
          ].join(" ")}
        />
      )}
      {status === "success" && (
        <span
          className={
            variant === "primary"
              ? "inline-flex shrink-0 text-emerald-400 dark:text-emerald-600"
              : "inline-flex shrink-0 text-emerald-600 dark:text-emerald-400"
          }
        >
          <CheckDrawIcon reduced={reduced || forMeasure} />
        </span>
      )}
      {status === "error" && (
        <AlertCircle aria-hidden="true" className="size-4 shrink-0" />
      )}
      <span>{currentLabel}</span>
      {status === "idle" && showTrailingArrow && (
        <ArrowRight
          aria-hidden="true"
          className="size-3.5 shrink-0 opacity-70 transition-transform duration-150 group-hover/tactile:translate-x-0.5"
        />
      )}
    </span>
  );

  return (
    <div className="relative inline-flex max-w-full min-w-0 items-center justify-center">
      {/* Off-flow width measurer using exact same padding & typography */}
      <span
        ref={measureRef}
        aria-hidden="true"
        className={[
          "pointer-events-none invisible absolute left-0 top-0 inline-flex items-center justify-center whitespace-nowrap",
          SIZE_CLASSES[size],
        ].join(" ")}
      >
        {renderInnerContent(true)}
      </span>

      <motion.div
        key={`shake-${shakeTick}`}
        animate={
          shakeTick > 0 && status === "error" && !reduced
            ? { x: [0, -5, 5, -3.5, 2.5, 0] }
            : { x: 0 }
        }
        transition={{ duration: 0.34, ease: EASE_OUT }}
        className="inline-flex max-w-full min-w-0"
      >
        <motion.button
          type={type}
          disabled={isDisabled}
          aria-busy={isBusy || undefined}
          onClick={handleClick}
          onPointerDown={(e) => {
            if (isDisabled) return;
            if (e.button !== 0 && e.pointerType === "mouse") return;
            setIsPressed(true);
          }}
          onPointerUp={() => setIsPressed(false)}
          onPointerLeave={() => setIsPressed(false)}
          onPointerCancel={() => setIsPressed(false)}
          onKeyDown={(e) => {
            if (!isDisabled && (e.key === " " || e.key === "Enter")) {
              setIsPressed(true);
            }
          }}
          onKeyUp={() => setIsPressed(false)}
          animate={{
            width: measuredWidth ?? "auto",
            y: isPressed && !isDisabled && !reduced ? 2 : 0,
            scale: isPressed && !isDisabled && !reduced ? 0.985 : 1,
          }}
          transition={
            reduced
              ? { duration: 0 }
              : {
                  width: SPRING_WIDTH,
                  y: { duration: 0.11, ease: EASE_OUT },
                  scale: { duration: 0.11, ease: EASE_OUT },
                }
          }
          style={tactileShadowStyle}
          className={[
            "group/tactile relative inline-flex max-w-full shrink-0 cursor-pointer select-none items-center justify-center overflow-hidden transition-colors duration-200",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
            "disabled:cursor-not-allowed",
            disabled ? "opacity-45" : "",
            SIZE_CLASSES[size],
            variantClasses,
            className,
          ]
            .filter(Boolean)
            .join(" ")}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={status}
              initial={reduced ? { opacity: 1 } : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={reduced ? { duration: 0 } : { duration: 0.17, ease: EASE_OUT }}
              className="inline-flex items-center justify-center"
            >
              {renderInnerContent(false)}
            </motion.span>
          </AnimatePresence>
        </motion.button>
      </motion.div>

      {/* Screen-reader live state announcement */}
      <span className="sr-only" aria-live="polite" aria-atomic="true">
        {currentLabel}
      </span>
    </div>
  );
}

export default TactileActionButton;
