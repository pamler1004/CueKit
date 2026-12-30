"use client";

import * as React from "react";
import { Keyboard, X } from "lucide-react";

export interface ShortcutBinding {
  code: string;
  key: string;
  modifiers: readonly ("Ctrl" | "Alt" | "Shift" | "Meta")[];
}

const defaults = { label: "Keyboard shortcut", record: "Record shortcut", listening: "Press a shortcut, or Escape to cancel", empty: "Unassigned", clear: "Clear shortcut", invalid: "Use Ctrl, Alt or Meta with a key" };
export type ShortcutRecorderLabels = typeof defaults;
const modifierKeys = new Set(["Control", "Alt", "Meta", "Shift", "AltGraph", "CapsLock"]);

export function ShortcutRecorder({ value, defaultValue = null, onValueChange, labels }: {
  value?: ShortcutBinding | null;
  defaultValue?: ShortcutBinding | null;
  onValueChange?: (value: ShortcutBinding | null) => void;
  labels?: Partial<ShortcutRecorderLabels>;
}) {
  const [local, setLocal] = React.useState(defaultValue);
  const [recording, setRecording] = React.useState(false);
  const [invalid, setInvalid] = React.useState(false);
  const active = value === undefined ? local : value;
  const text = { ...defaults, ...labels };
  const hint = React.useId();
  const recordButton = React.useRef<HTMLButtonElement>(null);

  function update(next: ShortcutBinding | null) {
    if (value === undefined) setLocal(next);
    onValueChange?.(next);
  }
  function stopRecording() {
    setInvalid(false);
    setRecording(false);
  }

  return (
    <div className="w-full min-w-0 rounded-2xl bg-card p-3.5 ring-1 ring-inset ring-foreground/[0.06]">
      <p className="mb-2 text-xs font-medium text-muted-foreground">{text.label}</p>
      <div className="flex items-center gap-1.5">
        <button ref={recordButton} type="button" aria-label={text.record} aria-pressed={recording} aria-describedby={recording ? hint : undefined}
          onClick={() => { setInvalid(false); setRecording(!recording); }} onBlur={stopRecording}
          onKeyDown={event => {
            if (!recording || event.key === "Tab" || event.nativeEvent.isComposing) return;
            event.stopPropagation();
            if (event.key === "Escape") {
              event.preventDefault();
              stopRecording();
              return;
            }
            if (modifierKeys.has(event.key)) return;
            event.preventDefault();
            if (event.repeat) return;
            if (!event.ctrlKey && !event.altKey && !event.metaKey) {
              setInvalid(true);
              return;
            }
            const modifiers: ShortcutBinding["modifiers"][number][] = [];
            if (event.ctrlKey) modifiers.push("Ctrl");
            if (event.altKey) modifiers.push("Alt");
            if (event.shiftKey) modifiers.push("Shift");
            if (event.metaKey) modifiers.push("Meta");
            update({ code: event.code, key: event.key === " " ? "Space" : event.key.toUpperCase(), modifiers });
            stopRecording();
          }}
          className="flex min-h-9 min-w-0 flex-1 flex-wrap items-center gap-1 rounded-xl bg-muted/60 px-2.5 py-1 text-left text-xs hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring">
          <Keyboard aria-hidden="true" className="mr-0.5 size-4 shrink-0 text-muted-foreground" />
          {active ? [...active.modifiers, active.key].map((key, i) => <kbd key={i} className="break-all rounded-md bg-card px-1.5 py-0.5 font-mono text-[11px] ring-1 ring-inset ring-foreground/[0.08]">{key}</kbd>) : <span className="text-muted-foreground">{text.empty}</span>}
        </button>
        {active && <button type="button" aria-label={text.clear} onClick={() => { update(null); recordButton.current?.focus(); }} className="grid size-8 shrink-0 place-items-center rounded-lg hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"><X aria-hidden="true" className="size-4" /></button>}
      </div>
      <p id={hint} role="status" className="mt-1.5 min-h-4 text-xs text-muted-foreground">{recording ? (invalid ? text.invalid : text.listening) : ""}</p>
    </div>
  );
}
