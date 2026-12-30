"use client";

import * as React from "react";
import { Scissors } from "lucide-react";

export type WaveformRegion = readonly [start: number, end: number];
const defaults = { title: "Clip region", start: "In point", end: "Out point" };
export type WaveformTrimmerLabels = typeof defaults;
const barCount = 56;

export function WaveformTrimmer({ samples, duration, value, defaultValue, onValueChange, labels }: {
  samples: readonly number[];
  duration: number;
  value?: WaveformRegion;
  defaultValue?: WaveformRegion;
  onValueChange?: (value: WaveformRegion) => void;
  labels?: Partial<WaveformTrimmerLabels>;
}) {
  const [local, setLocal] = React.useState(defaultValue);
  const drag = React.useRef<{ pointer: number; endpoint: "start" | "end" } | null>(null);
  const length = Math.max(0, Number.isFinite(duration) ? duration : 0);
  const region = value ?? local ?? [0, length];
  const clamp = (time: number, min: number, max: number) => Math.min(max, Math.max(min, Number.isFinite(time) ? time : min));
  const start = clamp(region[0], 0, length);
  const end = clamp(region[1], start, length);
  const copy = { ...defaults, ...labels };
  const left = length ? start / length * 100 : 0;
  const right = length ? end / length * 100 : 0;
  const bars = React.useMemo(() => {
    const peaks = Array<number>(barCount).fill(0);
    if (!samples.length) return peaks;
    if (samples.length < barCount) {
      return peaks.map((_, index) => {
        const amplitude = samples[Math.floor(index * samples.length / barCount)];
        return Number.isFinite(amplitude) ? Math.min(1, Math.abs(amplitude)) : 0;
      });
    }
    samples.forEach((sample, index) => {
      if (!Number.isFinite(sample)) return;
      const bucket = Math.floor(index * barCount / samples.length);
      peaks[bucket] = Math.max(peaks[bucket], Math.min(1, Math.abs(sample)));
    });
    return peaks;
  }, [samples]);

  function update(next: WaveformRegion) {
    if (value === undefined) setLocal(next);
    onValueChange?.(next);
  }

  function timeAtPointer(event: React.PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const ratio = (event.clientX - rect.left - 6) / Math.max(1, rect.width - 12);
    if (ratio >= 1) return length;
    return clamp(Math.round(ratio * length * 100) / 100, 0, length);
  }

  function moveBoundary(endpoint: "start" | "end", time: number) {
    const next = endpoint === "start" ? [Math.min(time, end), end] as const : [start, Math.max(start, time)] as const;
    if (next[0] !== start || next[1] !== end) update(next);
  }

  return (
    <section aria-label={copy.title} className="w-full min-w-0 space-y-2.5 rounded-2xl bg-card p-3.5 ring-1 ring-inset ring-foreground/[0.06]">
      <div className="flex flex-wrap items-center gap-1.5 text-xs font-medium"><Scissors aria-hidden="true" className="size-3.5 text-muted-foreground" />{copy.title}<span className="ml-auto font-mono text-muted-foreground tabular-nums">{(end - start).toFixed(2)} s</span></div>
      <div aria-hidden="true" className="relative flex h-16 touch-pan-y select-none items-center gap-px overflow-hidden rounded-lg bg-muted/45 px-1.5 [cursor:ew-resize]"
        onPointerDown={event => {
          if (!length || event.button !== 0 || drag.current) return;
          const time = timeAtPointer(event);
          const endpoint = time <= (start + end) / 2 ? "start" : "end";
          drag.current = { pointer: event.pointerId, endpoint };
          event.currentTarget.setPointerCapture(event.pointerId);
          moveBoundary(endpoint, time);
        }}
        onPointerMove={event => {
          if (drag.current?.pointer === event.pointerId) moveBoundary(drag.current.endpoint, timeAtPointer(event));
        }}
        onLostPointerCapture={event => {
          if (drag.current?.pointer === event.pointerId) drag.current = null;
        }}>
        <div className="pointer-events-none absolute inset-y-0 inset-x-1.5">
          <div className="absolute inset-y-0 bg-foreground/[0.07]" style={{ left: `${left}%`, right: `${100 - right}%` }} />
          {[left, right].map((position, index) => <span key={index} className="absolute inset-y-0 z-10 w-px bg-foreground/55" style={{ left: `${position}%` }}>
            <span className={`absolute top-1 h-3 w-1.5 bg-foreground/70 ${index === 0 ? "left-0 rounded-r-sm" : "right-0 rounded-l-sm"}`} />
          </span>)}
        </div>
        {bars.map((amplitude, index) => {
          const time = (index + 0.5) / bars.length * length;
          return <div key={index} className={`relative min-w-0 flex-1 rounded-full bg-foreground ${length && time >= start && time <= end ? "opacity-75" : "opacity-20"}`} style={{ height: `${5 + amplitude * 77}%` }} />;
        })}
      </div>
      <div className="grid min-w-0 grid-cols-2 gap-3">
        <label className="min-w-0 text-xs text-muted-foreground"><span className="block">{copy.start} <span className="font-mono tabular-nums">{start.toFixed(2)} s</span></span><input type="range" min={0} max={length} step={length ? Math.min(0.01, length / 100) : 1} value={start} disabled={!length} aria-valuetext={`${start.toFixed(2)} s`} onChange={event => moveBoundary("start", event.currentTarget.valueAsNumber)} className="h-8 w-full min-w-0 cursor-pointer rounded-lg accent-foreground focus-visible:ring-2 focus-visible:ring-ring" /></label>
        <label className="min-w-0 text-xs text-muted-foreground"><span className="block">{copy.end} <span className="font-mono tabular-nums">{end.toFixed(2)} s</span></span><input type="range" min={0} max={length} step={length ? Math.min(0.01, length / 100) : 1} value={end} disabled={!length} aria-valuetext={`${end.toFixed(2)} s`} onChange={event => moveBoundary("end", event.currentTarget.valueAsNumber)} className="h-8 w-full min-w-0 cursor-pointer rounded-lg accent-foreground focus-visible:ring-2 focus-visible:ring-ring" /></label>
      </div>
    </section>
  );
}
