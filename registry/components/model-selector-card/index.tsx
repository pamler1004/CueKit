"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { BrainCircuit, Check, ChevronDown, Cpu, Gauge } from "lucide-react";

export interface ModelOption {
  id: string;
  name: string;
  tier: string;
  context: string;
  speed: 1 | 2 | 3 | 4;
  intelligence: 1 | 2 | 3 | 4;
  capabilities: string[];
}

const copy = {
  zh: { model: "选择模型", context: "上下文", speed: "速度", intelligence: "智能", empty: "暂无可用模型" },
  en: { model: "Choose model", context: "Context", speed: "Speed", intelligence: "Intelligence", empty: "No models available" },
};
export interface ModelSelectorCardProps {
  models: ModelOption[];
  mode?: "popover" | "panel";
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  locale?: "zh" | "en";
  labels?: Partial<typeof copy.en>;
  className?: string;
}

const press = "cursor-pointer transition-[scale,background-color] duration-150 motion-safe:active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
const spring = { type: "spring", stiffness: 440, damping: 33 } as const;

function Meter({ score, label }: { score: number; label: string }) {
  return <span role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={4} aria-valuenow={score}
    title={`${label} · ${score}/4`} className="inline-flex h-4 items-end justify-center gap-0.5 pb-0.5 font-mono tabular-nums">
    {[1, 2, 3, 4].map(level => <span key={level} style={{ height: 3 + level * 2.5 }}
      className={`w-[3px] rounded-full ${level <= score ? "bg-foreground/80" : "bg-foreground/10"}`} />)}
  </span>;
}

