"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const defaults = { frame: "Frame", previous: "Previous frame", next: "Next frame" };
export type FrameScrubberLabels = typeof defaults;

export function FrameScrubber({ count, value, defaultValue = 1, onValueChange, markers = [], labels }: {
  count: number;
  value?: number;
  defaultValue?: number;
  onValueChange?: (frame: number) => void;
  markers?: readonly number[];
  labels?: Partial<FrameScrubberLabels>;
}) {
  const [local, setLocal] = React.useState(defaultValue);
  const max = Math.max(1, Math.floor(Number.isFinite(count) ? count : 1));
  const raw = value ?? local;
  const current = Math.max(1, Math.min(max, Math.round(Number.isFinite(raw) ? raw : 1)));
  const copy = { ...defaults, ...labels };
  const id = React.useId();
  const fraction = (frame: number) => (frame - 1) / Math.max(1, max - 1);
  const stepButton = "grid size-8 shrink-0 place-items-center rounded-lg bg-muted/60 hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40 motion-safe:active:scale-[0.96]";
  function select(frame: number) {
    if (frame === current) return;
    if (value === undefined) setLocal(frame);
    onValueChange?.(frame);
  }
  return (
    <div className="w-full min-w-0 rounded-2xl bg-card p-3.5 ring-1 ring-inset ring-foreground/[0.06]">
      <div className="flex items-center justify-between gap-2 text-xs">
        <label htmlFor={id} className="font-medium">{copy.frame}</label>
        <output htmlFor={id} aria-live="off" className="font-mono tabular-nums text-muted-foreground">{current} / {max}</output>
      </div>
      <div className="mt-2 flex items-center gap-2">
        <button type="button" aria-label={copy.previous} disabled={current === 1} onClick={() => select(current - 1)} className={stepButton}><ChevronLeft aria-hidden="true" className="size-4" /></button>
        <div className="relative flex min-w-0 flex-1 items-center">
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-2.5 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-muted">
            <div className="h-full origin-left rounded-full bg-foreground/45" style={{ transform: `scaleX(${fraction(current)})` }} />
            {[...new Set(markers)].filter(frame => Number.isInteger(frame) && frame > 1 && frame < max).map(frame => <span key={frame} className="absolute top-0 h-full w-px bg-foreground/60" style={{ left: `${fraction(frame) * 100}%` }} />)}
          </div>
          <input id={id} type="range" min={1} max={max} step={1} disabled={max === 1} value={current} onChange={event => select(event.currentTarget.valueAsNumber)} className="relative h-8 w-full min-w-0 cursor-pointer appearance-none rounded-lg bg-transparent focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default [&::-moz-range-thumb]:size-5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-background [&::-moz-range-thumb]:bg-foreground [&::-webkit-slider-thumb]:size-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-background [&::-webkit-slider-thumb]:bg-foreground" />
        </div>
        <button type="button" aria-label={copy.next} disabled={current === max} onClick={() => select(current + 1)} className={stepButton}><ChevronRight aria-hidden="true" className="size-4" /></button>
      </div>
    </div>
  );
}
