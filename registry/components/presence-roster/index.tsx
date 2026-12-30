"use client";

import * as React from "react";
import { ChevronDown, Users } from "lucide-react";

export interface PresenceMember {
  id: string;
  name: string;
  initials: string;
  status: "online" | "away" | "offline";
}

const defaults = { title: "Collaborators", online: "Online", away: "Away", offline: "Offline", empty: "No collaborators" };
export type PresenceRosterLabels = typeof defaults;
const tone = { online: "bg-emerald-500", away: "bg-amber-500", offline: "bg-muted-foreground/45" };

export function PresenceRoster({ members, open, defaultOpen = false, onOpenChange, labels }: {
  members: readonly PresenceMember[];
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (value: boolean) => void;
  labels?: Partial<PresenceRosterLabels>;
}) {
  const [local, setLocal] = React.useState(defaultOpen);
  const expanded = open ?? local;
  const id = React.useId();
  const text = { ...defaults, ...labels };
  const sorted = [...members].sort((a, b) => Number(b.status === "online") - Number(a.status === "online"));
  const count = members.filter(member => member.status === "online").length;
  return (
    <section className="w-full min-w-0 rounded-2xl bg-card p-2 ring-1 ring-inset ring-foreground/[0.06]">
      <button type="button" aria-expanded={expanded} aria-controls={id} onClick={() => {
        if (open === undefined) setLocal(!expanded);
        onOpenChange?.(!expanded);
      }} className="flex min-h-10 w-full items-center gap-2.5 rounded-xl px-2.5 text-left hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring">
        <Users aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
        <span className="min-w-0 flex-1 break-words text-[13px] font-medium">{text.title}<span className="ml-1.5 font-mono text-[11px] tabular-nums text-muted-foreground">{count} {text.online}</span></span>
        <span aria-hidden="true" className="isolate hidden -space-x-1.5 min-[340px]:flex">
          {sorted.slice(0, 3).map(member => <span key={member.id} className="grid size-6 place-items-center overflow-hidden rounded-full bg-muted text-[9px] font-semibold ring-2 ring-card">{member.initials}</span>)}
        </span>
        <ChevronDown aria-hidden="true" className={`size-3.5 shrink-0 transition-transform motion-reduce:transition-none ${expanded ? "rotate-180" : ""}`} />
      </button>
      <div id={id} inert={!expanded} aria-hidden={!expanded} className={`grid overflow-hidden transition-[grid-template-rows] ease-out motion-reduce:transition-none ${expanded ? "grid-rows-[1fr] duration-250" : "grid-rows-[0fr] duration-150"}`}>
        <div className="min-h-0">
          {!members.length && <p className="px-3 py-2 text-xs text-muted-foreground">{text.empty}</p>}
          <ul className="space-y-1 px-1">{sorted.map(member => <li key={member.id} className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-lg bg-muted/45 px-2.5 py-1.5 text-xs">
            <span aria-hidden="true" className={`size-1.5 shrink-0 rounded-full ${tone[member.status]}`} /><span className="min-w-0 flex-1 break-words">{member.name}</span><span className="text-muted-foreground">{text[member.status]}</span>
          </li>)}</ul>
        </div>
      </div>
    </section>
  );
}
