"use client";

import * as React from "react";
import { Eye, EyeOff } from "lucide-react";

const defaults = { show: "Reveal value", hide: "Hide value", hidden: "Value hidden" };
export type DataRedactionLabels = typeof defaults;

export function DataRedactionToggle({ label, value, revealed, defaultRevealed = false, onRevealedChange, labels }: {
  label: string;
  value: string;
  revealed?: boolean;
  defaultRevealed?: boolean;
  onRevealedChange?: (revealed: boolean) => void;
  labels?: Partial<DataRedactionLabels>;
}) {
  const [local, setLocal] = React.useState(defaultRevealed);
  const visible = revealed ?? local;
  const text = { ...defaults, ...labels };
  const id = React.useId();
  return (
    <div className="flex w-full min-w-0 items-center gap-3 rounded-2xl bg-card p-3.5 ring-1 ring-inset ring-foreground/[0.06]" onKeyDown={event => {
      if (visible && event.key === "Escape" && !event.nativeEvent.isComposing) {
        event.stopPropagation();
        if (revealed === undefined) setLocal(false);
        onRevealedChange?.(false);
      }
    }}>
      <div className="min-w-0 flex-1 space-y-1"><p className="break-words text-xs font-medium text-muted-foreground">{label}</p>
        <div id={id} className="min-h-5 break-all font-mono text-[13px] tabular-nums">
          {visible ? <span>{value}</span> : <><span className="sr-only">{text.hidden}</span><span aria-hidden="true" className="inline-flex items-center gap-1 rounded-md bg-muted px-1.5 py-1">{Array.from({ length: 7 }, (_, index) => <span key={index} className="size-1.5 rounded-sm bg-foreground/35" />)}</span></>}
        </div>
      </div>
      <button type="button" aria-label={visible ? text.hide : text.show} aria-expanded={visible} aria-controls={id} onClick={() => {
        if (revealed === undefined) setLocal(!visible);
        onRevealedChange?.(!visible);
      }} className="grid size-8 shrink-0 place-items-center rounded-lg bg-muted/65 hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.96]">
        {visible ? <EyeOff aria-hidden="true" className="size-4" /> : <Eye aria-hidden="true" className="size-4" />}
      </button>
    </div>
  );
}
