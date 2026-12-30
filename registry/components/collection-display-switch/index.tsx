"use client";

import * as React from "react";
import { Grid2X2, LayoutList, Rows3 } from "lucide-react";
import { motion } from "motion/react";

const layouts = { grid: Grid2X2, list: LayoutList, compact: Rows3 };
export type DisplayLayout = keyof typeof layouts;

export interface DisplayItem {
  id: string;
  label: string;
  detail?: string;
  icon?: React.ReactNode;
}

const reducedMotion = "(prefers-reduced-motion: reduce)";

function subscribeToMotionPreference(notify: () => void) {
  const query = window.matchMedia(reducedMotion);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
}

function readMotionPreference() {
  return window.matchMedia(reducedMotion).matches;
}
const defaults = { group: "Collection layout", grid: "Grid", list: "List", compact: "Compact" };
export type CollectionDisplayLabels = typeof defaults;

export function CollectionDisplaySwitch({ value, defaultValue = "grid", onValueChange, labels, items }: {
  value?: DisplayLayout;
  defaultValue?: DisplayLayout;
  onValueChange?: (value: DisplayLayout) => void;
  labels?: Partial<CollectionDisplayLabels>;
  items?: readonly DisplayItem[];
}) {
  const [local, setLocal] = React.useState(defaultValue);
  const selected = value ?? local;
  const reduce = React.useSyncExternalStore(subscribeToMotionPreference, readMotionPreference, () => true);
  const motionTransition = reduce ? { duration: 0 } : { type: "spring" as const, stiffness: 445, damping: 34 };
  const name = React.useId();
  const text = { ...defaults, ...labels };
  const choices = Object.keys(layouts) as DisplayLayout[];
  return (
    <div className="min-w-0 space-y-2.5">
      <fieldset className="relative isolate inline-grid max-w-full grid-cols-3 rounded-xl bg-muted p-1">
        <legend className="sr-only">{text.group}</legend>
        <span aria-hidden="true" className="pointer-events-none absolute inset-y-1 left-1 w-[calc((100%-0.5rem)/3)] rounded-lg bg-card shadow-sm ring-1 ring-inset ring-foreground/[0.07] transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none" style={{ transform: `translateX(${choices.indexOf(selected) * 100}%)` }} />
        {choices.map(layout => {
          const Icon = layouts[layout];
          return (
            <label key={layout} className="relative min-w-0 cursor-pointer">
              <input className="peer sr-only" type="radio" name={name} value={layout} checked={selected === layout} onChange={() => {
                if (value === undefined) setLocal(layout);
                onValueChange?.(layout);
              }} />
              <span className="flex min-h-8 items-center justify-center gap-1.5 rounded-lg px-2 text-[13px] text-muted-foreground peer-checked:text-foreground peer-focus-visible:ring-2 peer-focus-visible:ring-ring sm:px-3.5">
                <Icon aria-hidden="true" className="size-3.5 shrink-0" /><span className="min-w-0 break-words">{text[layout]}</span>
              </span>
            </label>
          );
        })}
      </fieldset>
      {items && (
        <ul className={`grid gap-1.5 ${selected === "grid" ? "grid-cols-[repeat(auto-fit,minmax(min(100%,5.5rem),1fr))]" : "grid-cols-1"}`}>
          {items.map(item => (
            <motion.li key={item.id} layout={reduce ? false : "position"} transition={motionTransition} className={`flex min-w-0 gap-1.5 rounded-xl bg-card ring-1 ring-inset ring-foreground/[0.06] ${selected === "grid" ? "flex-col items-start p-2.5" : selected === "compact" ? "items-center px-2.5 py-1.5" : "items-center px-2.5 py-2.5"}`}>
              {item.icon && <span aria-hidden="true" className={`grid shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground ${selected === "grid" ? "h-12 w-full" : selected === "compact" ? "size-6" : "size-8"}`}>{item.icon}</span>}
              <span className="min-w-0 flex-1 break-words text-xs font-medium">{item.label}</span>
              {item.detail && <span className="min-w-0 break-words font-mono text-[10px] text-muted-foreground">{item.detail}</span>}
            </motion.li>
          ))}
        </ul>
      )}
    </div>
  );
}
