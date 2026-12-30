"use client";

import * as React from "react";
import { Braces } from "lucide-react";

export interface PromptVariable {
  key: string;
  label: string;
  placeholder?: string;
  required?: boolean;
}

const defaults = { title: "Prompt variables", apply: "Apply variables" };
export type PromptVariableLabels = typeof defaults;

export function PromptVariableForm({ fields, value, defaultValue = {}, onValueChange, onApply, labels }: {
  fields: readonly PromptVariable[];
  value?: Readonly<Record<string, string>>;
  defaultValue?: Record<string, string>;
  onValueChange?: (value: Record<string, string>) => void;
  onApply: (value: Record<string, string>) => void;
  labels?: Partial<PromptVariableLabels>;
}) {
  const [local, setLocal] = React.useState(defaultValue);
  const current = value ?? local;
  const text = { ...defaults, ...labels };
  return (
    <form className="w-full min-w-0 space-y-3 rounded-2xl bg-card p-4 ring-1 ring-inset ring-foreground/[0.06]" onSubmit={event => {
      event.preventDefault();
      onApply(Object.fromEntries(fields.map(field => [field.key, Object.hasOwn(current, field.key) ? current[field.key] : ""])));
    }}>
      <h3 className="flex items-center gap-2 text-sm font-semibold"><Braces aria-hidden="true" className="size-4" />{text.title}</h3>
      {fields.map(field => (
        <label key={field.key} className="grid gap-1 text-xs text-muted-foreground">
          <span className="flex flex-wrap items-baseline justify-between gap-x-2"><span>{field.label}</span><code className="break-all font-mono">{`{{${field.key}}}`}</code></span>
          <input value={Object.hasOwn(current, field.key) ? current[field.key] : ""} required={field.required} placeholder={field.placeholder} onChange={event => {
            const next = { ...current, [field.key]: event.target.value };
            if (value === undefined) setLocal(next);
            onValueChange?.(next);
          }} className="min-h-8 w-full min-w-0 rounded-lg bg-muted/65 px-2.5 text-[13px] text-foreground placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring" />
        </label>
      ))}
      <button type="submit" className="min-h-8 rounded-full bg-foreground px-3.5 text-[13px] text-background focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.96]">{text.apply}</button>
    </form>
  );
}
