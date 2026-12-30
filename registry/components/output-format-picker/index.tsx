"use client";

import * as React from "react";
import { Check, FileCode2 } from "lucide-react";

export interface OutputFormat {
  id: string;
  label: string;
  extension: string;
  sample: string;
  disabled?: boolean;
}

export function OutputFormatPicker({ formats, value, defaultValue, onValueChange, label = "Output format", previewLabel = "Format preview" }: {
  formats: readonly OutputFormat[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  label?: string;
  previewLabel?: string;
}) {
  const [local, setLocal] = React.useState(defaultValue);
  const id = React.useId();
  const selected = formats.find(format => format.id === (value ?? local) && !format.disabled)
    ?? (value === undefined ? formats.find(format => !format.disabled) : undefined);
  return (
    <div className="w-full min-w-0 rounded-2xl bg-card p-3.5 ring-1 ring-inset ring-foreground/[0.06]">
      <fieldset className="flex min-w-0 flex-wrap gap-1.5">
        <legend className="mb-2 flex items-center gap-1.5 text-xs font-medium text-muted-foreground"><FileCode2 aria-hidden="true" className="size-3.5" />{label}</legend>
        {formats.map(format => (
          <label key={format.id} className="max-w-full">
            <input type="radio" name={id} checked={selected?.id === format.id} disabled={format.disabled} onChange={() => {
              if (value === undefined) setLocal(format.id);
              onValueChange?.(format.id);
            }} className="peer sr-only" />
            <span className="flex min-h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-muted/40 px-3.5 py-1 text-[13px] peer-checked:bg-muted peer-checked:ring-1 peer-checked:ring-inset peer-checked:ring-border peer-focus-visible:outline-2 peer-focus-visible:outline-ring peer-disabled:cursor-default peer-disabled:opacity-45">
              <span className="min-w-0 break-words">{format.label}</span><span className="font-mono text-[11px] text-muted-foreground">{format.extension}</span>
              <Check aria-hidden="true" className={`size-3.5 shrink-0 ${selected?.id === format.id ? "opacity-100" : "opacity-0"}`} />
            </span>
          </label>
        ))}
      </fieldset>
      {selected && <pre aria-label={previewLabel} tabIndex={0} className="mt-2.5 max-h-32 overflow-auto rounded-xl bg-muted/45 p-3 font-mono text-xs leading-relaxed tabular-nums focus-visible:ring-2 focus-visible:ring-ring">{selected.sample}</pre>}
    </div>
  );
}