export function ModelSelectorCard(props: ModelSelectorCardProps) {
  const { models, mode = "popover", locale = "zh", className = "" } = props;
  const labels = { ...copy[locale], ...props.labels };
  const [local, setLocal] = React.useState(props.defaultValue ?? models[0]?.id);
  const selected = models.findIndex(model => model.id === (props.value ?? local));
  const current = models[selected];
  const [open, setOpen] = React.useState(false);
  const [cursor, setCursor] = React.useState(Math.max(selected, 0));
  const [focused, setFocused] = React.useState(false);
  const active = Math.min(cursor, models.length - 1);
  const panel = mode === "panel";
  const trigger = React.useRef<HTMLButtonElement>(null);
  const list = React.useRef<HTMLDivElement>(null);
  const id = React.useId();
  const reduced = useReducedMotion();

  React.useEffect(() => {
    setOpen(false);
    setCursor(Math.max(0, selected));
  }, [mode, selected]);
  React.useLayoutEffect(() => {
    if (open && !panel) list.current?.focus({ preventScroll: true });
    if (!focused || active < 0) return;
    const row = document.getElementById(`${id}-${active}`);
    const box = list.current;
    if (!row || !box) return;
    const bounds = box.getBoundingClientRect(), rect = row.getBoundingClientRect();
    if (rect.top < bounds.top) box.scrollTop -= bounds.top - rect.top;
    else if (rect.bottom > bounds.bottom) box.scrollTop += rect.bottom - bounds.bottom;
  }, [active, open, panel, focused, id]);

  function dismiss() {
    setCursor(Math.max(0, selected));
    setOpen(false);
    if (!panel) trigger.current?.focus();
  }
  function choose(index: number) {
    const model = models[index];
    if (!model) return;
    if (props.value === undefined) setLocal(model.id);
    if (selected !== index) props.onValueChange?.(model.id);
    setCursor(index);
    if (!panel) {
      setOpen(false);
      trigger.current?.focus();
    }
  }
  function handleKeys(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") { event.preventDefault(); dismiss(); return; }
    if (!models.length) return;
    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault();
      setCursor((active + (event.key === "ArrowDown" ? 1 : -1) + models.length) % models.length);
    } else if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      setCursor(event.key === "Home" ? 0 : models.length - 1);
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      choose(active);
    }
  }

  const columns = "grid grid-cols-[minmax(0,1fr)_40px_32px_32px_18px] items-center gap-1 @[380px]:grid-cols-[minmax(0,1fr)_56px_44px_44px_20px] @max-[285px]:grid-cols-[minmax(0,1fr)_32px_22px_22px_14px]";
  const card = <motion.div key="comparison" initial={reduced || panel ? false : { y: -5, opacity: 0 }}
    animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0, transition: { duration: reduced ? 0 : 0.15 } }} transition={spring}
    className={`w-full rounded-2xl bg-card p-2 ring-1 ring-inset ring-foreground/[0.06] ${panel ? "shadow-sm" : "absolute top-10 left-0 z-20 shadow-lg"}`}>
    <div aria-hidden="true" className={`${columns} h-8 px-2 text-center text-[11px] text-muted-foreground`}>
      <span className="truncate text-left font-medium">{labels.model}</span>
      <span title={labels.context}><span className="@max-[380px]:hidden">{labels.context}</span><Cpu className="mx-auto size-3.5 @[380px]:hidden" /></span>
      <span title={labels.speed}><Gauge className="mx-auto size-3.5" /></span>
      <span title={labels.intelligence}><BrainCircuit className="mx-auto size-3.5" /></span>
    </div>
    <div id={id} role="listbox" aria-label={labels.model} aria-activedescendant={active >= 0 ? `${id}-${active}` : undefined}
      ref={list} tabIndex={0} onKeyDown={handleKeys} onFocus={() => setFocused(true)}
      onBlur={() => { setFocused(false); setCursor(Math.max(0, selected)); }}
      className="max-h-[232px] overflow-y-auto rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
      {models.map((item, index) => (
        <div role="option" key={item.id} id={`${id}-${index}`} aria-selected={selected === index}
          aria-label={`${item.name}, ${item.tier}, ${item.capabilities.join(", ")}, ${labels.context} ${item.context}, ${labels.speed} ${item.speed}/4, ${labels.intelligence} ${item.intelligence}/4`}
          onMouseDown={event => { event.preventDefault(); list.current?.focus({ preventScroll: true }); }}
          onClick={() => choose(index)}
          className={`${columns} ${press} relative h-[58px] rounded-xl px-2 py-1.5 hover:bg-muted/70 aria-selected:bg-muted ${focused && active === index ? "ring-1 ring-inset ring-foreground/20" : ""}`}>
          <div className="flex min-w-0 items-center gap-1.5">
            <span className="truncate font-mono text-[13px] font-medium tabular-nums" title={item.name}>{item.name}</span>
            <span className="shrink-0 rounded-md bg-foreground/[0.06] px-1.5 py-0.5 text-[10px] text-muted-foreground @max-[325px]:hidden">{item.tier}</span>
          </div>
          <span className="text-center font-mono text-[11px] tabular-nums text-muted-foreground">{item.context}</span>
          <Meter score={item.speed} label={labels.speed} />
          <Meter score={item.intelligence} label={labels.intelligence} />
          {index === selected && <motion.span layoutId={reduced ? undefined : `${id}-detent`} transition={spring}
            className="grid size-4 place-items-center justify-self-center rounded-full bg-foreground text-background">
            <Check className="size-2.5" strokeWidth={3} />
          </motion.span>}
          <div className="col-span-full row-start-2 flex min-w-0 gap-1 overflow-x-auto text-[10px] whitespace-nowrap text-muted-foreground [scrollbar-width:none]" title={item.capabilities.join(" · ")}>
            {item.capabilities.map(capability => <span key={capability} className="shrink-0 rounded-md bg-foreground/[0.045] px-1.5 py-0.5 @max-[380px]:px-1">{capability}</span>)}
          </div>
        </div>
      ))}
      {!models.length && <p className="p-3 text-center text-xs text-muted-foreground">{labels.empty}</p>}
    </div>
  </motion.div>;

  return <div className={`@container relative w-full min-w-0 max-w-lg text-foreground ${className}`}
    onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}>
    {!panel && <button type="button" ref={trigger} aria-label={`${labels.model} · ${current?.name ?? labels.model}`}
      aria-haspopup="listbox" aria-controls={open ? id : undefined} aria-expanded={open}
      onClick={() => { setCursor(Math.max(selected, 0)); setOpen(!open); }}
      onKeyDown={event => {
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
          event.preventDefault();
          setOpen(true);
          setCursor(Math.max(selected, 0));
        } else if (event.key === "Escape") dismiss();
      }}
      className={`${press} inline-flex h-8 max-w-full items-center gap-2 rounded-full bg-card px-3.5 font-mono text-[13px] tabular-nums shadow-sm ring-1 ring-inset ring-foreground/[0.06] hover:bg-muted`}>
      <Cpu className="size-3.5 shrink-0" /><span className="truncate">{current?.name ?? labels.model}</span>
      <ChevronDown className={`size-3.5 shrink-0 motion-safe:transition-transform ${open ? "rotate-180" : ""}`} />
    </button>}
    <AnimatePresence initial={false}>{(panel || open) && card}</AnimatePresence>
  </div>;
}
