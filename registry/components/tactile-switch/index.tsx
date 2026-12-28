"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";

export type TactileSwitchSize = "sm" | "md" | "lg";

export interface TactileSwitchProps {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  size?: TactileSwitchSize;
  label?: string;
  description?: string;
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
  disabled = false,
  className = "",
}: TactileSwitchProps) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultChecked);
  const [pressed, setPressed] = React.useState(false);
  const labelId = React.useId();
  const descId = React.useId();
  const reduced = Boolean(useReducedMotion());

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
      type="button"
      role="switch"
      aria-checked={isOn}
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
        "relative inline-flex shrink-0 cursor-pointer items-center rounded-full border transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        isOn
          ? "border-foreground bg-foreground"
          : "border-border bg-muted",
        disabled ? "cursor-not-allowed opacity-45" : "",
      ].join(" ")}
    >
      <motion.span
        aria-hidden="true"
        animate={{ x: thumbX, width: thumbWidth }}
        transition={reduced ? { duration: 0 } : SPRING}
        style={{ height: dims.thumb }}
        className={[
          "relative flex items-center justify-center rounded-full shadow-[0_1px_3px_rgba(0,0,0,0.18)]",
          isOn ? "bg-background" : "bg-card",
        ].join(" ")}
      >
        <motion.span
          animate={{
            scale: isOn ? 1 : 0.72,
            opacity: isOn ? 0.9 : 0.35,
          }}
          transition={reduced ? { duration: 0 } : { duration: 0.18 }}
          className={[
            "rounded-full",
            isOn ? "h-2 w-[2px] bg-foreground" : "size-1.5 border border-foreground/70 bg-transparent",
          ].join(" ")}
        />
      </motion.span>
    </button>
  );

  if (!label && !description) {
    return <span className={className}>{control}</span>;
  }

  return (
    <div
      className={[
        "flex items-center justify-between gap-4 rounded-2xl border border-border bg-card px-4 py-3 shadow-[0_1px_2px_rgba(0,0,0,0.04)]",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div className="min-w-0">
        {label && (
          <div id={labelId} className="text-sm font-medium text-foreground">
            {label}
          </div>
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
