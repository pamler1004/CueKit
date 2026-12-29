"use client";

import { useId, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Bell, CircleCheck, CircleAlert, TriangleAlert, LoaderCircle, X, ChevronsUpDown, ChevronsDownUp } from "lucide-react";

const statuses = {
  default: [Bell, "text-muted-foreground"],
  success: [CircleCheck, "text-emerald-500"],
  warning: [TriangleAlert, "text-amber-500"],
  error: [CircleAlert, "text-rose-500"],
  loading: [LoaderCircle, "text-muted-foreground"],
} as const;

export type GlassToastVariant = keyof typeof statuses;

export interface GlassToastLabels {
  /** Accessible name of the notification region. */
  region: string;
  expand: string;
  collapse: string;
  /** Accessible name for each dismiss button. */
  dismiss: (title: string) => string;
  /** Screen-reader prefix announced before each title. */
  variants: Record<GlassToastVariant, string>;
}

const DEFAULT_LABELS: GlassToastLabels = {
  region: "通知",
  expand: "展开通知",
  collapse: "收起通知",
  dismiss: (title) => `关闭 ${title}`,
  variants: { default: "通知", success: "成功", warning: "警告", error: "错误", loading: "加载中" },
};

export interface GlassToastItem {
  id: string;
  title: string;
  variant?: GlassToastVariant;
  action?: { label: string; onClick: () => void };
}

export interface GlassToastStackProps {
  items?: readonly GlassToastItem[];
  defaultItems?: readonly GlassToastItem[];
  onDismiss?: (id: string) => void;
  /** Override built-in accessible strings (e.g. for English UIs). */
  labels?: Partial<Omit<GlassToastLabels, "variants">> & { variants?: Partial<GlassToastLabels["variants"]> };
  className?: string;
}

const button =
  "shrink-0 cursor-pointer rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring motion-safe:transition-transform motion-safe:duration-150 motion-safe:active:scale-[0.96]";
const iconButton =
  button +
  " grid size-8 place-items-center text-muted-foreground transition-colors hover:bg-muted hover:text-foreground";

export function GlassToastStack({ items, defaultItems = [], onDismiss, labels, className = "" }: GlassToastStackProps) {
  const text: GlassToastLabels = {
    ...DEFAULT_LABELS,
    ...labels,
    variants: { ...DEFAULT_LABELS.variants, ...labels?.variants },
  };
  const [local, setLocal] = useState(defaultItems);
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const [override, setOverride] = useState<boolean>();
  const visible = (items ?? local).slice(0, 4);
  const expanded = visible.length > 1 && (override ?? (hover || focus));
  const reduce = useReducedMotion();
  const transition = reduce
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 450, damping: 34 };
  const id = useId();
  const list = useRef<HTMLOListElement>(null);

  function dismiss(key: string) {
    const index = visible.findIndex((item) => item.id === key);
    const rows = list.current?.children;
    if (rows?.[index]?.contains(document.activeElement)) {
      const next = rows[index + 1] ?? rows[index - 1];
      if (next && !next.hasAttribute("inert")) next.querySelector("button")?.focus();
      else list.current?.focus({ preventScroll: true });
    }
    if (!items) setLocal((listItems) => listItems.filter((item) => item.id !== key));
    onDismiss?.(key);
  }

  return (
    <motion.section
      aria-label={text.region}
      className={`relative isolate w-full max-w-[380px] text-[13px] text-foreground ${className}`}
      initial={false}
      animate={{ height: visible.length ? 56 + (visible.length - 1) * (expanded ? 64 : 10) : 0 }}
      transition={transition}
      onPointerEnter={(event) => {
        if (event.pointerType === "touch") return;
        setHover(true);
        setOverride(undefined);
      }}
      onPointerLeave={() => {
        setHover(false);
        if (!focus) setOverride(undefined);
      }}
      onFocusCapture={(event) => {
        if (event.target.matches(":focus-visible")) {
          setFocus(true);
          setOverride(undefined);
        }
      }}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setFocus(false);
          setOverride(undefined);
        }
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && expanded) {
          event.stopPropagation();
          event.currentTarget.querySelector<HTMLButtonElement>("[aria-expanded]")?.focus();
          setOverride(false);
        }
      }}
    >
      <div className="sr-only" role="status" aria-atomic="true">
        {visible[0] && `${text.variants[visible[0].variant ?? "default"]} ${visible[0].title}`}
      </div>
      <ol ref={list} id={id} tabIndex={-1} className="rounded-2xl focus-visible:ring-2 focus-visible:ring-ring">
        <AnimatePresence initial={false}>
          {visible.map(({ id: key, title, variant = "default", action }, index) => {
            const [Icon, color] = statuses[variant];
            const label = text.variants[variant];
            const hidden = !expanded && index > 0;
            return (
              <motion.li
                key={key}
                inert={hidden}
                style={{ zIndex: 4 - index }}
                initial={reduce ? false : { opacity: 0, y: -10 }}
                animate={{
                  opacity: hidden ? 1 - index * 0.18 : 1,
                  y: index * (expanded ? 64 : 10),
                  scale: hidden ? 1 - index * 0.05 : 1,
                }}
                exit={
                  reduce
                    ? { opacity: 0 }
                    : { opacity: 0, x: 24, transition: { duration: 0.16, ease: [0.4, 0, 1, 1] } }
                }
                transition={transition}
                className="absolute inset-x-0 top-0 flex h-14 items-center gap-1.5 rounded-2xl border border-border/80 bg-card/90 pl-4 pr-2 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_6px_20px_rgba(0,0,0,0.06),inset_0_1px_0_rgba(255,255,255,0.65)] backdrop-blur-md backdrop-saturate-150 dark:bg-card/85 dark:shadow-[0_1px_2px_rgba(0,0,0,0.3),0_8px_24px_rgba(0,0,0,0.38),inset_0_1px_0_rgba(255,255,255,0.05)]"
              >
                <Icon
                  aria-hidden
                  className={[
                    "mr-1 size-4 shrink-0",
                    color,
                    variant === "loading" && !reduce ? "animate-spin" : "",
                  ].join(" ")}
                />
                <span className="sr-only">{label}</span>
                <span title={title} className="min-w-0 flex-1 truncate font-medium leading-none tabular-nums">
                  {title}
                </span>
                {action && (
                  <button
                    type="button"
                    className={
                      button +
                      " inline-flex h-8 items-center bg-foreground px-3 text-xs font-medium leading-none text-background hover:opacity-90"
                    }
                    onClick={() => {
                      action.onClick();
                      dismiss(key);
                    }}
                  >
                    {action.label}
                  </button>
                )}
                {index === 0 && visible.length > 1 && (
                  <button
                    type="button"
                    aria-label={expanded ? text.collapse : text.expand}
                    aria-controls={id}
                    aria-expanded={expanded}
                    className={iconButton}
                    onClick={() => setOverride(!expanded)}
                  >
                    {expanded ? (
                      <ChevronsDownUp aria-hidden className="size-3.5" />
                    ) : (
                      <ChevronsUpDown aria-hidden className="size-3.5" />
                    )}
                  </button>
                )}
                <button
                  type="button"
                  aria-label={text.dismiss(title)}
                  className={iconButton}
                  onClick={() => dismiss(key)}
                >
                  <X aria-hidden className="size-3.5" />
                </button>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ol>
    </motion.section>
  );
}
