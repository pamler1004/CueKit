import * as React from "react";
import { Plus } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

export type LiquidMenuLayout = "radial" | "arc" | "line";
export type LiquidViscosity = "subtle" | "medium" | "liquid";

export interface LiquidMetaballItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  disabled?: boolean;
}

export interface LiquidMetaballMenuProps {
  /** Action droplets emerging from the central trigger (recommended 3–6 items) */
  items: LiquidMetaballItem[];
  /** Controlled open state */
  open?: boolean;
  /** Initial open state when uncontrolled */
  defaultOpen?: boolean;
  /** Fired whenever the open state changes */
  onOpenChange?: (open: boolean) => void;
  /** Fired when an action bubble is activated */
  onSelect?: (id: string) => void;
  /** Spatial arrangement of emerging droplets */
  layout?: LiquidMenuLayout;
  /** Radial distance in px (or inter-bubble spacing in line mode) */
  radius?: number;
  /** Surface-tension fusion intensity */
  viscosity?: LiquidViscosity;
  /** Automatically close after selecting an item */
  closeOnSelect?: boolean;
  /** Custom icon inside the central trigger when closed (rotates 45° on open) */
  triggerIcon?: React.ReactNode;
  /** Accessible label for the central trigger button */
  ariaLabel?: string;
  disabled?: boolean;
  className?: string;
}

const VISCOSITY_PRESETS: Record<LiquidViscosity, { blur: number; matrix: string }> = {
  subtle: {
    blur: 6.5,
    matrix: "1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -9",
  },
  medium: {
    blur: 8.5,
    matrix: "1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -8.5",
  },
  liquid: {
    blur: 10.5,
    matrix: "1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -7.5",
  },
};

const TRIGGER_SIZE = 52;
const ITEM_SIZE = 44;
const TRIGGER_R = TRIGGER_SIZE / 2;
const ITEM_R = ITEM_SIZE / 2;

function computeOffsets(
  count: number,
  layout: LiquidMenuLayout,
  radius: number,
): Array<{ x: number; y: number }> {
  if (count <= 0) return [];

  if (layout === "radial") {
    return Array.from({ length: count }, (_, i) => {
      const angle = -Math.PI / 2 + (i * Math.PI * 2) / count;
      return {
        x: Math.round(Math.cos(angle) * radius * 10) / 10,
        y: Math.round(Math.sin(angle) * radius * 10) / 10,
      };
    });
  }

  if (layout === "arc") {
    const startDeg = -162;
    const endDeg = -18;
    return Array.from({ length: count }, (_, i) => {
      const t = count === 1 ? 0.5 : i / (count - 1);
      const rad = ((startDeg + (endDeg - startDeg) * t) * Math.PI) / 180;
      return {
        x: Math.round(Math.cos(rad) * radius * 10) / 10,
        y: Math.round(Math.sin(rad) * radius * 10) / 10,
      };
    });
  }

  // "line": symmetric horizontal emergence around the central trigger
  const spacing = Math.max(54, Math.round(radius * 0.72));
  const leftCount = Math.floor(count / 2);
  const offsets: Array<{ x: number; y: number }> = [];
  for (let i = 0; i < count; i += 1) {
    if (i < leftCount) {
      const slot = leftCount - i;
      offsets.push({ x: -slot * spacing, y: 0 });
    } else {
      const slot = i - leftCount + 1;
      offsets.push({ x: slot * spacing, y: 0 });
    }
  }
  return offsets;
}

