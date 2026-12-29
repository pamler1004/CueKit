"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ALargeSmall, Check, Languages, Lightbulb, MousePointer2, Undo2, WandSparkles } from "lucide-react";

const actions = [
  ["polish", WandSparkles], ["shorten", ALargeSmall], ["translate", Languages], ["explain", Lightbulb],
] as const;
export type RewriteAction = typeof actions[number][0];
const copy = {
  zh: {
    polish: "润色", shorten: "精简", translate: "翻译", explain: "解释", accept: "采纳", revert: "撤回",
    select: "快速选句", tools: "改写选区", preview: "改写预览", editing: "正在改写", error: "改写失败，请重试",
    hint: "选择正文，或点击下方编号", article: "正文",
  },
  en: {
    polish: "Polish", shorten: "Shorten", translate: "Translate", explain: "Explain", accept: "Accept", revert: "Revert",
    select: "Select sentence", tools: "Rewrite selection", preview: "Rewrite preview", editing: "Rewriting", error: "Rewrite failed. Try again.",
    hint: "Select text or pick a sentence below", article: "Article",
  },
};

export interface SelectionAiToolbarProps {
  value?: string;
  defaultValue?: string;
  defaultSentence?: number;
  onValueChange?: (text: string) => void;
  onRewrite: (action: RewriteAction, selection: string, signal: AbortSignal) => string | Promise<string>;
  locale?: "zh" | "en";
  labels?: Partial<typeof copy.en>;
  className?: string;
}

type Slice = { start: number; end: number };
type Preview = Slice & { source: string; replacement?: string; count: number };
const press = "cursor-pointer rounded-lg transition-[scale,background-color] duration-150 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.96]";
const spring = { type: "spring", stiffness: 440, damping: 33 } as const;

function sentences(text: string, locale: string): Slice[] {
  return Array.from(new Intl.Segmenter(locale, { granularity: "sentence" }).segment(text), ({ index, segment }) => ({
    start: index + segment.length - segment.trimStart().length, end: index + segment.trimEnd().length,
  })).filter(({ start, end }) => end > start);
}

