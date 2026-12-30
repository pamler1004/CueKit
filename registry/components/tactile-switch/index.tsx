"use client";

import * as React from "react";
import { motion } from "motion/react";

const reduceMotionQuery = "(prefers-reduced-motion: reduce)";

function observeReducedMotion(notify: () => void) {
  const preference = window.matchMedia(reduceMotionQuery);
  preference.addEventListener("change", notify);
  return () => preference.removeEventListener("change", notify);
}

function readReducedMotion() {
  return window.matchMedia(reduceMotionQuery).matches;
}

export type TactileSwitchSize = "sm" | "md" | "lg";

export interface TactileSwitchProps {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  size?: TactileSwitchSize;
  label?: string;
  description?: string;
  /** Accessible name when no visible label is rendered. */
  ariaLabel?: string;
  disabled?: boolean;
  className?: string;
}

const SIZE_MAP: Record<
  TactileSwitchSize,
  { trackW: number; trackH: number; pad: number; thumb: number; stretch: number }
> = {
  sm: { trackW: 40, trackH: 24, pad: 3, thumb: 18, stretch: 4 },
  md: { trackW: 48, trackH: 28, pad: 3, thumb: 22, stretch: 5 },
  lg: { trackW: 56, trackH: 32, pad: 3, thumb: 26, stretch: 6 },
};

const SPRING = { type: "spring" as const, stiffness: 460, damping: 32, mass: 0.75 };

export function TactileSwitch({
  checked,
  defaultChecked = false,
  onCheckedChange,
  size = "md",
  label,
  description,
  ariaLabel,
  disabled = false,
  className = "",
}: TactileSwitchProps) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultChecked);
  const [pressed, setPressed] = React.useState(false);
  const controlId = React.useId();
  const labelId = React.useId();
  const descId = React.useId();
  const reduced = React.useSyncExternalStore(observeReducedMotion, readReducedMotion, () => true);

  const isControlled = checked !== undefined;
  const isOn = isControlled ? checked : uncontrolled;
  const dims = SIZE_MAP[size];

  const toggle = () => {
    if (disabled) return;
    const next = !isOn;
    if (!isControlled) setUncontrolled(next);
    onCheckedChange?.(next);
  };

  const thumbWidth = pressed && !reduced && !disabled ? dims.thumb + dims.stretch : dims.thumb;
  const maxTravel = dims.trackW - dims.pad * 2 - thumbWidth;
  const thumbX = isOn ? maxTravel : 0;

  const control = (
    <button
      id={controlId}
      type="button"
      role="switch"
      aria-checked={isOn}
      aria-label={label ? undefined : ariaLabel}
      aria-labelledby={label ? labelId : undefined}
      aria-describedby={description ? descId : undefined}
      disabled={disabled}
      onPointerDown={() => !disabled && setPressed(true)}
      onPointerUp={() => setPressed(false)}
      onPointerCancel={() => setPressed(false)}
      onPointerLeave={() => setPressed(false)}
      onClick={toggle}
      style={{ width: dims.trackW, height: dims.trackH, padding: dims.pad }}
      className={[
        "relative inline-flex shrink-0 cursor-pointer items-center rounded-full border transition-[background-color,border-color,box-shadow] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        isOn
          ? "border-foreground bg-foreground"
          : "border-border/80 bg-muted shadow-[inset_0_1px_2px_rgba(0,0,0,0.06)] hover:border-border dark:shadow-[inset_0_1px_2px_rgba(0,0,0,0.35)]",
        size === "sm" ? "after:absolute after:-inset-y-1 after:inset-x-0 after:content-['']" : "",
        disabled ? "cursor-not-allowed opacity-50" : "",
      ].join(" ")}
    >
      <motion.span
        aria-hidden="true"
        animate={{ x: thumbX, width: thumbWidth }}
        transition={reduced ? { duration: 0 } : SPRING}
        style={{ height: dims.thumb }}
        className={[
          "relative flex items-center justify-center rounded-full transition-colors duration-200",
          isOn
            ? "bg-background text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.22)]"
            : "bg-background text-muted-foreground shadow-[0_1px_3px_rgba(0,0,0,0.14),0_0_0_0.5px_rgba(0,0,0,0.06)] dark:bg-muted-foreground dark:text-background dark:shadow-[0_1px_2px_rgba(0,0,0,0.4)]",
        ].join(" ")}
      >
        <motion.span
          animate={{
            scale: isOn ? 1 : 0.72,
            opacity: isOn ? 0.9 : 0.6,
          }}
          transition={reduced ? { duration: 0 } : { duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          className={[
            "rounded-full",
            isOn ? "h-2 w-[2px] bg-current" : "size-1.5 border border-current bg-transparent",
          ].join(" ")}
        />
      </motion.span>
    </button>
  );

  if (!label && !description) {
    return <span className={["inline-flex", className].filter(Boolean).join(" ")}>{control}</span>;
  }

  return (
    <div
      className={[
        "flex items-center justify-between gap-4 rounded-2xl border border-border/80 bg-card px-4 py-3 shadow-[0_1px_2px_rgba(0,0,0,0.04)]",
        disabled ? "opacity-70" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div className="min-w-0">
        {label && (
          <label
            id={labelId}
            htmlFor={controlId}
            className={[
              "block text-sm font-medium text-foreground select-none",
              disabled ? "cursor-not-allowed" : "cursor-pointer",
            ].join(" ")}
          >
            {label}
          </label>
        )}
        {description && (
          <p id={descId} className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      {control}
    </div>
  );
}
