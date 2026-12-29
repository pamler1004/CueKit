"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUp, Code2, FileText, Globe, ImageIcon, Paperclip, ScanText, Slash, Sparkles, Square, X, Zap } from "lucide-react";

export type ComposerMode = "fast" | "reason" | "search";

export interface PromptAttachment {
  id: string;
  name: string;
  size?: string;
  file?: File;
}

export interface PromptSubmitPayload {
  prompt: string;
  mode: ComposerMode;
  attachments: PromptAttachment[];
}

const copy = {
  zh: {
    placeholder: "输入问题，或按 / 选择指令", attach: "添加附件", remove: "移除", drop: "松开以添加文件",
    commands: "快捷指令", think: "深入思考", search: "联网搜索", code: "编写代码", summarize: "提炼摘要",
    mode: "推理模式", fast: "快速", reason: "思考", web: "联网", send: "发送", stop: "停止生成",
  },
  en: {
    placeholder: "Ask a question or type / for commands", attach: "Attach files", remove: "Remove", drop: "Drop files to attach",
    commands: "Quick commands", think: "Think deeply", search: "Search the web", code: "Write code", summarize: "Summarize",
    mode: "Response mode", fast: "Fast", reason: "Think", web: "Web", send: "Send", stop: "Stop generating",
  },
};
export type ComposerLabels = Partial<typeof copy.en>;

export interface PromptComposerProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  mode?: ComposerMode;
  defaultMode?: ComposerMode;
  onModeChange?: (mode: ComposerMode) => void;
  locale?: "zh" | "en";
  labels?: ComposerLabels;
  placeholder?: string;
  isGenerating?: boolean;
  attachments?: PromptAttachment[];
  initialAttachments?: PromptAttachment[];
  onAttachmentsChange?: (attachments: PromptAttachment[]) => void;
  onSubmit?: (payload: PromptSubmitPayload) => void;
  onStop?: () => void;
  onAttachClick?: () => PromptAttachment | null | void;
  className?: string;
}

const modes = [
  { id: "fast", label: "fast", icon: Zap },
  { id: "reason", label: "reason", icon: Sparkles },
  { id: "search", label: "web", icon: Globe },
] as const;
const commands = [
  { id: "think", icon: Sparkles }, { id: "search", icon: Globe },
  { id: "code", icon: Code2 }, { id: "summarize", icon: ScanText },
] as const;
const spring = { type: "spring", stiffness: 450, damping: 33 } as const;
const iconButton = "inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full @max-[224px]:size-7 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.96]";

function useField<T>(value: T | undefined, initial: T, onChange?: (value: T) => void) {
  const [local, setLocal] = React.useState(initial);
  return [value ?? local, (next: T) => {
    if (value === undefined) setLocal(next);
    onChange?.(next);
  }] as const;
}

// Only match a slash at a word boundary. URLs and paths must remain ordinary input.
function commandAt(text: string, caret: number) {
  const match = text.slice(0, caret).match(/(?:^|\s)\/(\w*)$/);
  if (!match) return null;
  const query = match[1].toLowerCase();
  const end = caret + (text.slice(caret).match(/^\w+/)?.[0].length ?? 0);
  return { start: caret - query.length - 1, end, query };
}

