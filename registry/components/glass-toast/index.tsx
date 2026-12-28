"use client";

import { useId, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Bell, CircleCheck, CircleAlert, TriangleAlert, Hourglass, X, ChevronsUpDown } from "lucide-react";

const statuses = {
  default: [Bell, "text-muted-foreground", "通知"],
  success: [CircleCheck, "text-emerald-500", "成功"],
  warning: [TriangleAlert, "text-amber-500", "警告"],
  error: [CircleAlert, "text-rose-500", "错误"],
  loading: [Hourglass, "text-muted-foreground", "加载中"],
} as const;

export interface GlassToastItem {
  id: string;
  title: string;
  variant?: keyof typeof statuses;
  action?: { label: string; onClick: () => void };
}

export interface GlassToastStackProps {
  items?: readonly GlassToastItem[];
  defaultItems?: readonly GlassToastItem[];
  onDismiss?: (id: string) => void;
}

const button = "shrink-0 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring motion-safe:transition-transform motion-safe:duration-150 motion-safe:active:scale-[0.96]";
const iconButton = button + " grid size-8 place-items-center text-muted-foreground hover:bg-muted hover:text-foreground";

export function GlassToastStack({ items, defaultItems = [], onDismiss }: GlassToastStackProps) {
  const [local, setLocal] = useState(defaultItems);
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const [override, setOverride] = useState<boolean>();
  const visible = (items ?? local).slice(0, 4);
  const expanded = visible.length > 1 && (override ?? (hover || focus));
  const reduce = useReducedMotion();
  const transition = reduce ? { duration: 0 } : { type: "spring" as const, stiffness: 440, damping: 32 };
  const id = useId();
  const list = useRef<HTMLOListElement>(null);

  function dismiss(key: string) {
    const index = visible.findIndex(item => item.id === key);
    const rows = list.current?.children;
    if (rows?.[index]?.contains(document.activeElement)) {
      const next = rows[index + 1] ?? rows[index - 1];
      if (next && !next.hasAttribute("inert")) next.querySelector("button")?.focus();
      else list.current?.focus({ preventScroll: true });
    }
    if (!items) setLocal(list => list.filter(item => item.id !== key));
    onDismiss?.(key);
  }

  return (
    <motion.section
      aria-label="通知"
      className="relative isolate w-full max-w-[380px] text-[13px] text-foreground"
      initial={false}
      animate={{ height: visible.length ? 56 + (visible.length - 1) * (expanded ? 64 : 10) : 0 }}
      transition={transition}
      onPointerEnter={event => { if (event.pointerType === "touch") return; setHover(true); setOverride(undefined); }}
      onPointerLeave={() => { setHover(false); if (!focus) setOverride(undefined); }}
      onFocusCapture={event => {
        if (event.target.matches(":focus-visible")) {
          setFocus(true);
          setOverride(undefined);
        }
      }}
      onBlurCapture={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setFocus(false);
          setOverride(undefined);
        }
      }}
      onKeyDown={event => {
        if (event.key === "Escape" && expanded) {
          event.stopPropagation();
          event.currentTarget.querySelector<HTMLButtonElement>("[aria-expanded]")?.focus();
          setOverride(false);
        }
      }}
    >
      <div className="sr-only" role="status" aria-atomic="true">
        {visible[0] && statuses[visible[0].variant ?? "default"][2] + " " + visible[0].title}
      </div>
      <ol ref={list} id={id} tabIndex={-1} className="rounded-2xl focus-visible:ring-2 focus-visible:ring-ring">
        <AnimatePresence initial={false}>
          {visible.map(({ id: key, title, variant = "default", action }, index) => {
            const [Icon, color, label] = statuses[variant];
            const hidden = !expanded && index > 0;
            return (
              <motion.li
                key={key}
                inert={hidden}
                style={{ zIndex: 4 - index }}
                initial={reduce ? false : { opacity: 0, y: -10 }}
                animate={{
                  opacity: hidden ? 1 - index * 0.17 : 1,
                  y: index * (expanded ? 64 : 10),
                  scale: hidden ? 1 - index * 0.055 : 1,
                }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, x: 24, transition: { duration: 0.16, ease: [0.4, 0, 1, 1] } }}
                transition={transition}
                className="absolute inset-x-0 top-0 flex h-14 items-center gap-1 rounded-2xl border border-border bg-card/90 pr-2 pl-4 shadow-sm backdrop-blur-xl"
              >
                <Icon aria-hidden className={'mr-1.5 size-4 shrink-0 ' + color} />
                <span className="sr-only">{label}</span>
                <span title={title} className="min-w-0 flex-1 truncate font-medium tabular-nums">{title}</span>
                {action && (
                  <button type="button" className={button + " h-8 bg-foreground px-3.5 text-[13px] text-background"}
                    onClick={() => { action.onClick(); dismiss(key); }}>
                    {action.label}
                  </button>
                )}
                {index === 0 && visible.length > 1 && (
                  <button type="button" aria-label={expanded ? "收起通知" : "展开通知"} aria-controls={id}
                    aria-expanded={expanded} className={iconButton} onClick={() => setOverride(!expanded)}>
                    <ChevronsUpDown aria-hidden className="size-4" />
                  </button>
                )}
                <button type="button" aria-label={'关闭 ' + title} className={iconButton} onClick={() => dismiss(key)}>
                  <X aria-hidden className="size-4" />
                </button>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ol>
    </motion.section>
  );
}
