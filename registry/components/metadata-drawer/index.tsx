"use client";

import * as React from "react";
import { ChevronDown, ScanLine } from "lucide-react";

export function MetadataDrawer({ title, summary, facts, open, defaultOpen = false, onOpenChange }: {
  title: string;
  summary?: string;
  facts: readonly { id: string; label: string; value: string }[];
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  const [localOpen, setLocalOpen] = React.useState(defaultOpen);
  const expanded = open ?? localOpen;
  const id = React.useId();
  return (
    <section className="w-full min-w-0 rounded-2xl bg-card text-foreground ring-1 ring-inset ring-foreground/[0.06]">
      <button type="button" aria-expanded={expanded} aria-controls={id} onClick={() => {
        if (open === undefined) setLocalOpen(!expanded);
        onOpenChange?.(!expanded);
      }} className="flex min-h-12 w-full items-center gap-3 rounded-2xl p-3 text-left hover:bg-muted/55 focus-visible:ring-2 focus-visible:ring-ring">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-muted"><ScanLine aria-hidden="true" className="size-4" /></span>
        <span className="min-w-0 flex-1 break-words text-sm font-semibold">{title}{summary && <span className="mt-0.5 block text-xs font-normal text-muted-foreground">{summary}</span>}</span>
        <ChevronDown aria-hidden="true" className={`size-4 shrink-0 transition-transform duration-200 motion-reduce:transition-none ${expanded ? "rotate-180" : ""}`} />
      </button>
      <div id={id} inert={!expanded} aria-hidden={!expanded} className={`grid overflow-hidden transition-[grid-template-rows,opacity] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${expanded ? "grid-rows-[1fr] opacity-100 duration-250" : "grid-rows-[0fr] opacity-0 duration-150"}`}>
        <div className="min-h-0">
          <dl className="m-3 mt-0 rounded-xl bg-muted/50 px-3 py-1.5">
            {facts.map(fact => <div key={fact.id} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] gap-3 py-1.5 text-xs"><dt className="break-words text-muted-foreground">{fact.label}</dt><dd className="break-words text-right font-mono tabular-nums">{fact.value}</dd></div>)}
          </dl>
        </div>
      </div>
    </section>
  );
}
