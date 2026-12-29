"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { AtSign, ChevronDown, CornerDownLeft, FileCode2, FileText, Plus, X } from "lucide-react";

export interface MentionItem {
  id: string;
  name: string;
  tokens: number;
  kind?: "file" | "doc";
  file?: File;
}

export interface MentionPayload {
  prompt: string;
  context: MentionItem[];
  model: string;
}

const copy = {
  zh: {
    placeholder: "输入提示词，按 @ 引用文件或文档", mention: "引用文件或文档", attach: "添加文件",
    remove: "移除", model: "选择模型", send: "发送", budget: "预计上下文用量", empty: "没有匹配的文件",
    files: "上下文文件", exceeded: "超出上下文上限",
  },
  en: {
    placeholder: "Write a prompt or type @ to reference a file", mention: "Mention a file or document", attach: "Attach files",
    remove: "Remove", model: "Choose model", send: "Send", budget: "Estimated context usage", empty: "No matching files",
    files: "Context files", exceeded: "Context limit exceeded",
  },
};

export interface MentionPromptEditorProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  items: MentionItem[];
  context?: MentionItem[];
  defaultContext?: MentionItem[];
  onContextChange?: (items: MentionItem[]) => void;
  model?: string;
  defaultModel?: string;
  models?: string[];
  onModelChange?: (model: string) => void;
  tokenLimit?: number;
  onSubmit?: (payload: MentionPayload) => void;
  locale?: "zh" | "en";
  labels?: Partial<typeof copy.en>;
  className?: string;
}

const defaults = ["Opus 5.5", "Gemini 4", "GPT-5"];
const press = "cursor-pointer transition-[scale,background-color] duration-150 motion-safe:active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
const icon = `${press} grid size-8 shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground`;
const spring = { type: "spring", stiffness: 440, damping: 33 } as const;

function useField<T>(controlled: T | undefined, initial: T, onChange?: (value: T) => void) {
  const [local, setLocal] = React.useState(initial);
  return [controlled ?? local, (next: T) => {
    if (controlled === undefined) setLocal(next);
    onChange?.(next);
  }] as const;
}

function queryAt(text: string, caret: number) {
  const found = text.slice(0, caret).match(/(?:^|[^\w@])@([^\s@]*)$/u);
  if (!found) return null;
  const rest = text.slice(caret).match(/^[\w./-]+/)?.[0] ?? "";
  return { start: caret - found[1].length - 1, end: caret + rest.length, query: found[1].toLowerCase() };
}

function formatTokens(count: number) {
  return count >= 1000 ? `${Number((count / 1000).toFixed(1))}k` : String(count);
}

// Keep the native textarea responsible for caret movement, selection, IME and undo.
// The mirror paints backgrounds only, with identical glyph metrics and scroll offsets.
function highlights(text: string, items: MentionItem[]) {
  const names = items.map(item => item.name).filter(Boolean).sort((a, b) => b.length - a.length);
  const spans: React.ReactNode[] = [];
  let last = 0;
  for (let i = text.indexOf("@"); i >= 0; i = text.indexOf("@", i + 1)) {
    if (i < last || /[\w@]/.test(text[i - 1] ?? "")) continue;
    const name = names.find(n => text.startsWith(n, i + 1) && !/[\w-]/.test(text[i + n.length + 1] ?? ""));
    if (!name) continue;
    spans.push(text.slice(last, i));
    last = i + 1 + name.length;
    spans.push(<span key={i} className="rounded-md bg-foreground/[0.09] py-0.5 box-decoration-clone ring-1 ring-foreground/[0.06]">{text.slice(i, last)}</span>);
  }
  spans.push(text.slice(last), "\u200b");
  return spans;
}