export function PromptComposer(props: PromptComposerProps) {
  const { locale = "zh", isGenerating = false, onSubmit, onStop, onAttachClick, className = "" } = props;
  const labels = { ...copy[locale], ...props.labels };
  const [value, setValue] = useField(props.value, props.defaultValue ?? "", props.onValueChange);
  const [mode, setMode] = useField<ComposerMode>(props.mode, props.defaultMode ?? "reason", props.onModeChange);
  const [attachments, setAttachments] = useField(props.attachments, props.initialAttachments ?? [], props.onAttachmentsChange);
  const [dragging, setDragging] = React.useState(false);
  const [menu, setMenu] = React.useState<ReturnType<typeof commandAt>>(null);
  const [active, setActive] = React.useState(0);
  const id = React.useId();
  const serial = React.useRef(0);
  const textarea = React.useRef<HTMLTextAreaElement>(null);
  const picker = React.useRef<HTMLInputElement>(null);
  const caret = React.useRef<number | null>(null);
  const reduced = useReducedMotion();
  const canSend = value.trim().length > 0 && !isGenerating;
  const options = menu ? commands.filter(({ id }) => id.startsWith(menu.query)) : [];
  const open = options.length > 0;

  React.useLayoutEffect(() => {
    const el = textarea.current!;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
    if (caret.current !== null) {
      el.setSelectionRange(caret.current, caret.current);
      caret.current = null;
    }
  }, [value, menu]);

  function submit() {
    if (!canSend) return;
    onSubmit?.({ prompt: value.trim(), mode, attachments });
    setMenu(null);
    setValue("");
  }

  function addFiles(files: FileList) {
    if (!files.length) return;
    const added = Array.from(files, (file) => ({
      file, id: `${id}-file-${++serial.current}`, name: file.name,
      size: file.size < 1024 ? `${file.size} B` : file.size < 1048576
        ? `${(file.size / 1024).toFixed(1)} KB` : `${(file.size / 1048576).toFixed(1)} MB`,
    }));
    setAttachments([...attachments, ...added]);
  }

  function choose(command: typeof commands[number]["id"]) {
    if (!menu) return;
    const before = value.slice(0, menu.start);
    const prefix = before && !/\s$/.test(before) ? " " : "";
    const insertion = `${before}${prefix}/${command} `;
    caret.current = insertion.length;
    setValue(insertion + value.slice(menu.end).replace(/^ /, ""));
    if (command === "think" || command === "search") setMode(command === "think" ? "reason" : "search");
    setMenu(null);
    textarea.current?.focus();
  }

  return (
    <div
      onDragOver={(event) => {
        if (!event.dataTransfer.types.includes("Files")) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = "copy";
        setDragging(true);
        setMenu(null);
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false);
      }}
      onDrop={(event) => {
        setDragging(false);
        if (!event.dataTransfer.types.includes("Files")) return;
        event.preventDefault();
        addFiles(event.dataTransfer.files);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setMenu(null);
      }}
      className={`@container relative w-full min-w-0 max-w-lg rounded-2xl border border-border bg-card p-3 text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-[border-color,box-shadow] duration-200 focus-within:border-foreground/30 focus-within:shadow-[0_8px_30px_rgba(0,0,0,0.08)] ${className}`}
    >
      {dragging && (
        <div role="status" className="pointer-events-none absolute inset-1 z-20 flex items-center justify-center gap-2 rounded-xl border border-dashed border-foreground/60 bg-muted/95 text-sm font-medium">
          <Paperclip className="size-4" />{labels.drop}
        </div>
      )}
      <input type="file" multiple hidden ref={picker} aria-label={labels.attach}
        onChange={(event) => {
          if (event.target.files) addFiles(event.target.files);
          event.target.value = "";
        }} />
      <div className="relative flex flex-wrap gap-x-1.5">
        <AnimatePresence initial={false} mode="popLayout">
          {attachments.map((item) => {
            const Icon = item.file?.type.startsWith("image/") ? ImageIcon : FileText;
            return (
              <motion.div key={item.id} layout={reduced ? false : "position"}
                initial={reduced ? false : { opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? undefined : { opacity: 0, y: -4 }}
                transition={reduced ? { duration: 0 } : { ...spring, opacity: { duration: 0.15 } }}
                className="mb-2 inline-flex h-9 min-w-0 max-w-full items-center gap-2 rounded-xl border border-border bg-muted/50 pl-2.5 pr-0.5 text-xs">
                <Icon className="size-3.5 shrink-0 text-muted-foreground" />
                <span className="max-w-40 truncate font-medium" title={item.name}>{item.name}</span>
                {item.size && <span className="shrink-0 font-mono text-[11px] tabular-nums text-muted-foreground">{item.size}</span>}
                <button type="button" aria-label={`${labels.remove} ${item.name}`}
                  onClick={() => setAttachments(attachments.filter((file) => file.id !== item.id))}
                  className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">
                  <X className="size-3.5" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
      <textarea ref={textarea} rows={2} value={value}
        aria-label={props.placeholder ?? labels.placeholder}
        placeholder={props.placeholder ?? labels.placeholder}
        aria-autocomplete="list" aria-controls={open ? id : undefined}
        aria-activedescendant={open ? `${id}-option-${active}` : undefined}
        onChange={(event) => {
          const el = event.currentTarget;
          setValue(el.value);
          setMenu(commandAt(el.value, el.selectionStart));
          setActive(0);
        }}
        onClick={() => setMenu(null)}
        onKeyDown={(event) => {
          if (event.nativeEvent.isComposing) return;
          if (open) {
            if (event.key === "ArrowDown" || event.key === "ArrowUp") {
              event.preventDefault();
              setActive((active + (event.key === "ArrowDown" ? 1 : -1) + options.length) % options.length);
              return;
            }
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              choose(options[active].id);
              return;
            }
            if (["Escape", "Tab", "ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) setMenu(null);
          }
          if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            submit();
          }
        }}
        className="block w-full resize-none rounded-lg bg-transparent px-1 py-1 text-sm leading-relaxed placeholder:text-muted-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
      />
      <AnimatePresence>
        {open && (
          <motion.div id={id} role="listbox" aria-label={labels.commands}
            initial={reduced ? false : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: reduced ? 0 : 0.14 } }}
            transition={{ duration: reduced ? 0 : 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="mt-2 rounded-xl border border-border bg-card p-1 shadow-[0_8px_30px_rgba(0,0,0,0.06)]">
            {options.map(({ id: name, icon: Icon }, i) => (
              <div role="option" key={name} aria-selected={i === active} id={`${id}-option-${i}`}
                onPointerMove={() => setActive(i)} onMouseDown={(event) => event.preventDefault()}
                onClick={() => choose(name)}
                className={`flex min-h-9 cursor-pointer items-center gap-2 rounded-lg px-2.5 text-[13px] ${i === active ? "bg-muted text-foreground ring-1 ring-inset ring-border/70" : "text-muted-foreground"}`}>
                <Icon className="size-3.5 shrink-0" />
                <span className="font-mono">/{name}</span>
                <span className="ml-auto truncate text-xs text-muted-foreground">{labels[name]}</span>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
      <div className="mt-2.5 flex flex-wrap items-center gap-1 @max-[224px]:gap-0 border-t border-border/60 pt-2.5">
        <button type="button" className={iconButton} title={labels.attach} aria-label={labels.attach}
          onClick={() => {
            setMenu(null);
            if (!onAttachClick) return picker.current?.click();
            const item = onAttachClick();
            if (item) setAttachments([...attachments, item]);
          }}>
          <Paperclip className="size-4" />
        </button>
        <button type="button" className={iconButton} aria-expanded={open} aria-haspopup="listbox"
          aria-controls={open ? id : undefined} aria-label={labels.commands} title={labels.commands}
          onClick={() => {
            const el = textarea.current!;
            const { selectionStart: start, selectionEnd: end } = el;
            setMenu(open ? null : commandAt(value, start) ?? { start, end, query: "" });
            setActive(0);
            el.focus();
          }}>
          <Slash className="size-3.5" />
        </button>
        <div role="radiogroup" aria-label={labels.mode}
          className="inline-flex items-center rounded-full border border-border/70 bg-muted/50 p-0.5">
          {modes.map(({ id: key, label, icon: Icon }, i) => (
            <button key={key} type="button" role="radio" aria-label={labels[label]} title={labels[label]}
              aria-checked={mode === key} tabIndex={mode === key ? 0 : -1}
              onClick={() => { setMenu(null); setMode(key); }}
              onKeyDown={(event) => {
                if (!["ArrowLeft", "ArrowUp", "ArrowRight", "ArrowDown"].includes(event.key)) return;
                event.preventDefault();
                const next = (i + (["ArrowLeft", "ArrowUp"].includes(event.key) ? 2 : 1)) % 3;
                setMode(modes[next].id);
                event.currentTarget.parentElement?.querySelectorAll("button")[next].focus();
              }}
              className="relative inline-flex h-8 min-w-8 @max-[224px]:h-7 @max-[224px]:min-w-7 cursor-pointer items-center justify-center gap-1.5 rounded-full text-[13px] text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-checked:text-foreground @[390px]:px-3.5">
              {mode === key && <motion.span layoutId={`${id}-mode`} transition={reduced ? { duration: 0 } : spring}
                className="absolute inset-0 rounded-full border border-border/80 bg-card shadow-[0_1px_2px_rgba(0,0,0,0.06)]" />}
              <Icon className="relative size-3.5" />
              <span className="relative hidden @[390px]:inline">{labels[label]}</span>
            </button>
          ))}
        </div>
        <motion.button type="button" whileTap={reduced ? undefined : { scale: 0.96 }}
          onClick={isGenerating ? onStop : submit} disabled={!isGenerating && !canSend}
          aria-label={isGenerating ? labels.stop : labels.send}
          className="ml-auto grid size-8 shrink-0 cursor-pointer place-items-center rounded-full bg-foreground text-background transition-colors focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span key={isGenerating ? "stop" : "send"}
              initial={reduced ? false : { scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
              exit={reduced ? undefined : { scale: 0.7, opacity: 0 }} transition={{ duration: 0.16 }}>
              {isGenerating ? <Square className="size-3 fill-current" /> : <ArrowUp className="size-4" />}
            </motion.span>
          </AnimatePresence>
        </motion.button>
      </div>
    </div>
  );
}
