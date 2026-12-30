"use client";

import * as React from "react";
import { Check, Minus } from "lucide-react";

export type AnnotationColor = "none" | "amber" | "sky" | "emerald" | "rose";
const swatch = { none: "bg-muted text-foreground", amber: "bg-amber-300 text-amber-950", sky: "bg-sky-300 text-sky-950", emerald: "bg-emerald-300 text-emerald-950", rose: "bg-rose-300 text-rose-950" };
const defaults = { group: "Annotation color", none: "No highlight", amber: "Amber", sky: "Blue", emerald: "Green", rose: "Rose" };
export type AnnotationColorLabels = typeof defaults;

export function AnnotationColorPicker({ value, defaultValue = "none", onValueChange, labels }: {
  value?: AnnotationColor;
  defaultValue?: AnnotationColor;
  onValueChange?: (value: AnnotationColor) => void;
  labels?: Partial<AnnotationColorLabels>;
}) {
  const [local, setLocal] = React.useState(defaultValue);
  const selected = value ?? local;
  const id = React.useId();
  const copy = { ...defaults, ...labels };
  return (
    <fieldset className="inline-flex max-w-full flex-wrap gap-1 rounded-full bg-card p-1.5 ring-1 ring-inset ring-foreground/[0.08]">
      <legend className="sr-only">{copy.group}</legend>
      {(Object.keys(swatch) as AnnotationColor[]).map(color => (
        <label key={color} className="cursor-pointer" title={copy[color]}>
          <input type="radio" name={id} aria-label={copy[color]} checked={selected === color} onChange={() => {
            if (value === undefined) setLocal(color);
            onValueChange?.(color);
          }} className="peer sr-only" />
          <span className={`grid size-8 place-items-center rounded-full ring-1 ring-inset ring-foreground/10 transition-transform peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring motion-safe:active:scale-[0.95] motion-reduce:transition-none ${swatch[color]}`}>
            {selected === color ? <Check aria-hidden="true" className="size-4" /> : color === "none" ? <Minus aria-hidden="true" className="size-4" /> : null}
          </span>
        </label>
      ))}
    </fieldset>
  );
}
