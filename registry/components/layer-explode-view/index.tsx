"use client";

import * as React from "react";

export interface ExplodedLayer {
  id: string;
  label: string;
  preview: React.ReactNode;
}

export function LayerExplodeView({ layers, value, defaultValue = 38, onValueChange, label = "Layer separation" }: {
  layers: readonly ExplodedLayer[];
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  label?: string;
}) {
  const [local, setLocal] = React.useState(defaultValue);
  const raw = value ?? local;
  const separation = Math.max(0, Math.min(100, Math.round(Number.isFinite(raw) ? raw : 0)));
  const input = React.useId();
  return (
    <div className="w-full min-w-0 rounded-2xl bg-card p-3.5 ring-1 ring-inset ring-foreground/[0.06]">
      <div aria-hidden="true" inert className="relative grid h-32 place-items-center overflow-hidden rounded-xl bg-muted/50">
        {layers.map((layer, index) => {
          const weight = layers.length < 2 ? 0 : index / (layers.length - 1) - 0.5;
          return (
            <div key={layer.id} className="absolute grid h-14 w-[55%] max-w-44 place-items-center overflow-hidden rounded-lg bg-card text-muted-foreground shadow-[0_4px_12px_rgba(0,0,0,0.09)] ring-1 ring-inset ring-foreground/15" style={{ transform: `translate(${weight * separation * 0.22}px, ${weight * separation * -0.72}px) skewY(-7deg)` }}>
              {layer.preview}
            </div>
          );
        })}
      </div>
      <ul className="mt-2 flex flex-wrap gap-x-2 gap-y-1 text-[11px] text-muted-foreground">{layers.map((layer, index) => <li key={layer.id} className="break-words"><span className="font-mono tabular-nums">{String(index + 1).padStart(2, "0")}</span> {layer.label}</li>)}</ul>
      <div className="mt-2 flex flex-wrap items-baseline justify-between gap-1 text-xs"><label htmlFor={input} className="font-medium">{label}</label><output htmlFor={input} aria-live="off" className="font-mono tabular-nums text-muted-foreground">{separation}%</output></div>
      <input id={input} type="range" min={0} max={100} value={separation} disabled={layers.length < 2} onChange={event => {
        const next = event.currentTarget.valueAsNumber;
        if (value === undefined) setLocal(next);
        onValueChange?.(next);
      }} className="h-8 w-full cursor-pointer rounded-lg accent-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default" />
    </div>
  );
}
