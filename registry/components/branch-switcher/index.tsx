"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, ChevronLeft, ChevronRight, GitBranch, History, RotateCcw } from "lucide-react";

export interface ResponseBranch {
  id: string;
  summary: string;
  text: string;
  model: string;
  timestamp: string;
  tokens: number;
}

const copy = {
  zh: {
    previous: "上一分支", next: "下一分支", history: "分支历史", create: "重新生成新分支",
    pending: "生成中", error: "生成失败，请重试", label: "回答分支", empty: "暂无回答", tokens: "Tokens",
  },
  en: {
    previous: "Previous branch", next: "Next branch", history: "Branch history", create: "New Branch",
    pending: "Generating", error: "Generation failed. Try again.", label: "Response branches", empty: "No responses yet", tokens: "tokens",
  },
};

export interface BranchSwitcherProps {
  branches?: ResponseBranch[];
  defaultBranches?: ResponseBranch[];
  onBranchesChange?: (branches: ResponseBranch[]) => void;
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  onGenerate?: (current: ResponseBranch | undefined, signal: AbortSignal) => ResponseBranch | Promise<ResponseBranch>;
  locale?: "zh" | "en";
  labels?: Partial<typeof copy.en>;
  className?: string;
}

const spring = { type: "spring", stiffness: 440, damping: 33 } as const;
const press = "cursor-pointer rounded-lg transition-[scale,background-color] duration-150 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-35 motion-safe:active:scale-[0.96]";
const icon = `${press} grid size-7 shrink-0 place-items-center`;
const slide = {
  enter: (direction: number) => ({ x: direction * 14, opacity: 0 }),
  visible: { x: 0, opacity: 1 },
  exit: (direction: number) => ({ x: direction * -10, opacity: 0, transition: { duration: 0.15 } }),
};

