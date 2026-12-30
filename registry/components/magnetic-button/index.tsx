"use client";

import * as React from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from "motion/react";

const reduceMotionQuery = "(prefers-reduced-motion: reduce)";

function observeReducedMotion(notify: () => void) {
  const preference = window.matchMedia(reduceMotionQuery);
  preference.addEventListener("change", notify);
  return () => preference.removeEventListener("change", notify);
}

function readReducedMotion() {
  return window.matchMedia(reduceMotionQuery).matches;
}

export type MagneticButtonVariant = "solid" | "outline" | "ghost";
export type MagneticButtonSize = "sm" | "md" | "lg";

export interface MagneticButtonProps
  extends Omit<
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    "onAnimationStart" | "onDrag" | "onDragStart" | "onDragEnd"
  > {
  variant?: MagneticButtonVariant;
  size?: MagneticButtonSize;
  /** Magnetic pull ratio relative to pointer offset from center */
  strength?: number;
  /** Maximum displacement in px along each axis */
  maxOffset?: number;
  /** Outer proximity field radius in px where attraction begins */
  proximity?: number;
  /** Secondary parallax multiplier for inner label/icon */
  parallax?: number;
}

const SPRING_CONFIG = { stiffness: 420, damping: 28, mass: 0.35 };
const SHEEN_SPRING = { stiffness: 320, damping: 32, mass: 0.25 };

const VARIANT_STYLES: Record<MagneticButtonVariant, string> = {
  solid:
    "border border-foreground bg-foreground text-background shadow-[0_1px_2px_rgba(0,0,0,0.06)] hover:bg-foreground/94 [--mag-sheen:oklch(1_0_0/0.22)] dark:[--mag-sheen:oklch(0_0_0/0.14)]",
  outline:
    "border border-border bg-card text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:border-foreground/30 hover:bg-muted/45 [--mag-sheen:oklch(0_0_0/0.06)] dark:[--mag-sheen:oklch(1_0_0/0.11)]",
  ghost:
    "border border-transparent bg-transparent text-foreground hover:bg-muted/75 [--mag-sheen:oklch(0_0_0/0.06)] dark:[--mag-sheen:oklch(1_0_0/0.10)]",
};

const SIZE_STYLES: Record<MagneticButtonSize, string> = {
  sm: "h-8 px-3.5 text-[13px] gap-1.5",
  md: "h-10 px-5 text-[14px] gap-2",
  lg: "h-11 px-6 text-[14.5px] gap-2.5",
};

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

export function MagneticButton({
  children,
  variant = "solid",
  size = "md",
  strength = 0.28,
  maxOffset = 12,
  proximity = 44,
  parallax = 0.4,
  disabled = false,
  type = "button",
  className = "",
  ...rest
}: MagneticButtonProps) {
  const buttonRef = React.useRef<HTMLButtonElement>(null);
  const reduced = React.useSyncExternalStore(observeReducedMotion, readReducedMotion, () => true);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, SPRING_CONFIG);
  const y = useSpring(rawY, SPRING_CONFIG);

  const innerX = useTransform(x, (v) => v * parallax);
  const innerY = useTransform(y, (v) => v * parallax);

  const sheenX = useMotionValue(0);
  const sheenY = useMotionValue(0);
  const rawSheenOpacity = useMotionValue(0);
  const sheenOpacity = useSpring(rawSheenOpacity, SHEEN_SPRING);

  const sheenBackground = useMotionTemplate`radial-gradient(120px circle at ${sheenX}px ${sheenY}px, var(--mag-sheen), transparent 72%)`;

  React.useEffect(() => {
    if (reduced || disabled) {
      rawX.set(0);
      rawY.set(0);
      rawSheenOpacity.set(0);
      return;
    }

    const reset = () => {
      rawX.set(0);
      rawY.set(0);
      rawSheenOpacity.set(0);
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const el = buttonRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      // Measure against untranslated resting center to prevent feedback oscillation
      const curX = x.get();
      const curY = y.get();
      const restLeft = rect.left - curX;
      const restTop = rect.top - curY;
      const cx = restLeft + rect.width / 2;
      const cy = restTop + rect.height / 2;
      const hw = rect.width / 2;
      const hh = rect.height / 2;

      const dx = event.clientX - cx;
      const dy = event.clientY - cy;

      const outX = Math.max(0, Math.abs(dx) - hw);
      const outY = Math.max(0, Math.abs(dy) - hh);
      const outsideDist = Math.hypot(outX, outY);

      if (outsideDist <= proximity) {
        const inside = outsideDist === 0;
        const falloff = inside
          ? 1
          : proximity > 0
            ? Math.pow(1 - outsideDist / proximity, 1.5)
            : 0;

        rawX.set(clamp(dx * strength * falloff, -maxOffset, maxOffset));
        rawY.set(clamp(dy * strength * falloff, -maxOffset, maxOffset));

        if (inside) {
          sheenX.set(event.clientX - rect.left);
          sheenY.set(event.clientY - rect.top);
          rawSheenOpacity.set(1);
        } else {
          rawSheenOpacity.set(0);
        }
      } else if (rawX.get() !== 0 || rawY.get() !== 0 || rawSheenOpacity.get() !== 0) {
        reset();
      }
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.addEventListener("pointerleave", reset);
    window.addEventListener("blur", reset);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("pointerleave", reset);
      window.removeEventListener("blur", reset);
    };
  }, [disabled, maxOffset, proximity, rawSheenOpacity, rawX, rawY, reduced, sheenX, sheenY, strength, x, y]);

  return (
    <motion.button
      ref={buttonRef}
      type={type}
      disabled={disabled}
      style={reduced ? undefined : { x, y }}
      whileTap={reduced || disabled ? undefined : { scale: 0.97 }}
      transition={{ duration: 0.12, ease: [0.22, 1, 0.36, 1] }}
      className={[
        "relative inline-flex select-none items-center justify-center overflow-hidden rounded-full font-medium tracking-[-0.01em] transition-colors",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        "disabled:pointer-events-none disabled:opacity-45",
        disabled ? "cursor-not-allowed" : "cursor-pointer",
        VARIANT_STYLES[variant],
        SIZE_STYLES[size],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...rest}
    >
      {!reduced && (
        <motion.span
          aria-hidden="true"
          style={{
            opacity: sheenOpacity,
            background: sheenBackground,
          }}
          className="pointer-events-none absolute inset-0 rounded-full"
        />
      )}

      <motion.span
        style={reduced ? undefined : { x: innerX, y: innerY }}
        className="relative z-10 inline-flex items-center justify-center gap-[inherit]"
      >
        {children}
      </motion.span>
    </motion.button>
  );
}