export function MentionPromptEditor(props: MentionPromptEditorProps) {
  const { items, models = defaults, tokenLimit = 200000, locale = "zh", className = "" } = props;
  const labels = { ...copy[locale], ...props.labels };
  const [value, setValue] = useField(props.value, props.defaultValue ?? "", props.onValueChange);
  const [context, setContext] = useField(props.context, props.defaultContext ?? [], props.onContextChange);
  const [model, setModel] = useField(props.model, props.defaultModel ?? models[0] ?? "", props.onModelChange);
  const [menu, setMenu] = React.useState<ReturnType<typeof queryAt>>(null);
  const [cursor, setCursor] = React.useState(0);
  const textarea = React.useRef<HTMLTextAreaElement>(null);
  const mirror = React.useRef<HTMLDivElement>(null);
  const picker = React.useRef<HTMLInputElement>(null);
  const sequence = React.useRef(0);
  const pendingCaret = React.useRef<number | null>(null);
  const id = React.useId();
  const reduced = useReducedMotion();
  const choices = React.useMemo(() => Array.from(new Map([...items, ...context].map(item => [item.id, item])).values()), [items, context]);
  const options = menu ? choices.filter(item => item.name.toLowerCase().includes(menu.query)) : [];
  const active = Math.min(cursor, options.length - 1);
  const used = context.reduce((sum, item) => sum + item.tokens, 0) + Math.ceil(value.length / 4);
  const over = used > tokenLimit;

  function syncScroll() {
    if (mirror.current && textarea.current) mirror.current.scrollTop = textarea.current.scrollTop;
  }

  React.useLayoutEffect(() => {
    if (pendingCaret.current !== null) {
      textarea.current?.setSelectionRange(pendingCaret.current, pendingCaret.current);
      pendingCaret.current = null;
    }
    syncScroll();
  }, [value, menu]);

  React.useLayoutEffect(() => {
    if (!menu || active < 0) return;
    const list = document.getElementById(id);
    const item = document.getElementById(`${id}-${active}`);
    if (!list || !item) return;
    if (item.offsetTop < list.scrollTop) list.scrollTop = item.offsetTop;
    const bottom = item.offsetTop + item.offsetHeight;
    if (list.clientHeight > 36 && bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight;
  }, [menu, active, id]);

  function insert(item: MentionItem) {
    if (!menu) return;
    const before = value.slice(0, menu.start);
    const prefix = before && /\w$/.test(before) ? " " : "";
    const next = `${before}${prefix}@${item.name} `;
    pendingCaret.current = next.length;
    setValue(next + value.slice(menu.end).replace(/^ /, ""));
    if (!context.some(file => file.id === item.id)) setContext([...context, item]);
    setMenu(null);
    textarea.current?.focus();
  }

  function submit() {
    if (!value.trim() || over) return;
    props.onSubmit?.({ prompt: value.trim(), context, model });
    setMenu(null);
    setValue("");
  }

  const textStyle = "absolute inset-0 m-0 size-full resize-none overflow-y-auto whitespace-pre-wrap rounded-lg border-0 p-1 font-mono text-[13px] leading-6 tabular-nums [overflow-wrap:anywhere] [scrollbar-width:none]";
  return (
    <div className={`@container relative w-full min-w-0 max-w-xl rounded-2xl bg-card p-3 text-foreground shadow-sm ring-1 ring-inset ring-foreground/[0.06] focus-within:ring-foreground/20 ${className}`}>
      <input ref={picker} type="file" hidden multiple aria-label={labels.attach} onChange={event => {
        const files = Array.from(event.currentTarget.files ?? [], file => ({
          id: `${id}-file-${++sequence.current}`, name: file.name, tokens: Math.ceil(file.size / 4), file,
        }));
        if (files.length) setContext([...context, ...files]);
        event.currentTarget.value = "";
      }} />
      <div className="flex h-9 items-center gap-2">
        <div role="group" aria-label={labels.files} className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto p-0.5 [scrollbar-width:none]">
          <AnimatePresence initial={false}>
            {context.map(item => {
              const Icon = item.kind === "doc" ? FileText : FileCode2;
              return <motion.span key={item.id} initial={reduced ? false : { y: 4, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }} transition={spring}
                exit={{ opacity: 0, transition: { duration: reduced ? 0 : 0.15 } }}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-muted/70 pl-2 text-xs">
                <Icon className="size-3.5 text-muted-foreground" />
                <span title={item.name} className="max-w-28 truncate font-mono tabular-nums @max-[300px]:max-w-16">{item.name}</span>
                <button type="button" className={`${press} grid size-7 place-items-center rounded-lg text-muted-foreground hover:text-foreground`}
                  aria-label={`${labels.remove} ${item.name}`} onClick={() => setContext(context.filter(file => file.id !== item.id))}>
                  <X className="size-3" />
                </button>
              </motion.span>;
            })}
          </AnimatePresence>
          {!context.length && <span className="truncate text-xs text-muted-foreground">{labels.files}</span>}
        </div>
        <output title={`${labels.budget} · ${used} / ${tokenLimit}`} aria-label={over ? labels.exceeded : labels.budget}
          className={`shrink-0 font-mono text-[11px] tabular-nums ${over ? "rounded-md bg-rose-500/10 px-1 text-rose-600 dark:text-rose-400" : "text-muted-foreground"}`}>
          {formatTokens(used)} / {formatTokens(tokenLimit)}
        </output>
      </div>
      <div className="relative my-2 h-24">
        <div ref={mirror} aria-hidden="true" className={`${textStyle} pointer-events-none text-transparent`}>{highlights(value, choices)}</div>
        <textarea ref={textarea} value={value} onScroll={syncScroll} placeholder={labels.placeholder}
          aria-label={labels.placeholder} aria-controls={menu ? id : undefined} aria-autocomplete="list"
          aria-activedescendant={menu && active >= 0 ? `${id}-${active}` : undefined}
          className={`${textStyle} bg-transparent placeholder:text-muted-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring/40`}
          onChange={event => {
            const el = event.currentTarget;
            setValue(el.value);
            setMenu(queryAt(el.value, el.selectionStart));
            setCursor(0);
          }}
          onClick={() => setMenu(null)}
          onBlur={() => setMenu(null)}
          onKeyDown={event => {
            if (event.nativeEvent.isComposing) return;
            if (menu) {
              if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                event.preventDefault();
                if (options.length) setCursor((active + (event.key === "ArrowDown" ? 1 : -1) + options.length) % options.length);
                return;
              }
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                if (active >= 0) insert(options[active]);
                else setMenu(null);
                return;
              }
              if (["Escape", "Tab", "ArrowLeft", "ArrowRight", "Home", "End", "Enter"].includes(event.key)) setMenu(null);
            }
            if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); submit(); }
          }} />
      </div>
      <AnimatePresence>
        {menu && <motion.div id={id} role="listbox" aria-label={labels.mention} initial={reduced ? false : { opacity: 0, height: 0, y: -4 }}
          animate={{ opacity: 1, height: Math.min(2, Math.max(1, options.length)) * 36 + 8, y: 0 }}
          transition={reduced ? { duration: 0 } : spring}
          exit={{ opacity: 0, height: 0, transition: { duration: reduced ? 0 : 0.15 } }}
          onMouseDown={event => event.preventDefault()}
          className="relative z-10 mb-2 w-full overflow-y-auto rounded-xl bg-background p-1 shadow-sm ring-1 ring-foreground/[0.06]">
          {options.map((item, index) => {
            const Icon = item.kind === "doc" ? FileText : FileCode2;
            return <div key={item.id} id={`${id}-${index}`} role="option" aria-selected={active === index}
              onPointerMove={e => { if (e.pointerType === "mouse") setCursor(index); }} onClick={() => insert(item)}
              className={`${press} flex h-9 items-center gap-2 rounded-lg px-2 font-mono text-xs tabular-nums aria-selected:bg-muted`}>
              <Icon className="size-3.5 shrink-0" /><span className="truncate">{item.name}</span>
              <span className="ml-auto text-[11px] text-muted-foreground">{formatTokens(item.tokens)}</span>
            </div>;
          })}
          {!options.length && <div role="option" aria-disabled="true" aria-selected="false" className="p-2 text-xs text-muted-foreground">{labels.empty}</div>}
        </motion.div>}
      </AnimatePresence>
      <div className="flex items-center gap-1">
        <button type="button" className={icon} title={labels.attach} aria-label={labels.attach} onClick={() => picker.current?.click()}><Plus className="size-4" /></button>
        <button type="button" id={`${id}-trigger`} className={icon} title={labels.mention} aria-label={labels.mention}
          aria-expanded={!!menu} aria-haspopup="listbox" aria-controls={menu ? id : undefined}
          onMouseDown={e => e.preventDefault()} onClick={() => {
            const el = textarea.current!;
            const start = el.selectionStart, end = el.selectionEnd;
            setMenu(menu ? null : (start === end && queryAt(value, start)) || { start, end, query: "" });
            setCursor(0);
            el.focus();
          }}>
          <AtSign className="size-4" />
        </button>
        <label className="relative min-w-0 rounded-full bg-muted/60 hover:bg-muted">
          <select className={`${press} h-8 max-w-full appearance-none rounded-full bg-transparent pr-7 pl-3 font-mono text-xs tabular-nums`}
            value={model} aria-label={labels.model} onChange={event => setModel(event.target.value)}>
            {models.map(name => <option key={name} className="bg-card text-foreground">{name}</option>)}
          </select>
          <ChevronDown className="pointer-events-none absolute top-2.5 right-2.5 size-3" />
        </label>
        <button type="button" aria-label={labels.send} disabled={!value.trim() || over} onClick={submit}
          className={`${press} ml-auto flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-full bg-foreground px-3.5 text-[13px] text-background disabled:cursor-not-allowed disabled:opacity-40 @max-[270px]:w-8 @max-[270px]:px-0`}>
          <span className="@max-[270px]:hidden">{labels.send}</span><CornerDownLeft className="size-3.5" />
        </button>
      </div>
    </div>
  );
}