export function SelectionAiToolbar(props: SelectionAiToolbarProps) {
  const { locale = "zh", className = "", onRewrite } = props;
  const labels = { ...copy[locale], ...props.labels };
  const [local, setLocal] = React.useState(props.defaultValue ?? "");
  const text = props.value ?? local;
  const parts = React.useMemo(() => sentences(text, locale), [text, locale]);
  const [slice, setSlice] = React.useState<Slice | undefined>(() => parts[props.defaultSentence ?? -1]);
  const [preset, setPreset] = React.useState(!!slice);
  const previousText = React.useRef(text);
  const focusAction = React.useRef(false);
  const initialMark = React.useRef<HTMLElement>(null);
  const [preview, setPreview] = React.useState<Preview>();
  const [error, setError] = React.useState(false);
  const [position, setPosition] = React.useState({ left: 8, top: 8 });
  const root = React.useRef<HTMLDivElement>(null);
  const prose = React.useRef<HTMLParagraphElement>(null);
  const toolbar = React.useRef<HTMLDivElement>(null);
  const request = React.useRef<AbortController | null>(null);
  const reduced = useReducedMotion();
  const tokens = React.useMemo(() => Array.from(new Intl.Segmenter(locale, { granularity: "word" })
    .segment(preview?.replacement ?? ""), segment => segment.segment), [preview?.replacement, locale]);
  const ready = preview?.replacement !== undefined && (reduced || preview.count >= tokens.length);

  React.useEffect(() => {
    if (previousText.current === text) return;
    previousText.current = text;
    setPreset(false);
    setPreview(undefined);
    setSlice(undefined);
    setError(false);
  }, [text]);

  React.useEffect(() => () => request.current?.abort(), [text]);

  React.useEffect(() => {
    if (!preview || preview.replacement === undefined || ready) return;
    const timer = window.setTimeout(() => {
      setPreview(current => current === preview ? { ...preview, count: preview.count + 1 } : current);
    }, 48);
    return () => window.clearTimeout(timer);
  }, [preview, ready]);

  React.useEffect(() => {
    if (preview || preset) return;
    function readSelection() {
      const selection = window.getSelection();
      const node = prose.current;
      if (!node || !selection?.rangeCount || selection.isCollapsed) {
        if (!toolbar.current?.contains(document.activeElement)) setSlice(undefined);
        return;
      }
      const range = selection.getRangeAt(0);
      if (!node.contains(range.commonAncestorContainer) || !range.toString().trim()) {
        setSlice(undefined);
        return;
      }
      const before = range.cloneRange();
      before.selectNodeContents(node);
      before.setEnd(range.startContainer, range.startOffset);
      const start = before.toString().length;
      setSlice({ start, end: start + range.toString().length });
      setError(false);
    }
    document.addEventListener("selectionchange", readSelection);
    return () => document.removeEventListener("selectionchange", readSelection);
  }, [preview, preset]);

  React.useLayoutEffect(() => {
    if (!slice || preview) return;
    function place() {
      const card = root.current, bar = toolbar.current;
      const selection = window.getSelection();
      if (!bar || !card) return;
      const range = selection?.rangeCount ? selection.getRangeAt(0) : null;
      const rect = initialMark.current?.getBoundingClientRect() ??
        (range && prose.current?.contains(range.commonAncestorContainer) ? range.getBoundingClientRect() : null);
      if (!rect) return;
      const bounds = card.getBoundingClientRect();
      const clamp = (target: number, max: number) => Math.max(6, Math.min(target, max - 6));
      setPosition({
        left: clamp(rect.left - bounds.left + (rect.width - bar.offsetWidth) / 2, bounds.width - bar.offsetWidth),
        top: clamp(rect.top - bounds.top - bar.offsetHeight - 7, bounds.height - bar.offsetHeight),
      });
    }
    place();
    if (focusAction.current) {
      toolbar.current?.querySelector("button")?.focus({ preventScroll: true });
      focusAction.current = false;
    }
    const observer = new ResizeObserver(place);
    observer.observe(root.current!);
    observer.observe(toolbar.current!);
    const node = prose.current!;
    node.addEventListener("scroll", place);
    return () => { observer.disconnect(); node.removeEventListener("scroll", place); };
  }, [slice, preview, preset]);

  const dismiss = React.useCallback(() => {
    request.current?.abort();
    setPreset(false);
    const selection = window.getSelection();
    if (selection && prose.current?.contains(selection.anchorNode)) selection.removeAllRanges();
    setPreview(undefined);
    setSlice(undefined);
    setError(false);
    if (root.current?.contains(document.activeElement)) prose.current?.focus({ preventScroll: true });
  }, []);

  React.useEffect(() => {
    if ((!slice && !preview) || root.current?.closest("[inert]")) return;
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape" && (root.current?.contains(document.activeElement) || prose.current?.contains(window.getSelection()?.anchorNode ?? null))) dismiss();
    }
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [slice, preview, dismiss]);

  function highlight(part: Slice, keyboard: boolean) {
    focusAction.current = keyboard;
    if (preset) {
      setSlice({ ...part });
      return;
    }
    const node = prose.current?.firstChild;
    const selection = window.getSelection();
    if (!node || !selection) return;
    const range = document.createRange();
    range.setStart(node, part.start);
    range.setEnd(node, part.end);
    selection.removeAllRanges();
    selection.addRange(range);
    const rect = range.getBoundingClientRect();
    const area = prose.current!;
    const bounds = area.getBoundingClientRect();
    if (rect.top < bounds.top) area.scrollTop -= bounds.top - rect.top;
    else if (rect.bottom > bounds.bottom) area.scrollTop += rect.bottom - bounds.bottom;
    setSlice({ ...part });
    setError(false);
  }

  async function rewrite(action: RewriteAction) {
    if (!slice) return;
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    const draft = { ...slice, source: text, count: 0 };
    setPreset(false);
    setPreview(draft);
    setSlice(undefined);
    window.getSelection()?.removeAllRanges();
    try {
      const replacement = await onRewrite(action, text.slice(slice.start, slice.end), controller.signal);
      if (!controller.signal.aborted) setPreview({ ...draft, replacement, count: 1 });
    } catch {
      if (controller.signal.aborted) return;
      setPreview(undefined);
      setError(true);
      prose.current?.focus();
    }
  }

  function accept() {
    if (!preview || !ready || preview.source !== text) return;
    const next = text.slice(0, preview.start) + preview.replacement + text.slice(preview.end);
    if (props.value === undefined) setLocal(next);
    props.onValueChange?.(next);
    dismiss();
  }

  return (
    <div ref={root} className={`@container relative w-full min-w-0 max-w-xl rounded-2xl bg-card p-4 text-foreground shadow-sm ring-1 ring-inset ring-foreground/[0.06] ${className}`}>
      <div className="flex h-7 items-center gap-2 text-xs text-muted-foreground" role="status">
        <MousePointer2 className="size-3.5 shrink-0" />
        <span className="truncate">{error ? labels.error : preview ? ready ? labels.preview : labels.editing : labels.hint}</span>
      </div>
      <p ref={prose} tabIndex={0} aria-label={labels.article}
        onPointerDown={() => { if (preset) { setPreset(false); setSlice(undefined); } }}
        className="mt-3 max-h-40 overflow-y-auto rounded-md font-serif text-[16px] leading-7 whitespace-pre-wrap [overflow-wrap:anywhere] select-text selection:bg-foreground/15 focus-visible:ring-2 focus-visible:ring-ring">
        {preview && preview.source === text ? <>{text.slice(0, preview.start)}<mark className="rounded-md bg-muted py-0.5 text-foreground box-decoration-clone underline decoration-foreground/30 underline-offset-4">
          {preview.replacement === undefined ? text.slice(preview.start, preview.end) : ready ? preview.replacement : tokens.slice(0, preview.count).join("")}
        </mark>{text.slice(preview.end)}</> : preset && slice ? <>
          {text.slice(0, slice.start)}<mark ref={initialMark} className="rounded-md bg-foreground/10 py-0.5 text-foreground box-decoration-clone">{text.slice(slice.start, slice.end)}</mark>{text.slice(slice.end)}
        </> : text}
      </p>
      <AnimatePresence>
        {slice && !preview && <motion.div ref={toolbar} role="toolbar" aria-label={labels.tools}
          initial={reduced ? false : { opacity: 0, y: 5 }} style={position} animate={{ opacity: 1, y: 0 }}
          transition={reduced ? { duration: 0 } : spring} exit={{ opacity: 0, transition: { duration: reduced ? 0 : 0.15 } }}
          onMouseDown={event => event.preventDefault()}
          onKeyDown={event => {
            if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
            event.preventDefault();
            const buttons = Array.from(event.currentTarget.querySelectorAll("button"));
            const index = buttons.indexOf(event.target as HTMLButtonElement);
            buttons[(index + (event.key === "ArrowRight" ? 1 : -1) + buttons.length) % buttons.length]?.focus();
          }}
          className="absolute z-10 flex max-w-[calc(100%-12px)] items-center overflow-x-auto [scrollbar-width:none] rounded-xl bg-background p-1 shadow-lg ring-1 ring-foreground/[0.06]">
          {actions.map(([action, Icon]) => <button type="button" key={action} aria-label={labels[action]} title={labels[action]}
            onClick={() => rewrite(action)} className={`${press} flex h-8 min-w-7 items-center justify-center gap-1.5 px-2 text-[13px] whitespace-nowrap @max-[355px]:size-8 @max-[355px]:px-0`}>
            <Icon className="size-3.5 shrink-0" /><span className="@max-[355px]:hidden">{labels[action]}</span>
          </button>)}
        </motion.div>}
      </AnimatePresence>
      <div className="mt-4 flex min-h-8 items-center gap-1.5 @max-[220px]:gap-0">
        {preview ? <>
          <button type="button" autoFocus onClick={dismiss} className={`${press} ml-auto inline-flex h-8 items-center gap-1.5 px-3.5 text-[13px] @max-[220px]:px-2`}>
            <Undo2 className="size-3.5" />{labels.revert}
          </button>
          <button type="button" disabled={!ready} onClick={accept}
            className={`${press} inline-flex h-8 items-center gap-1.5 bg-foreground px-3.5 text-[13px] text-background hover:bg-foreground/90 disabled:opacity-40 @max-[220px]:px-2`}>
            <Check className="size-3.5" />{labels.accept}
          </button>
        </> : <>
          <span className="shrink-0 text-xs text-muted-foreground @max-[240px]:hidden">{labels.select}</span>
          <div className="flex min-w-0 gap-1 overflow-x-auto p-0.5 [scrollbar-width:none]">
            {parts.map((part, index) => <button type="button" key={part.start} title={text.slice(part.start, part.end)}
              aria-label={`${labels.select} ${index + 1}`} aria-pressed={part.start === slice?.start && part.end === slice.end}
              onMouseDown={event => event.preventDefault()} onClick={event => highlight(part, event.detail === 0)}
              className={`${press} size-7 shrink-0 bg-muted/50 font-mono text-[11px] tabular-nums aria-pressed:bg-foreground aria-pressed:text-background`}>
              {String(index + 1).padStart(2, "0")}
            </button>)}
          </div>
        </>}
      </div>
    </div>
  );
}