export function BranchSwitcher(props: BranchSwitcherProps) {
  const { locale = "zh", className = "", onGenerate } = props;
  const labels = { ...copy[locale], ...props.labels };
  const [local, setLocal] = React.useState(props.defaultBranches ?? []);
  const branches = props.branches ?? local;
  const [selected, setSelected] = React.useState(props.defaultValue);
  const index = Math.max(0, branches.findIndex(branch => branch.id === (props.value ?? selected)));
  const current = branches[index];
  const [open, setOpen] = React.useState(false);
  const [cursor, setCursor] = React.useState(index);
  const [height, setHeight] = React.useState<number>();
  const [status, setStatus] = React.useState<"idle" | "pending" | "error">("idle");
  const reduced = useReducedMotion();
  const previous = React.useRef(index);
  const direction = reduced ? 0 : index < previous.current ? -1 : 1;
  const content = React.useRef<HTMLDivElement>(null);
  const trigger = React.useRef<HTMLButtonElement>(null);
  const request = React.useRef<AbortController | null>(null);
  const latest = React.useRef(branches);
  const id = React.useId();
  const active = Math.min(cursor, branches.length - 1);

  React.useLayoutEffect(() => {
    previous.current = index;
    latest.current = branches;
    if (!branches.length) setOpen(false);
  }, [index, branches]);

  React.useLayoutEffect(() => {
    const node = content.current!;
    const measure = () => setHeight(node.offsetHeight);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [current?.id]);

  React.useEffect(() => () => request.current?.abort(), []);

  React.useLayoutEffect(() => {
    if (open) {
      const list = document.getElementById(id);
      list?.focus({ preventScroll: true });
      const item = document.getElementById(`${id}-${active}`);
      if (list && item) {
        if (item.offsetTop < list.scrollTop) list.scrollTop = item.offsetTop;
        const bottom = item.offsetTop + item.offsetHeight;
        if (bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight;
      }
    }
  }, [open, id, active]);

  function choose(branch: ResponseBranch) {
    if (props.value === undefined) setSelected(branch.id);
    props.onValueChange?.(branch.id);
    if (open) {
      setOpen(false);
      trigger.current?.focus();
    }
  }

  async function generate() {
    if (!onGenerate || status === "pending") return;
    const controller = new AbortController();
    request.current = controller;
    setStatus("pending");
    try {
      const branch = await onGenerate(current, controller.signal);
      if (controller.signal.aborted) return;
      if (latest.current.some(item => item.id === branch.id)) {
        setStatus("error");
        return;
      }
      const next = [...latest.current, branch];
      if (props.branches === undefined) setLocal(next);
      props.onBranchesChange?.(next);
      choose(branch);
      setStatus("idle");
    } catch {
      if (!controller.signal.aborted) setStatus("error");
    }
  }

  return (
    <div role="group" aria-label={labels.label} tabIndex={0}
      onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}
      onKeyDown={event => {
        if (event.key === "Escape" && open) { setOpen(false); trigger.current?.focus(); return; }
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          const next = branches[index + (event.key === "ArrowLeft" ? -1 : 1)];
          if (next) choose(next);
        }
      }}
      className={`@container relative w-full min-w-0 max-w-xl rounded-2xl bg-card p-4 text-foreground shadow-sm ring-1 ring-inset ring-foreground/[0.06] focus-visible:ring-2 focus-visible:ring-ring ${className}`}>
      <header className="flex h-7 items-center gap-2 font-mono text-[11px] tabular-nums text-muted-foreground">
        <GitBranch className="size-4 shrink-0" />
        <span className="truncate text-xs font-medium text-foreground">{current?.model}</span>
        {current && <>
          <span className="ml-auto shrink-0">{current.timestamp}</span>
          <span className="shrink-0 @max-[230px]:hidden">· {current.tokens} {labels.tokens}</span>
        </>}
      </header>
      <motion.div aria-live="polite" aria-atomic="true" initial={false} animate={{ height: height ?? "auto" }}
        transition={reduced ? { duration: 0 } : spring} className="relative my-3 overflow-hidden">
        <AnimatePresence initial={false} mode="popLayout" custom={direction}>
          <motion.div key={current?.id ?? "empty"} ref={content} custom={direction} variants={slide}
            initial={reduced ? false : "enter"} animate="visible" exit={reduced ? undefined : "exit"}
            transition={reduced ? { duration: 0 } : { ...spring, opacity: { duration: 0.23 } }}
            className="max-h-40 w-full overflow-y-auto text-sm leading-6 whitespace-pre-wrap [overflow-wrap:anywhere]">
            {current?.text ?? labels.empty}
          </motion.div>
        </AnimatePresence>
      </motion.div>
      <footer className="flex flex-wrap items-center gap-1 border-t border-border/70 pt-2.5">
        <div className="inline-flex items-center rounded-full bg-muted/50 p-0.5">
          <button type="button" className={icon} aria-label={labels.previous} title={labels.previous}
            disabled={index === 0} onClick={() => choose(branches[index - 1])}><ChevronLeft className="size-4" /></button>
          <output className="min-w-10 text-center font-mono text-[11px] tabular-nums">{current ? index + 1 : 0} / {branches.length}</output>
          <button type="button" className={icon} aria-label={labels.next} title={labels.next}
            disabled={index >= branches.length - 1} onClick={() => choose(branches[index + 1])}><ChevronRight className="size-4" /></button>
        </div>
        <button type="button" ref={trigger} aria-expanded={open} aria-haspopup="listbox" aria-controls={open ? id : undefined}
          aria-label={labels.history} title={labels.history} disabled={!current} className={icon}
          onClick={() => { setCursor(index); setOpen(!open); }}>
          <History className="size-4" />
        </button>
        {onGenerate && <button type="button" aria-label={status === "pending" ? labels.pending : labels.create} title={labels.create}
          aria-busy={status === "pending"} aria-disabled={status === "pending"} onClick={generate}
          className={`${press} ml-auto inline-flex h-8 items-center justify-center gap-1.5 px-3.5 text-[13px] @max-[288px]:w-8 @max-[288px]:px-0`}>
          <RotateCcw className={`size-3.5 ${status === "pending" ? "motion-safe:animate-spin" : ""}`} />
          <span className="@max-[288px]:hidden">{status === "pending" ? labels.pending : labels.create}</span>
        </button>}
      </footer>
      {status === "error" && <p role="alert" className="mt-2 text-xs text-muted-foreground">{labels.error}</p>}
      <AnimatePresence>
        {open && current && <motion.div id={id} role="listbox" aria-label={labels.history} tabIndex={-1}
          aria-activedescendant={`${id}-${active}`} initial={reduced ? false : { y: 5, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0, transition: { duration: reduced ? 0 : 0.15 } }} transition={spring}
          onMouseDown={event => event.preventDefault()}
          onBlur={event => { if (event.relatedTarget !== trigger.current) setOpen(false); }}
          onKeyDown={event => {
            if (event.key === "ArrowUp" || event.key === "ArrowDown") {
              event.preventDefault();
              setCursor((active + (event.key === "ArrowDown" ? 1 : -1) + branches.length) % branches.length);
            } else if (event.key === "Enter" || event.key === " ") {
              event.preventDefault(); choose(branches[active]);
            } else if (event.key === "Tab") setOpen(false);
          }}
          className="absolute bottom-14 left-3 z-10 max-h-[min(11rem,calc(100%-4rem))] w-[min(19rem,calc(100%-1.5rem))] overflow-y-auto rounded-xl bg-background p-1 shadow-lg ring-1 ring-foreground/[0.06] focus-visible:ring-2 focus-visible:ring-ring">
          {branches.map((item, i) => <div key={item.id} role="option" id={`${id}-${i}`} aria-selected={i === index}
            onPointerMove={event => { if (event.pointerType === "mouse") setCursor(i); }} onClick={() => choose(item)}
            className={`${press} flex h-9 items-center gap-2 px-2.5 text-[13px] ${active === i ? "bg-muted" : ""}`}>
            <span className="font-mono text-[11px] tabular-nums text-muted-foreground">{String(i + 1).padStart(2, "0")}</span>
            <span className="truncate">{item.summary}</span>
            {i === index && <Check className="ml-auto size-3.5 shrink-0" />}
          </div>)}
        </motion.div>}
      </AnimatePresence>
    </div>
  );
}
