"use client";

import { Gauge } from "lucide-react";

export interface QuotaLine {
  id: string;
  label: string;
  amount: number;
}

export function QuotaLedger({ lines, limit, title = "Usage budget", remainingLabel = "Remaining", overLabel = "Over budget", formatValue = String }: {
  lines: readonly QuotaLine[];
  limit: number;
  title?: string;
  remainingLabel?: string;
  overLabel?: string;
  formatValue?: (value: number) => string;
}) {
  const items = lines.map(line => ({ ...line, amount: Math.max(0, Number.isFinite(line.amount) ? line.amount : 0) }));
  const capacity = Math.max(0, Number.isFinite(limit) ? limit : 0);
  const used = items.reduce((sum, item) => sum + item.amount, 0);
  const over = used > capacity;
  const fills = ["bg-foreground/75", "bg-foreground/55", "bg-foreground/35", "bg-foreground/20"];
  return (
    <section aria-label={title} className="w-full min-w-0 rounded-2xl bg-card p-4 ring-1 ring-inset ring-foreground/[0.06]">
      <header className="flex flex-wrap items-baseline gap-x-2 gap-y-1"><span className="flex items-center gap-1.5 text-sm font-semibold"><Gauge aria-hidden="true" className="size-4 text-muted-foreground" />{title}</span><span className="ml-auto break-all font-mono text-xs tabular-nums text-muted-foreground">{formatValue(used)} / {formatValue(capacity)}</span></header>
      <div aria-hidden="true" className="mt-3 flex h-2.5 overflow-hidden rounded-full bg-muted">{items.map((item, index) => (
        <div key={item.id} className={`${fills[index % fills.length]} rounded-sm ${over ? "last:bg-amber-500/65" : ""}`} style={{ flex: `0 0 ${Math.max(capacity, used) ? item.amount / Math.max(capacity, used) * 100 : 0}%` }} />
      ))}</div>
      <dl className="mt-2.5 space-y-1.5 text-xs">
        {items.map((item, index) => <div key={item.id} className="flex items-start justify-between gap-3"><dt className="min-w-0 break-words text-muted-foreground"><span aria-hidden="true" className={`mr-1.5 inline-block size-1.5 rounded-sm align-[1px] ${fills[index % fills.length]}`} />{item.label}</dt><dd className="min-w-0 break-all text-right font-mono tabular-nums">{formatValue(item.amount)}</dd></div>)}
        <div className={`flex items-start justify-between gap-3 pt-1 ${over ? "text-amber-700 dark:text-amber-400" : "text-muted-foreground"}`}><dt>{over ? overLabel : remainingLabel}</dt><dd className="min-w-0 break-all text-right font-mono tabular-nums">{formatValue(Math.abs(capacity - used))}</dd></div>
      </dl>
    </section>
  );
}
