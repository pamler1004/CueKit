"use client";

import { useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";

const EASE_ENTER: [number, number, number, number] = [0.22, 1, 0.36, 1];
const EASE_EXIT: [number, number, number, number] = [0.4, 0, 1, 1];

export interface SkeletonBlockProps {
  /** Whether the diagonal shimmer sweep is actively animating. */
  animate?: boolean;
  /** Sweep cycle duration in seconds. */
  duration?: number;
  /** Width, height, and border-radius classes. */
  className?: string;
}

/**
 * Pure-GPU monochrome diagonal shimmer block (transform-only, zero CSS keyframes required).
 */
export function SkeletonBlock({
  animate = true,
  duration = 1.65,
  className = "",
}: SkeletonBlockProps) {
  const prefersReducedMotion = useReducedMotion();
  const shouldSweep = animate && !prefersReducedMotion;

  return (
    <div
      aria-hidden="true"
      className={`relative overflow-hidden bg-muted ${className}`}
    >
      {shouldSweep && (
        <motion.div
          initial={{ x: "-100%" }}
          animate={{ x: "100%" }}
          transition={{
            duration,
            repeat: Infinity,
            ease: "linear",
          }}
          className="pointer-events-none absolute -inset-x-1/2 inset-y-0 -skew-x-12 bg-gradient-to-r from-transparent via-foreground/[0.065] to-transparent dark:via-foreground/[0.09]"
        />
      )}
    </div>
  );
}

export interface SkeletonShimmerMetric {
  label: string;
  value: string;
}

export interface SkeletonShimmerCardProps {
  /** Controlled loading state; flipping true -> false triggers staggered dissolution. */
  loading?: boolean;
  /** Initial loading state when used uncontrolled. */
  defaultLoading?: boolean;
  /** Optional eyebrow text above the heading. */
  eyebrow?: string;
  /** Optional compact status badge in the top-right corner. */
  badge?: string;
  /** Card title. */
  title: string;
  /** Two-line summary body text. */
  description: string;
  /** Optional avatar element or initials rendered in the header slot. */
  avatar?: ReactNode;
  /** Optional up to 3 compact telemetry metrics rendered along the footer. */
  metrics?: readonly SkeletonShimmerMetric[];
  /** Diagonal shimmer cycle duration in seconds. */
  shimmerDuration?: number;
  /** Screen-reader announcement while loading. */
  loadingLabel?: string;
  /** Screen-reader announcement once content is revealed. */
  loadedLabel?: string;
  /** Extra classes for the outer card surface. */
  className?: string;
}

export function SkeletonShimmerCard({
  loading: controlledLoading,
  defaultLoading = true,
  eyebrow,
  badge,
  title,
  description,
  avatar,
  metrics = [],
  shimmerDuration = 1.65,
  loadingLabel = "Loading content",
  loadedLabel = "Content loaded",
  className = "",
}: SkeletonShimmerCardProps) {
  const prefersReducedMotion = useReducedMotion();
  const isControlled = controlledLoading !== undefined;
  const [uncontrolledLoading] = useState(defaultLoading);
  const isLoading = isControlled ? controlledLoading : uncontrolledLoading;

  const slotTransition = (index: number) =>
    prefersReducedMotion
      ? { duration: 0 }
      : isLoading
        ? { duration: 0.14, ease: EASE_EXIT }
        : {
            duration: 0.24,
            delay: index * 0.045,
            ease: EASE_ENTER,
          };

  const slotAnimate = (index: number) => ({
    opacity: isLoading ? 0 : 1,
    y: prefersReducedMotion ? 0 : isLoading ? 4 : 0,
    transition: slotTransition(index),
  });

  const visibleMetrics = metrics.slice(0, 3);

  return (
    <article
      aria-busy={isLoading}
      className={`relative w-full rounded-2xl border border-border bg-card p-5 text-card-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)] ${className}`}
    >
      <span className="sr-only" aria-live="polite">
        {isLoading ? loadingLabel : loadedLabel}
      </span>

      {/* Both layers share the exact same grid cell [1/1] for guaranteed zero layout shift */}
      <div className="grid">
        {/* Loaded content layer (always in flow to lock card height pixel-perfectly) */}
        <div
          aria-hidden={isLoading}
          className={`col-start-1 row-start-1 flex flex-col gap-4 ${
            isLoading ? "pointer-events-none select-none" : ""
          }`}
        >
          <motion.div
            initial={false}
            animate={slotAnimate(0)}
            className="flex items-center justify-between gap-3"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              {avatar && (
                <div className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border/80 bg-muted text-[12px] font-semibold text-foreground">
                  {avatar}
                </div>
              )}
              <div className="min-w-0">
                {eyebrow && (
                  <div className="truncate text-[11.5px] font-medium text-muted-foreground">
                    {eyebrow}
                  </div>
                )}
                <h3 className="truncate text-[15px] font-semibold tracking-tight text-foreground">
                  {title}
                </h3>
              </div>
            </div>

            {badge && (
              <span className="inline-flex shrink-0 items-center rounded-full border border-border/80 bg-muted px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                {badge}
              </span>
            )}
          </motion.div>

          <motion.p
            initial={false}
            animate={slotAnimate(1)}
            className="line-clamp-2 text-[13px] leading-[1.6] text-muted-foreground"
          >
            {description}
          </motion.p>

          {visibleMetrics.length > 0 && (
            <motion.div
              initial={false}
              animate={slotAnimate(2)}
              className="grid grid-cols-3 gap-2 border-t border-border/70 pt-3.5"
            >
              {visibleMetrics.map((metric) => (
                <div key={metric.label} className="min-w-0 space-y-0.5">
                  <div className="truncate text-[11px] text-muted-foreground">
                    {metric.label}
                  </div>
                  <div className="truncate font-mono text-[13.5px] font-semibold text-foreground tabular-nums">
                    {metric.value}
                  </div>
                </div>
              ))}
            </motion.div>
          )}
        </div>

        {/* Pixel-matched skeleton overlay that dissolves cleanly as content enters */}
        <motion.div
          aria-hidden="true"
          initial={false}
          animate={{ opacity: isLoading ? 1 : 0 }}
          transition={
            prefersReducedMotion
              ? { duration: 0 }
              : isLoading
                ? { duration: 0.18, ease: EASE_ENTER }
                : { duration: 0.18, ease: EASE_EXIT }
          }
          className="pointer-events-none col-start-1 row-start-1 flex flex-col gap-4"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 flex-1 items-center gap-2.5">
              {avatar && (
                <SkeletonBlock
                  animate={isLoading}
                  duration={shimmerDuration}
                  className="size-9 shrink-0 rounded-full"
                />
              )}
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                {eyebrow && (
                  <SkeletonBlock
                    animate={isLoading}
                    duration={shimmerDuration}
                    className="h-3 w-20 rounded-md"
                  />
                )}
                <SkeletonBlock
                  animate={isLoading}
                  duration={shimmerDuration}
                  className="h-4 w-36 max-w-[80%] rounded-md"
                />
              </div>
            </div>

            {badge && (
              <SkeletonBlock
                animate={isLoading}
                duration={shimmerDuration}
                className="h-5 w-14 shrink-0 rounded-full"
              />
            )}
          </div>

          <div className="flex flex-col gap-2 py-0.5">
            <SkeletonBlock
              animate={isLoading}
              duration={shimmerDuration}
              className="h-3.5 w-full rounded-md"
            />
            <SkeletonBlock
              animate={isLoading}
              duration={shimmerDuration}
              className="h-3.5 w-[76%] rounded-md"
            />
          </div>

          {visibleMetrics.length > 0 && (
            <div className="grid grid-cols-3 gap-2 border-t border-border/70 pt-3.5">
              {visibleMetrics.map((metric) => (
                <div key={metric.label} className="space-y-1.5">
                  <SkeletonBlock
                    animate={isLoading}
                    duration={shimmerDuration}
                    className="h-2.5 w-11 rounded-md"
                  />
                  <SkeletonBlock
                    animate={isLoading}
                    duration={shimmerDuration}
                    className="h-4 w-14 rounded-md"
                  />
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </article>
  );
}
