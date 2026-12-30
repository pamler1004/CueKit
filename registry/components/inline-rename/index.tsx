"use client";

import * as React from "react";
import { Check, Pencil, X } from "lucide-react";

const defaults = { edit: "Rename", field: "Name", save: "Save name", cancel: "Cancel rename", empty: "Enter a name" };
export type InlineRenameLabels = typeof defaults;

export function InlineRename({ value, defaultValue = "", onValueChange, maxLength = 100, labels }: {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  maxLength?: number;
  labels?: Partial<InlineRenameLabels>;
}) {
  const [local, setLocal] = React.useState(defaultValue);
  const name = value ?? local;
  const [draft, setDraft] = React.useState<string | null>(null);
  const [invalid, setInvalid] = React.useState(false);
  const input = React.useRef<HTMLInputElement>(null);
  const button = React.useRef<HTMLButtonElement>(null);
  const restore = React.useRef(false);
  const error = React.useId();
  const text = { ...defaults, ...labels };
  const editing = draft !== null;
  const props = "grid size-8 shrink-0 place-items-center rounded-lg hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.96]";

  React.useLayoutEffect(() => {
    if (editing) input.current?.select();
    else if (restore.current) {
      restore.current = false;
      button.current?.focus();
    }
  }, [editing]);

  function endEditing() {
    setDraft(null);
    setInvalid(false);
    restore.current = true;
  }

  return (
    <div className="w-full min-w-0 rounded-2xl bg-card p-2.5 ring-1 ring-inset ring-foreground/[0.06]">
      {editing ? (
        <form className="flex flex-wrap items-center gap-1.5" onSubmit={event => {
          event.preventDefault();
          const next = draft.trim();
          if (!next) {
            setInvalid(true);
            input.current?.focus();
            return;
          }
          if (next !== name) {
            if (value === undefined) setLocal(next);
            onValueChange?.(next);
          }
          endEditing();
        }} onKeyDown={event => {
          if (event.key === "Escape" && !event.nativeEvent.isComposing) {
            event.stopPropagation();
            endEditing();
          }
        }}>
          <input ref={input} maxLength={maxLength} aria-label={text.field} aria-invalid={invalid || undefined} aria-describedby={invalid ? error : undefined} value={draft} onChange={event => { setDraft(event.target.value); setInvalid(false); }} className="min-h-8 min-w-0 flex-1 rounded-lg bg-muted px-2.5 text-sm font-medium focus-visible:ring-2 focus-visible:ring-ring" />
          <button type="submit" aria-label={text.save} className={props}><Check aria-hidden="true" className="size-4" /></button>
          <button type="button" aria-label={text.cancel} className={props} onClick={endEditing}><X aria-hidden="true" className="size-4" /></button>
          {invalid && <p role="alert" id={error} className="w-full px-2 text-xs text-rose-600 dark:text-rose-400">{text.empty}</p>}
        </form>
      ) : (
        <button ref={button} type="button" onClick={() => setDraft(name)} aria-label={`${text.edit}: ${name}`} className="group flex min-h-8 w-full items-center justify-between gap-3 rounded-lg px-2.5 text-left text-sm font-medium hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring">
          <span className="min-w-0 break-words">{name || text.edit}</span>
          <Pencil aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground transition-colors group-hover:text-foreground motion-reduce:transition-none" />
        </button>
      )}
    </div>
  );
}