export function LiquidMetaballMenu({
  items,
  open,
  defaultOpen = false,
  onOpenChange,
  onSelect,
  layout = "radial",
  radius = 82,
  viscosity = "medium",
  closeOnSelect = true,
  triggerIcon,
  ariaLabel = "Toggle liquid action menu",
  disabled = false,
  className = "",
}: LiquidMetaballMenuProps) {
  const prefersReduced = useReducedMotion();
  const rawId = React.useId().replace(/:/g, "");
  const filterId = `cuekit-metaball-${rawId}`;
  const menuId = `cuekit-metaball-menu-${rawId}`;

  const [innerOpen, setInnerOpen] = React.useState(defaultOpen);
  const isOpen = open ?? innerOpen;
  const [hoveredId, setHoveredId] = React.useState<string | null>(null);
  const [focusedId, setFocusedId] = React.useState<string | null>(null);

  const rootRef = React.useRef<HTMLDivElement>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const itemRefs = React.useRef<Array<HTMLButtonElement | null>>([]);

  const setOpenState = React.useCallback(
    (next: boolean) => {
      if (open === undefined) setInnerOpen(next);
      onOpenChange?.(next);
      if (!next) {
        setHoveredId(null);
        setFocusedId(null);
      }
    },
    [open, onOpenChange],
  );

  // Close on Escape or outside pointer press while open
  React.useEffect(() => {
    if (!isOpen) return;

    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpenState(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpenState(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, setOpenState]);

  const offsets = React.useMemo(
    () => computeOffsets(items.length, layout, radius),
    [items.length, layout, radius],
  );

  // Compute tight, balanced stage bounds around the trigger and satellites with filter bleed room
  const stage = React.useMemo(() => {
    let minX = -TRIGGER_R;
    let maxX = TRIGGER_R;
    let minY = -TRIGGER_R;
    let maxY = TRIGGER_R;
    for (const pt of offsets) {
      minX = Math.min(minX, pt.x - ITEM_R);
      maxX = Math.max(maxX, pt.x + ITEM_R);
      minY = Math.min(minY, pt.y - ITEM_R);
      maxY = Math.max(maxY, pt.y + ITEM_R);
    }
    const padX = 36;
    const padTop = 36;
    const padBottom = layout === "arc" ? 28 : 36;
    const width = Math.ceil(maxX - minX + padX * 2);
    const height = Math.ceil(maxY - minY + padTop + padBottom);
    const originX = Math.round(-minX + padX);
    const originY = Math.round(-minY + padTop);
    return { width, height, originX, originY };
  }, [offsets, layout]);

  const preset = VISCOSITY_PRESETS[viscosity];

  const getDropletTransition = (index: number) => {
    if (prefersReduced) {
      return { duration: 0.14, ease: [0.22, 1, 0.36, 1] as const };
    }
    const staggerIndex = isOpen ? index : Math.max(0, items.length - 1 - index);
    return {
      type: "spring" as const,
      stiffness: isOpen ? 310 : 380,
      damping: isOpen ? 23 : 30,
      mass: 0.85,
      delay: staggerIndex * 0.028,
    };
  };

  const handleToggle = () => {
    if (disabled) return;
    setOpenState(!isOpen);
  };

  const handleSelect = (item: LiquidMetaballItem) => {
    if (disabled || item.disabled) return;
    onSelect?.(item.id);
    if (closeOnSelect) {
      setOpenState(false);
      triggerRef.current?.focus();
    }
  };

  const handleItemKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (!isOpen || items.length === 0) return;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      for (let step = 1; step <= items.length; step += 1) {
        const nextIdx = (index + step) % items.length;
        if (!items[nextIdx].disabled) {
          itemRefs.current[nextIdx]?.focus();
          break;
        }
      }
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      for (let step = 1; step <= items.length; step += 1) {
        const prevIdx = (index - step + items.length) % items.length;
        if (!items[prevIdx].disabled) {
          itemRefs.current[prevIdx]?.focus();
          break;
        }
      }
    }
  };

  const handleTriggerKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if ((event.key === "ArrowDown" || event.key === "ArrowRight") && isOpen) {
      event.preventDefault();
      const firstEnabled = items.findIndex((item) => !item.disabled);
      if (firstEnabled >= 0) itemRefs.current[firstEnabled]?.focus();
    }
  };

  return (
    <div
      ref={rootRef}
      style={{ width: stage.width, height: stage.height }}
      className={`relative inline-block select-none ${className}`}
    >
      {/* Layer 1: True SVG Gooey Liquid Backdrop (feGaussianBlur + feColorMatrix) */}
      <svg
        aria-hidden
        width={stage.width}
        height={stage.height}
        viewBox={`0 0 ${stage.width} ${stage.height}`}
        className="pointer-events-none absolute inset-0 overflow-visible"
      >
        <defs>
          <filter
            id={filterId}
            x="-40%"
            y="-40%"
            width="180%"
            height="180%"
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur in="SourceGraphic" stdDeviation={preset.blur} result="blur" />
            <feColorMatrix in="blur" mode="matrix" values={preset.matrix} result="goo" />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>

        <g
          filter={prefersReduced ? undefined : `url(#${filterId})`}
          className="fill-foreground"
        >
          <g transform={`translate(${stage.originX}, ${stage.originY})`}>
            {/* Satellite liquid droplets emerging from & fusing into the center */}
            {items.map((item, index) => {
              const pt = offsets[index] ?? { x: 0, y: 0 };
              const active = hoveredId === item.id || focusedId === item.id;
              return (
                <motion.g
                  key={item.id}
                  initial={false}
                  animate={{
                    x: isOpen ? pt.x : 0,
                    y: isOpen ? pt.y : 0,
                    scale: isOpen ? (active && !prefersReduced ? 1.09 : 1) : 0.72,
                  }}
                  transition={getDropletTransition(index)}
                >
                  <circle cx={0} cy={0} r={ITEM_R} />
                </motion.g>
              );
            })}

            {/* Central trigger orb — subtly yields mass when droplets pinch off */}
            <motion.g
              initial={false}
              animate={{
                scale: isOpen ? 0.92 : 1,
              }}
              transition={
                prefersReduced
                  ? { duration: 0.14 }
                  : { type: "spring", stiffness: 380, damping: 24, mass: 0.7 }
              }
            >
              <circle cx={0} cy={0} r={TRIGGER_R} />
            </motion.g>
          </g>
        </g>
      </svg>

      {/* Layer 2: Razor-Sharp Non-Blurred Interactive Overlay */}
      <div
        id={menuId}
        role="menu"
        aria-hidden={!isOpen}
        style={{ left: stage.originX, top: stage.originY }}
        className="pointer-events-none absolute"
      >
        {items.map((item, index) => {
          const pt = offsets[index] ?? { x: 0, y: 0 };
          const active = hoveredId === item.id || focusedId === item.id;
          // Position tooltip outward so it never collides with adjacent bubbles
          const tooltipAbove = layout === "line" || pt.y <= 12;

          return (
            <motion.div
              key={item.id}
              initial={false}
              animate={{
                x: isOpen ? pt.x : 0,
                y: isOpen ? pt.y : 0,
                scale: isOpen ? (active && !prefersReduced ? 1.09 : 1) : 0.72,
                opacity: isOpen ? 1 : 0,
              }}
              transition={getDropletTransition(index)}
              className="absolute -top-[22px] -left-[22px] size-11"
            >
              <button
                ref={(el) => {
                  itemRefs.current[index] = el;
                }}
                type="button"
                role="menuitem"
                tabIndex={isOpen && !item.disabled ? 0 : -1}
                disabled={disabled || item.disabled}
                aria-label={item.label}
                onClick={() => handleSelect(item)}
                onMouseEnter={() => setHoveredId(item.id)}
                onMouseLeave={() => setHoveredId((prev) => (prev === item.id ? null : prev))}
                onFocus={() => setFocusedId(item.id)}
                onBlur={() => setFocusedId((prev) => (prev === item.id ? null : prev))}
                onKeyDown={(event) => handleItemKeyDown(event, index)}
                className={`relative flex size-11 cursor-pointer items-center justify-center rounded-full bg-transparent text-background outline-none transition-transform duration-150 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-45 motion-safe:active:scale-[0.94] ${
                  isOpen ? "pointer-events-auto" : "pointer-events-none"
                }`}
              >
                <span className="flex items-center justify-center [&>svg]:size-[18px]" aria-hidden>
                  {item.icon}
                </span>
              </button>

              {/* Crisp floating label chip outside the SVG goo filter */}
              <span
                aria-hidden
                className={`pointer-events-none absolute left-1/2 z-30 -translate-x-1/2 whitespace-nowrap rounded-full border border-border bg-card px-2.5 py-0.5 text-[11px] font-medium text-foreground shadow-[0_4px_12px_rgba(0,0,0,0.08)] transition-all duration-150 ${
                  tooltipAbove ? "-top-8" : "-bottom-8"
                } ${isOpen && active ? "translate-y-0 opacity-100" : tooltipAbove ? "translate-y-1 opacity-0" : "-translate-y-1 opacity-0"}`}
              >
                {item.label}
              </span>
            </motion.div>
          );
        })}
      </div>

      {/* Central crisp trigger button */}
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={isOpen}
        aria-haspopup="menu"
        aria-controls={menuId}
        aria-label={ariaLabel}
        disabled={disabled}
        onClick={handleToggle}
        onKeyDown={handleTriggerKeyDown}
        style={{
          left: stage.originX - TRIGGER_R,
          top: stage.originY - TRIGGER_R,
          width: TRIGGER_SIZE,
          height: TRIGGER_SIZE,
        }}
        className="absolute z-20 flex cursor-pointer items-center justify-center rounded-full bg-transparent text-background outline-none transition-transform duration-150 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 motion-safe:active:scale-[0.95]"
      >
        <motion.span
          aria-hidden
          initial={false}
          animate={{ rotate: isOpen ? 45 : 0 }}
          transition={
            prefersReduced
              ? { duration: 0.14 }
              : { type: "spring", stiffness: 420, damping: 28 }
          }
          className="flex items-center justify-center [&>svg]:size-5"
        >
          {triggerIcon ?? <Plus className="size-5" strokeWidth={2.2} />}
        </motion.span>
      </button>
    </div>
  );
}

export default LiquidMetaballMenu;
