"use client";

import { ArrowRight, Check, CircleAlert, Package } from "lucide-react";

const defaults = { waiting: "Ready to send", transferring: "Transferring", done: "Received", failed: "Transfer interrupted", cancel: "Cancel", retry: "Retry" };
export type HandoffTransferLabels = typeof defaults;

export function HandoffTransfer({ from, to, state, progress = 0, onCancel, onRetry, labels }: {
  from: string;
  to: string;
  state: "waiting" | "transferring" | "done" | "failed";
  progress?: number;
  onCancel?: () => void;
  onRetry?: () => void;
  labels?: Partial<HandoffTransferLabels>;
}) {
  const text = { ...defaults, ...labels };
  const percent = state === "done" ? 100 : state === "waiting" ? 0 : Math.max(0, Math.min(100, Number.isFinite(progress) ? progress : 0));
  const action = state === "transferring" ? onCancel : state === "failed" ? onRetry : undefined;
  const Icon = state === "done" ? Check : state === "failed" ? CircleAlert : ArrowRight;
  return (
    <section className="w-full min-w-0 space-y-4 rounded-2xl bg-card p-4 text-foreground ring-1 ring-inset ring-foreground/[0.06]">
      <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2.5 text-[13px] font-medium">
        <span className="break-words rounded-xl bg-muted/55 p-2.5">{from}</span>
        <Icon aria-hidden="true" className={`size-4 ${state === "done" ? "text-emerald-600 dark:text-emerald-400" : state === "failed" ? "text-rose-600 dark:text-rose-400" : "text-muted-foreground"}`} />
        <span className="break-words rounded-xl bg-muted/55 p-2.5 text-right">{to}</span>
      </div>
      <div role="progressbar" aria-label={`${from} → ${to}`} aria-valuenow={percent} className="relative h-1.5 rounded-full bg-muted">
        <div className="h-full origin-left rounded-full bg-foreground/65 transition-transform duration-300 ease-out motion-reduce:transition-none" style={{ transform: `scaleX(${percent / 100})` }} />
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-3 right-3">
          <div className="absolute inset-0 transition-transform duration-300 ease-out motion-reduce:transition-none" style={{ transform: `translateX(${percent}%)` }}>
            <span className="absolute top-1/2 grid size-6 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-md bg-card ring-1 ring-inset ring-foreground/15"><Package className="size-3.5" /></span>
          </div>
        </div>
      </div>
      <footer className="flex min-h-8 flex-wrap items-center justify-between gap-2">
        <span role="status" className="text-xs text-muted-foreground">{text[state]}</span>
        <span className="font-mono text-xs tabular-nums">{Math.round(percent)}%</span>
        {action && <button type="button" onClick={action} className="min-h-8 rounded-full bg-muted px-3.5 text-[13px] hover:bg-muted/70 focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.96]">{text[state === "failed" ? "retry" : "cancel"]}</button>}
      </footer>
    </section>
  );
}
