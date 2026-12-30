"use client";

import * as React from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { Code2, Globe, Mic, Share, Sparkles, Wand2 } from "lucide-react";

const reduceMotionQuery = "(prefers-reduced-motion: reduce)";

function observeReducedMotion(notify: () => void) {
  const preference = window.matchMedia(reduceMotionQuery);
  preference.addEventListener("change", notify);
  return () => preference.removeEventListener("change", notify);
}

function readReducedMotion() {
  return window.matchMedia(reduceMotionQuery).matches;
}

export interface DockCommandItem {
  id: string;
  label: string;
  shortcut?: string;
  icon: React.ComponentType<{ className?: string }>;
}

export interface MagneticCommandDockProps {
  items?: DockCommandItem[];
  activeId?: string;
  onSelect?: (item: DockCommandItem) => void;
  /** Accessible name for the toolbar. Defaults to Chinese; pass a localized string. */
  ariaLabel?: string;
  className?: string;
}

/** Fallback commands (Chinese). Pass `items` to localize or customize. */
const DEFAULT_ITEMS: DockCommandItem[] = [
  { id: "reason", label: "深度推理", shortcut: "R", icon: Sparkles },
  { id: "search", label: "联网检索", shortcut: "S", icon: Globe },
  { id: "code", label: "生成代码", shortcut: "C", icon: Code2 },
  { id: "rewrite", label: "润色文本", shortcut: "W", icon: Wand2 },
  { id: "voice", label: "语音对话", shortcut: "V", icon: Mic },
  { id: "share", label: "导出分享", shortcut: "E", icon: Share },
];

const BASE_SIZE = 42;
const MAX_SIZE = 58;
const INFLUENCE_PX = 120;

function DockIconButton({
  item,
  mouseX,
  active,
  reduced,
  onSelect,
}: {
  item: DockCommandItem;
  mouseX: MotionValue<number>;
  active: boolean;
  reduced: boolean;
  onSelect?: (item: DockCommandItem) => void;
}) {
  const ref = React.useRef<HTMLButtonElement>(null);
  const [hovered, setHovered] = React.useState(false);

  const distance = useTransform(mouseX, (val) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect || !Number.isFinite(val)) return INFLUENCE_PX * 2;
    return val - (rect.left + rect.width / 2);
  });

  const targetSize = useTransform(distance, (d) => {
    if (reduced) return BASE_SIZE;
    const abs = Math.abs(d);
    if (abs >= INFLUENCE_PX) return BASE_SIZE;
    const gaussian = Math.exp(-(d * d) / (2 * (INFLUENCE_PX * 0.42) ** 2));
    return BASE_SIZE + (MAX_SIZE - BASE_SIZE) * gaussian;
  });

  const size = useSpring(targetSize, { stiffness: 360, damping: 24, mass: 0.35 });
  const Icon = item.icon;

  return (
    <div className="relative flex flex-col items-center">
      <AnimatePresence>
        {hovered && (
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? undefined : { opacity: 0, y: 3 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute -top-9 z-20 flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-border bg-popover px-2.5 py-1 text-[11.5px] font-medium text-popover-foreground shadow-md"
          >
            <span>{item.label}</span>
            {item.shortcut && (
              <kbd className="rounded-md border border-border bg-muted px-1 font-mono text-[10px] leading-none text-muted-foreground">
                {item.shortcut}
              </kbd>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        ref={ref}
        type="button"
        aria-label={item.label}
        aria-pressed={active}
        style={{ width: reduced ? BASE_SIZE : size, height: reduced ? BASE_SIZE : size }}
        whileTap={reduced ? undefined : { scale: 0.9 }}
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
        onClick={() => onSelect?.(item)}
        className={[
          "relative flex cursor-pointer items-center justify-center rounded-2xl border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring @max-[330px]:size-[34px]! @max-[330px]:rounded-xl",
          active
            ? "border-foreground bg-foreground text-background shadow-sm"
            : "border-border/80 bg-background text-foreground/80 hover:border-foreground/30 hover:text-foreground",
        ].join(" ")}
      >
        <Icon className="size-[44%]" />
        {active && (
          <span
            aria-hidden="true"
            className="absolute -bottom-1.5 size-1 rounded-full bg-foreground"
          />
        )}
      </motion.button>
    </div>
  );
}

export function MagneticCommandDock({
  items = DEFAULT_ITEMS,
  activeId,
  onSelect,
  ariaLabel = "AI 快捷指令坞",
  className = "",
}: MagneticCommandDockProps) {
  const mouseX = useMotionValue(Infinity);
  const reduced = React.useSyncExternalStore(observeReducedMotion, readReducedMotion, () => true);

  React.useEffect(() => {
    if (reduced) mouseX.jump(Infinity);
  }, [reduced, mouseX]);

  return (
    <div className="@container flex w-full min-w-0 justify-center">
      <div
        role="toolbar"
        aria-label={ariaLabel}
        onPointerMove={(event) => {
          if (event.pointerType === "mouse" && !reduced) mouseX.set(event.clientX);
        }}
        onPointerLeave={() => mouseX.set(Infinity)}
        className={[
          "inline-flex min-h-[62px] max-w-full flex-wrap items-end justify-center gap-2 rounded-3xl border border-border/85 bg-card/90 px-3 py-2.5 @max-[330px]:min-h-0 @max-[330px]:gap-1 @max-[330px]:px-2 @max-[250px]:gap-0.5 @max-[250px]:px-1.5 @max-[228px]:grid @max-[228px]:grid-cols-3 shadow-[0_8px_30px_rgba(0,0,0,0.06)] backdrop-blur-md dark:shadow-[0_8px_30px_rgba(0,0,0,0.35)]",
          className,
        ]
          .filter(Boolean)
          .join(" ")}
      >
        {items.map((item) => (
          <DockIconButton
            key={item.id}
            item={item}
            mouseX={mouseX}
            active={activeId === item.id}
            reduced={reduced}
            onSelect={onSelect}
          />
        ))}
      </div>
    </div>
  );
}
