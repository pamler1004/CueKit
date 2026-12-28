"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUp, Globe, Paperclip, Sparkles, Square, X, Zap } from "lucide-react";

export type ComposerMode = "fast" | "reason" | "search";

export interface PromptAttachment {
  id: string;
  name: string;
  size?: string;
}

export interface PromptSubmitPayload {
  prompt: string;
  mode: ComposerMode;
  attachments: PromptAttachment[];
}

export interface PromptComposerProps {
  placeholder?: string;
  isGenerating?: boolean;
  initialAttachments?: PromptAttachment[];
  onSubmit?: (payload: PromptSubmitPayload) => void;
  onStop?: () => void;
  onAttachClick?: () => PromptAttachment | null | void;
  className?: string;
}

const MODES: Array<{ id: ComposerMode; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: "fast", label: "快速", icon: Zap },
  { id: "reason", label: "深度思考", icon: Sparkles },
  { id: "search", label: "联网", icon: Globe },
];

export function PromptComposer({
  placeholder = "描述你想构建的界面，按 Enter 发送...",
  isGenerating = false,
  initialAttachments = [],
  onSubmit,
  onStop,
  onAttachClick,
  className = "",
}: PromptComposerProps) {
  const [value, setValue] = React.useState("");
  const [mode, setMode] = React.useState<ComposerMode>("reason");
  const [attachments, setAttachments] = React.useState<PromptAttachment[]>(initialAttachments);
  const [focused, setFocused] = React.useState(false);
  const tabGroupId = React.useId();
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);
  const reduced = Boolean(useReducedMotion());

  const canSend = value.trim().length > 0 && !isGenerating;

  const resizeTextarea = React.useCallback(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, []);

  const handleSubmit = () => {
    if (!canSend) return;
    onSubmit?.({ prompt: value.trim(), mode, attachments });
    setValue("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";
  };

  const handleAttach = () => {
    const added = onAttachClick?.();
    if (added) {
      setAttachments((prev) => [...prev, added]);
    } else if (!onAttachClick) {
      const id = `att-${Date.now()}`;
      setAttachments((prev) => [
        ...prev,
        { id, name: `reference-${prev.length + 1}.png`, size: "128 KB" },
      ]);
    }
  };

  return (
    <div
      className={[
        "w-full max-w-lg rounded-2xl border bg-card p-3 transition-[border-color,box-shadow] duration-200",
        focused
          ? "border-foreground/30 shadow-[0_8px_30px_rgba(0,0,0,0.06)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.32)]"
          : "border-border shadow-[0_1px_2px_rgba(0,0,0,0.03)]",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <AnimatePresence initial={false}>
        {attachments.length > 0 && (
          <motion.div
            initial={reduced ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={reduced ? undefined : { height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="mb-2 flex flex-wrap gap-1.5 overflow-hidden"
          >
            {attachments.map((file) => (
              <motion.span
                key={file.id}
                layout={!reduced}
                initial={reduced ? false : { opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reduced ? undefined : { opacity: 0, scale: 0.85 }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-muted/70 px-2.5 py-1 text-xs text-foreground"
              >
                <span className="max-w-[140px] truncate font-medium">{file.name}</span>
                {file.size && <span className="text-[10px] text-muted-foreground">{file.size}</span>}
                <button
                  type="button"
                  aria-label={`移除 ${file.name}`}
                  onClick={() => setAttachments((prev) => prev.filter((item) => item.id !== file.id))}
                  className="rounded-full p-0.5 text-muted-foreground transition-colors hover:bg-background hover:text-foreground"
                >
                  <X className="size-3" />
                </button>
              </motion.span>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <textarea
        ref={textareaRef}
        rows={2}
        value={value}
        placeholder={placeholder}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onChange={(e) => {
          setValue(e.target.value);
          resizeTextarea();
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            handleSubmit();
          }
        }}
        className="w-full resize-none bg-transparent px-1 text-sm leading-relaxed text-foreground placeholder:text-muted-foreground/70 focus:outline-none"
      />

      <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-border/60 pt-2.5">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleAttach}
            aria-label="添加附件"
            className="inline-flex size-8 items-center justify-center rounded-full border border-border/70 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground active:scale-95"
          >
            <Paperclip className="size-3.5" />
          </button>

          <div
            role="radiogroup"
            aria-label="推理模式"
            className="inline-flex items-center rounded-full border border-border/70 bg-muted/50 p-0.5"
          >
            {MODES.map((item) => {
              const active = mode === item.id;
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setMode(item.id)}
                  className={[
                    "relative inline-flex h-7 shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2.5 text-xs font-medium transition-colors",
                    active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                  ].join(" ")}
                >
                  {active && (
                    <motion.span
                      layoutId={`composer-mode-${tabGroupId}`}
                      transition={
                        reduced
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 460, damping: 34 }
                      }
                      className="absolute inset-0 rounded-full border border-border/80 bg-card shadow-[0_1px_2px_rgba(0,0,0,0.08)]"
                    />
                  )}
                  <Icon className="relative z-10 size-3" />
                  <span className="relative z-10">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <motion.button
          type="button"
          whileTap={reduced ? undefined : { scale: 0.92 }}
          onClick={isGenerating ? onStop : handleSubmit}
          disabled={!isGenerating && !canSend}
          aria-label={isGenerating ? "停止生成" : "发送"}
          className={[
            "inline-flex size-8 items-center justify-center rounded-full transition-colors",
            isGenerating
              ? "bg-foreground text-background"
              : canSend
                ? "bg-foreground text-background hover:opacity-90"
                : "cursor-not-allowed bg-muted text-muted-foreground/50",
          ].join(" ")}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            {isGenerating ? (
              <motion.span
                key="stop"
                initial={reduced ? false : { scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={reduced ? undefined : { scale: 0.6, opacity: 0 }}
                transition={{ duration: 0.16 }}
              >
                <Square className="size-3 fill-current" />
              </motion.span>
            ) : (
              <motion.span
                key="send"
                initial={reduced ? false : { scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={reduced ? undefined : { scale: 0.6, opacity: 0 }}
                transition={{ duration: 0.16 }}
              >
                <ArrowUp className="size-4 stroke-[2.2]" />
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>
      </div>
    </div>
  );
}
