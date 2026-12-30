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

export interface SegmentedOption {
  value: string;
  label: string;
  icon?: React.ReactNode;
  badge?: string | number;
  disabled?: boolean;
}

export interface SpringSegmentedProps {
  options: SegmentedOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  size?: "sm" | "md";
  fullWidth?: boolean;
  ariaLabel?: string;
  className?: string;
}

const SPRING = { type: "spring" as const, stiffness: 450, damping: 34, mass: 0.8 };

export function SpringSegmented({
  options,
  value,
  defaultValue,
  onValueChange,
  size = "md",
  fullWidth = false,
  ariaLabel = "分段选择",
  className = "",
}: SpringSegmentedProps) {
  const firstEnabled = options.find((o) => !o.disabled)?.value ?? options[0]?.value ?? "";
  const [uncontrolled, setUncontrolled] = React.useState(defaultValue ?? firstEnabled);
  const groupId = React.useId();
  const buttonRefs = React.useRef<Array<HTMLButtonElement | null>>([]);
  const reduced = React.useSyncExternalStore(observeReducedMotion, readReducedMotion, () => true);

  const isControlled = value !== undefined;
  const current = isControlled ? value : uncontrolled;
  // Roving tabindex anchor: the active option, or the first enabled one if the value is unknown.
  const tabStop = options.some((o) => o.value === current && !o.disabled) ? current : firstEnabled;

  const select = (next: string) => {
    if (!isControlled) setUncontrolled(next);
    onValueChange?.(next);
  };

  const handleKeyDown = (event: React.KeyboardEvent, index: number) => {
    const enabledIndices = options
      .map((opt, idx) => (opt.disabled ? -1 : idx))
      .filter((idx) => idx >= 0);
    if (!enabledIndices.length) return;

    const pos = enabledIndices.indexOf(index);
    let nextIdx: number | null = null;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      nextIdx = enabledIndices[(pos + 1) % enabledIndices.length];
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      nextIdx = enabledIndices[(pos - 1 + enabledIndices.length) % enabledIndices.length];
    } else if (event.key === "Home") {
      nextIdx = enabledIndices[0];
    } else if (event.key === "End") {
      nextIdx = enabledIndices[enabledIndices.length - 1];
    }
    if (nextIdx === null) return;
    event.preventDefault();
    const target = options[nextIdx];
    select(target.value);
    buttonRefs.current[nextIdx]?.focus();
  };

  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className={[
        "inline-flex min-w-0 max-w-full items-center overflow-x-auto rounded-full border border-border/80 bg-muted/70 p-1 shadow-[inset_0_1px_2px_rgba(0,0,0,0.04)] dark:shadow-[inset_0_1px_2px_rgba(0,0,0,0.3)]",
        fullWidth ? "flex w-full" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {options.map((option, index) => {
        const active = option.value === current;
        return (
          <button
            key={option.value}
            ref={(el) => {
              buttonRefs.current[index] = el;
            }}
            type="button"
            role="radio"
            aria-checked={active}
            tabIndex={option.value === tabStop ? 0 : -1}
            disabled={option.disabled}
            onClick={() => !option.disabled && select(option.value)}
            onKeyDown={(e) => handleKeyDown(e, index)}
            className={[
              "relative inline-flex cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap rounded-full font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              size === "sm" ? "h-8 px-3 text-xs" : "h-9 px-3.5 text-[13px]",
              options.length <= 4 ? "@max-[300px]:min-w-0 @max-[300px]:flex-1 @max-[300px]:px-1.5" : "",
              fullWidth ? "flex-1" : "shrink-0",
              active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
              option.disabled ? "cursor-not-allowed opacity-40" : "",
            ]
              .filter(Boolean)
              .join(" ")}
          >
            {active && (
              <motion.span
                layoutId={`cuekit-seg-${groupId}`}
                transition={reduced ? { duration: 0 } : SPRING}
                className="absolute inset-0 rounded-full border border-border/80 bg-background shadow-[0_1px_2px_rgba(0,0,0,0.06),0_1px_1px_rgba(0,0,0,0.03)] dark:bg-foreground/[0.09] dark:shadow-[0_1px_2px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.06)]"
              />
            )}
            {option.icon && <span className={`relative z-10 inline-flex shrink-0 ${options.length <= 4 ? "@max-[300px]:hidden" : ""}`}>{option.icon}</span>}
            <span className="relative z-10 min-w-0 truncate" title={typeof option.label === "string" ? option.label : undefined}>{option.label}</span>
            {option.badge !== undefined && (
              <span
                className={[
                  options.length <= 4 ? "@max-[300px]:hidden" : "",
                  "relative z-10 rounded-full px-1.5 py-0.5 font-mono text-[10.5px] leading-none tabular-nums",
                  active
                    ? "bg-muted text-foreground dark:bg-foreground/[0.1]"
                    : "bg-background/70 text-muted-foreground dark:bg-foreground/[0.06]",
                ].join(" ")}
              >
                {option.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
