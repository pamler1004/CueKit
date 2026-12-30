"use client";

import * as React from "react";
import { Check } from "lucide-react";

export interface RatingLevel {
  id: string;
  title: string;
  criterion: string;
}

export function ResponseRatingScale({ label, levels, value, defaultValue, onValueChange }: {
  label: string;
  levels: readonly RatingLevel[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
}) {
  const [local, setLocal] = React.useState(defaultValue);
  const name = React.useId();
  const criterionId = React.useId();
  const selected = levels.find(level => level.id === (value ?? local));
  return (
    <fieldset className="w-full min-w-0 rounded-2xl bg-card px-3.5 pb-3.5 ring-1 ring-inset ring-foreground/[0.06]">
      <legend className="max-w-full break-words px-1.5 text-sm font-semibold">{label}</legend>
      <div className="mt-2 flex flex-wrap gap-1.5">{levels.map((level, index) => (
        <label key={level.id} className="min-w-0 max-w-full flex-auto cursor-pointer">
          <input type="radio" name={name} checked={level.id === selected?.id} aria-describedby={level.id === selected?.id ? criterionId : undefined} onChange={() => {
            if (value === undefined) setLocal(level.id);
            onValueChange?.(level.id);
          }} className="peer sr-only" />
          <span className="flex min-h-10 items-center gap-1.5 rounded-lg bg-muted/45 px-2 py-1.5 text-[13px] transition-colors peer-checked:bg-muted peer-checked:ring-1 peer-checked:ring-inset peer-checked:ring-border peer-focus-visible:outline-2 peer-focus-visible:outline-ring motion-reduce:transition-none">
            <span aria-hidden="true" className="font-mono text-[11px] tabular-nums text-muted-foreground">{String(index + 1).padStart(2, "0")}</span><span className="min-w-0 flex-1 break-words">{level.title}</span><Check aria-hidden="true" className={`size-3 shrink-0 ${level.id === selected?.id ? "opacity-100" : "opacity-0"}`} />
          </span>
        </label>
      ))}</div>
      <p id={criterionId} className="mt-2.5 min-h-5 break-words text-xs leading-relaxed text-muted-foreground" aria-live="polite">{selected?.criterion}</p>
    </fieldset>
  );
}
