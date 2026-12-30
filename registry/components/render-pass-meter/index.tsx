"use client";

import { Check, Circle, CircleAlert, Layers3 } from "lucide-react";

export interface RenderPass {
  id: string;
  label: string;
  state: "queued" | "running" | "complete" | "failed";
  progress?: number;
}

const defaults = { title: "Render passes", queued: "Queued", running: "Rendering", complete: "Complete", failed: "Failed" };
export type RenderPassLabels = typeof defaults;

export function RenderPassMeter({ passes, labels }: {
  passes: readonly RenderPass[];
  labels?: Partial<RenderPassLabels>;
}) {
  const copy = { ...defaults, ...labels };
  return (
    <section aria-label={copy.title} className="w-full min-w-0 space-y-3 rounded-2xl bg-card p-4 ring-1 ring-inset ring-foreground/[0.06]">
      <header className="flex items-center gap-2 text-sm font-semibold"><Layers3 aria-hidden="true" className="size-4 text-muted-foreground" />{copy.title}</header>
      <ol className="space-y-2.5">
        {passes.map(pass => {
          const progress = pass.state === "complete" ? 100 : pass.state === "queued" ? 0
            : Math.min(100, Math.max(0, Number.isFinite(pass.progress) ? pass.progress ?? 0 : 0));
          const Icon = pass.state === "complete" ? Check : pass.state === "failed" ? CircleAlert : Circle;
          const color = pass.state === "failed" ? "text-rose-600 dark:text-rose-400" : pass.state === "complete" ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground";
          return (
            <li key={pass.id} className="space-y-1.5 rounded-xl bg-muted/40 px-3 py-2">
              <div className="flex flex-wrap items-center gap-1.5 text-xs"><Icon aria-hidden="true" className={`size-3.5 shrink-0 ${color}`} /><span className="min-w-0 flex-1 break-words font-medium">{pass.label}</span><span className={color}>{copy[pass.state]}</span><span className="font-mono tabular-nums">{Math.round(progress)}%</span></div>
              <div role="progressbar" aria-label={pass.label} aria-valuenow={progress} className="h-1 overflow-hidden rounded-full bg-muted">
                <div className={`h-full origin-left rounded-full transition-transform duration-250 ease-out motion-reduce:transition-none ${pass.state === "failed" ? "bg-rose-500/65" : "bg-foreground/60"}`} style={{ transform: `scaleX(${progress / 100})` }} />
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
