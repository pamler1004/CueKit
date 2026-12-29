"use client";

import * as React from "react";
import { motion, useReducedMotion, useSpring, useTransform } from "motion/react";

export interface ElasticRangeSliderProps {
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  ticks?: number;
  formatValue?: (value: number) => string;
  ariaLabel?: string;
  disabled?: boolean;
  className?: string;
}

const spring = { stiffness: 450, damping: 33 };
const clamp = (n: number, low: number, high: number) => Math.min(high, Math.max(low, n));

export function ElasticRangeSlider({
  value, defaultValue, onValueChange, min = 0, max = 100, step = 1, ticks = 0,
  formatValue = String, ariaLabel = "Value", disabled = false, className = "",
}: ElasticRangeSliderProps) {
  const [local, setLocal] = React.useState(defaultValue ?? min);
  const [dragging, setDragging] = React.useState(false);
  const drag = React.useRef<{ id: number; x: number; time: number; width: number; left: number } | null>(null);
  const reduced = useReducedMotion();
  const stretch = useSpring(0, spring);
  const tilt = useSpring(0, spring);
  const scaleX = useTransform(stretch, (x) => 1 + Math.abs(x) / (drag.current?.width || 1));
  const scaleY = useTransform(stretch, (x) => 1 - Math.abs(x) / 120);
  const shift = useTransform(stretch, (x) => x / 2);
  const range = max - min;
  const locked = disabled || !(range > 0 && step > 0 && Number.isFinite(range) && Number.isFinite(step));
  const count = Number.isFinite(ticks) ? clamp(Math.floor(ticks), 0, 101) : 0;

  function quantize(n: number) {
    if (locked) return clamp(Number.isFinite(n) ? n : min, min, Math.max(min, max));
    if (n >= max) return max;
    if (!Number.isFinite(n) || n <= min) return min;
    const snapped = min + Math.round((n - min) / step) * step;
    return clamp(Number(snapped.toPrecision(14)), min, max);
  }

  const current = quantize(value ?? local);
  const fraction = range > 0 ? (current - min) / range : 0;
  const label = formatValue(current);

  function change(n: number) {
    const next = quantize(n);
    if (next === current || locked) return;
    if (value === undefined) setLocal(next);
    onValueChange?.(next);
  }

  function move(event: React.PointerEvent<HTMLDivElement>) {
    const state = drag.current;
    if (!state || state.id !== event.pointerId || locked) return;
    const x = event.clientX - state.left;
    const distance = x - clamp(x, 0, state.width);
    const velocity = (event.clientX - state.x) / Math.max(8, event.timeStamp - state.time);
    state.x = event.clientX;
    state.time = event.timeStamp;
    if (!reduced) {
      stretch.jump(Math.sign(distance) * Math.min(24, 10 * Math.log1p(Math.abs(distance) / 22)));
      tilt.jump(clamp(velocity * 2.4, -3.5, 3.5));
      tilt.set(0);
    }
    change(min + range * clamp(x / state.width, 0, 1));
  }

  function release(event: React.PointerEvent<HTMLDivElement>) {
    if (drag.current?.id !== event.pointerId) return;
    setDragging(false);
    stretch.set(0);
    tilt.set(0);
    // Preserve the measured width while the track springs back.
    drag.current.id = -1;
  }

  React.useEffect(() => {
    if (locked || reduced) {
      stretch.jump(0);
      tilt.jump(0);
    }
    if (locked) {
      drag.current = null;
      setDragging(false);
    }
  }, [locked, reduced, stretch, tilt]);

  return (
    <div dir="ltr" className={`w-full max-w-sm px-8 pt-10 pb-2 text-foreground ${locked ? "opacity-50" : ""} ${className}`}>
      <div
        role="slider"
        aria-label={ariaLabel}
        aria-orientation="horizontal"
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={current}
        aria-valuetext={label}
        aria-disabled={locked}
        tabIndex={locked ? -1 : 0}
        className={`group relative flex h-11 touch-pan-y select-none items-center rounded-full focus-visible:outline-none ${locked ? "cursor-not-allowed" : dragging ? "cursor-grabbing" : "cursor-pointer"}`}
        onPointerDown={(event) => {
          if (locked || event.button !== 0 || !event.isPrimary || dragging) return;
          const target = event.currentTarget;
          const { left, width } = target.getBoundingClientRect();
          if (!width) return;
          target.focus({ preventScroll: true });
          target.setPointerCapture(event.pointerId);
          drag.current = { id: event.pointerId, x: event.clientX, time: event.timeStamp, width, left };
          setDragging(true);
          move(event);
        }}
        onPointerMove={move}
        onPointerUp={release}
        onPointerCancel={release}
        onLostPointerCapture={release}
        onKeyDown={(event) => {
          if (locked) return;
          const page = Math.max(1, Math.round(range / (10 * step)));
          // End may land on a partial step. Move back to the nearest lower tick first.
          const position = current === max ? Math.ceil(range / step) : Math.round((current - min) / step);
          switch (event.key) {
            case "ArrowLeft":
            case "ArrowDown": change(min + (position - 1) * step); break;
            case "ArrowRight":
            case "ArrowUp": change(min + (position + 1) * step); break;
            case "Home": change(min); break;
            case "End": change(max); break;
            case "PageDown": change(min + (position - page) * step); break;
            case "PageUp": change(min + (position + page) * step); break;
            default: return;
          }
          event.preventDefault();
        }}
      >
        <motion.div aria-hidden className="pointer-events-none relative h-2 w-full rounded-full bg-foreground/15" style={{ x: shift, scaleX, scaleY }}>
          <div className="absolute inset-0 origin-left rounded-full bg-foreground" style={{ transform: `scaleX(${fraction})` }} />
          {count > 1 && (
            <div className="absolute inset-0 flex items-center justify-between">
              {Array.from({ length: count }, (_, i) => (
                <span key={i} className={`size-0.5 rounded-full ${i / (count - 1) <= fraction ? "bg-background/75" : "bg-foreground/45"}`} />
              ))}
            </div>
          )}
        </motion.div>
        <motion.div
          aria-hidden
          style={{ left: `${fraction * 100}%`, x: stretch }}
          className="pointer-events-none absolute flex w-0 items-center justify-center"
        >
          <motion.div
            animate={{ scale: dragging && !reduced ? 1.1 : 1 }}
            transition={reduced ? { duration: 0 } : { type: "spring", ...spring }}
            className="grid size-6 shrink-0 place-items-center rounded-full border border-border bg-card shadow-[0_2px_6px_rgba(0,0,0,0.12)] ring-1 ring-foreground/10 group-focus-visible:ring-2 group-focus-visible:ring-ring group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-background"
          >
            <span className="h-2.5 w-1 rounded-full bg-foreground/60" />
          </motion.div>
          <motion.span
            style={{ rotate: tilt }}
            className="absolute bottom-6 origin-bottom whitespace-nowrap rounded-full bg-foreground px-3 py-1 font-mono text-[13px] font-medium tabular-nums text-background"
          >
            {label}
          </motion.span>
        </motion.div>
      </div>
    </div>
  );
}
