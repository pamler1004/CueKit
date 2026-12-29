"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";

export interface OtpCodeInputProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (code: string) => void;
  onComplete?: (code: string) => void;
  status?: "idle" | "error" | "success";
  ariaLabel?: string;
  name?: string;
  disabled?: boolean;
  className?: string;
}

const digits = (text: string) => text.replace(/[^0-9]/g, "").slice(0, 6);

export function OtpCodeInput({
  value, defaultValue = "", onValueChange, onComplete, status = "idle",
  ariaLabel = "Verification code", name, disabled = false, className = "",
}: OtpCodeInputProps) {
  const [local, setLocal] = React.useState(() => digits(defaultValue));
  const [focused, setFocused] = React.useState(false);
  const [cursor, setCursor] = React.useState(0);
  const input = React.useRef<HTMLInputElement>(null);
  const cells = React.useRef<(HTMLSpanElement | null)[]>([]);
  const id = React.useId();
  const reduce = useReducedMotion();
  const code = value === undefined ? local : digits(value);
  const active = Math.min(cursor, code.length, 5);

  function move(index: number) {
    const start = Math.max(0, Math.min(index, code.length));
    input.current?.setSelectionRange(start, Math.min(start + 1, code.length));
    setCursor(start);
  }

  function update(next: string, position: number) {
    setCursor(position);
    if (next === code) return;
    if (value === undefined) setLocal(next);
    onValueChange?.(next);
    if (next.length === 6) onComplete?.(next);
  }

  // Keep one native field for SMS autofill, selection, and mobile keyboards.
  React.useLayoutEffect(() => {
    const field = input.current;
    if (!focused || !field) return;
    // Select the next occupied cell for overwrite without disturbing Select All.
    if (field.selectionStart !== cursor || field.selectionEnd === cursor) {
      field.setSelectionRange(cursor, Math.min(cursor + 1, code.length));
    }
  }, [code, cursor, focused]);

  return (
    <motion.div
      dir="ltr"
      initial={false}
      animate={{ x: !reduce && status === "error" ? [0, -6, 5, -3, 2, 0] : 0 }}
      transition={{ duration: reduce ? 0 : 0.26 }}
      className={`relative flex w-full max-w-[320px] items-center gap-[2%] font-mono tabular-nums text-foreground ${disabled ? "opacity-50" : ""} ${className}`}
    >
      <input
        ref={input}
        type="text"
        name={name}
        autoComplete="one-time-code"
        inputMode="numeric"
        pattern="[0-9]{6}"
        aria-label={ariaLabel}
        aria-invalid={status === "error"}
        disabled={disabled}
        value={code}
        className="absolute inset-0 z-10 h-full w-full cursor-text rounded-xl text-base opacity-0 focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed"
        onFocus={() => { setFocused(true); move(code.length); }}
        onBlur={() => setFocused(false)}
        onClick={(event) => {
          if (!event.detail) return;
          const hit = cells.current.findIndex((cell) => cell && cell.getBoundingClientRect().right >= event.clientX);
          move(hit < 0 ? 5 : hit);
        }}
        onSelect={(event) => setCursor(event.currentTarget.selectionStart ?? 0)}
        onKeyDown={(event) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          const target = event.currentTarget;
          const start = target.selectionStart ?? 0;
          const end = target.selectionEnd ?? start;
          switch (event.key) {
            case "ArrowLeft": move(active - 1); break;
            case "ArrowRight": move(active + 1); break;
            case "Home": move(0); break;
            case "End": move(code.length); break;
            case "Backspace":
            case "Delete": {
              const from = start === end && event.key === "Backspace" ? Math.max(0, start - 1) : start;
              const to = start === end && event.key === "Delete" ? end + 1 : end;
              update(code.slice(0, from) + code.slice(to), from);
              break;
            }
            default: return;
          }
          event.preventDefault();
        }}
        onPaste={(event) => {
          event.preventDefault();
          const paste = digits(event.clipboardData.getData("text"));
          if (!paste) return;
          const start = paste.length === 6 ? 0 : Math.min(event.currentTarget.selectionStart ?? 0, 5);
          const end = start + paste.length;
          update((code.slice(0, start) + paste + code.slice(end)).slice(0, 6), Math.min(end, 6));
        }}
        onChange={(event) => {
          const field = event.currentTarget;
          const data = (event.nativeEvent as InputEvent).data;
          if (data && !digits(data)) return;
          const next = data && digits(data).length === 6 ? digits(data) : digits(field.value);
          update(next, Math.min(field.selectionStart ?? next.length, next.length));
        }}
      />
      {Array.from({ length: 6 }, (_, i) => (
        <React.Fragment key={i}>
          {i === 3 && <span aria-hidden className="h-0.5 w-[4%] rounded-full bg-muted-foreground/60" />}
          <span
            ref={(node) => { cells.current[i] = node; }}
            aria-hidden
            className={`relative grid h-[52px] min-w-0 flex-1 place-items-center rounded-xl border bg-card text-2xl font-medium shadow-[0_1px_2px_rgba(0,0,0,0.04)] ${
              status === "error" ? "border-rose-500/75" : status === "success" ? "border-emerald-500/75" : "border-border"
            }`}
          >
            {code[i] ?? (focused && active === i
              ? <span className="h-5 w-px bg-foreground" />
              : <span className="size-1 rounded-full bg-muted-foreground/35" />)}
            {focused && !disabled && active === i && (
              <motion.span
                layoutId={reduce ? undefined : id}
                transition={{ type: "spring", stiffness: 460, damping: 34 }}
                className="absolute -inset-px rounded-xl ring-2 ring-foreground/80"
              />
            )}
            {status === "success" && (
              <motion.span
                initial={{ opacity: reduce ? 0.3 : 0 }}
                animate={{ opacity: reduce ? 0.3 : [0, 1, 0.3] }}
                transition={{ duration: reduce ? 0 : 0.3, delay: reduce ? 0 : i * 0.045 }}
                className="absolute inset-0 rounded-xl bg-emerald-500/25"
              />
            )}
          </span>
        </React.Fragment>
      ))}
    </motion.div>
  );
}
