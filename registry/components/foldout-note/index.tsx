"use client";

import * as React from "react";
import { CornerDownRight, Minus, Plus } from "lucide-react";

export function FoldoutNote({ title, excerpt, children, open, defaultOpen = false, onOpenChange }: {
  title: string;
  excerpt: string;
  children: React.ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  const [local, setLocal] = React.useState(defaultOpen);
  const expanded = open ?? local;
  const id = React.useId();
  const trigger = React.useRef<HTMLButtonElement>(null);
  const Glyph = expanded ? Minus : Plus;
  function toggle() {
    if (open === undefined) setLocal(!expanded);
    onOpenChange?.(!expanded);
  }

  return (
    <article className="relative w-full min-w-0 rounded-2xl bg-card text-foreground ring-1 ring-inset ring-foreground/[0.07]" onKeyDown={event => {
      if (expanded && event.key === "Escape" && !event.nativeEvent.isComposing) {
        event.stopPropagation();
        toggle();
        trigger.current?.focus();
      }
    }}>
      <button ref={trigger} type="button" aria-expanded={expanded} aria-controls={id} onClick={toggle} className="flex w-full items-start gap-3 rounded-2xl px-4 py-3 text-left hover:bg-muted/45 focus-visible:ring-2 focus-visible:ring-ring">
        <span className="min-w-0 flex-1 space-y-1 break-words"><span className="block text-sm font-semibold">{title}</span><span className="block text-xs text-muted-foreground">{excerpt}</span></span>
        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-muted/65"><Glyph aria-hidden="true" className="size-4" /></span>
      </button>
      <div id={id} inert={!expanded} aria-hidden={!expanded} className={`grid transition-[grid-template-rows] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${expanded ? "grid-rows-[1fr] duration-250" : "grid-rows-[0fr] duration-150"}`}>
        <div className="min-h-0 overflow-hidden">
          <div className={`mx-3 mb-3 flex origin-top items-start gap-2 rounded-xl bg-muted/55 p-3 text-[13px] shadow-[inset_0_2px_3px_rgba(0,0,0,0.04)] leading-relaxed transition-[transform,opacity] duration-200 motion-reduce:transform-none motion-reduce:transition-none ${expanded ? "translate-y-0 opacity-100" : "-translate-y-2 opacity-0"}`}>
            <CornerDownRight aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" /><div className="min-w-0 break-words">{children}</div>
          </div>
        </div>
      </div>
    </article>
  );
}
