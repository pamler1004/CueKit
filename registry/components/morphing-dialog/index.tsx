"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { X } from "lucide-react";

interface OriginSnapshot {
  deltaX: number;
  deltaY: number;
  originWidth: number;
  originRadius: number;
  targetWidth: number;
}

const SPRING_MORPH = {
  type: "spring" as const,
  stiffness: 420,
  damping: 34,
  mass: 0.9,
};

const EASE_ENTER: [number, number, number, number] = [0.22, 1, 0.36, 1];
const EASE_EXIT: [number, number, number, number] = [0.4, 0, 1, 1];

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(", ");

export interface MorphingDialogProps {
  /** Custom content rendered inside the trigger button. */
  trigger: ReactNode;
  /** Modal heading shown in the expanded dialog header. */
  title: string;
  /** Optional concise description below the heading. */
  description?: string;
  /** Optional eyebrow pill above the title. */
  badge?: ReactNode;
  /** Main dialog body content. */
  children: ReactNode;
  /** Optional footer slot (e.g. confirm / cancel actions). */
  footer?: ReactNode;
  /** Controlled open state. */
  open?: boolean;
  /** Initial open state for uncontrolled usage. */
  defaultOpen?: boolean;
  /** Fired whenever open state changes. */
  onOpenChange?: (open: boolean) => void;
  /** Maximum modal width in pixels (clamped to viewport). */
  maxWidth?: number;
  /** Accessible label for the close button. */
  closeLabel?: string;
  /** Extra classes applied to the trigger button. */
  triggerClassName?: string;
  /** Extra classes applied to the expanded modal panel. */
  dialogClassName?: string;
}

export function MorphingDialog({
  trigger,
  title,
  description,
  badge,
  children,
  footer,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  maxWidth = 460,
  closeLabel = "Close dialog",
  triggerClassName = "",
  dialogClassName = "",
}: MorphingDialogProps) {
  const prefersReducedMotion = useReducedMotion();
  const dialogId = useId();
  const titleId = useId();
  const descriptionId = useId();

  const isControlled = controlledOpen !== undefined;
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const isOpen = isControlled ? controlledOpen : uncontrolledOpen;

  const [mounted, setMounted] = useState(false);
  const [origin, setOrigin] = useState<OriginSnapshot | null>(null);

  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const captureOrigin = useCallback((): OriginSnapshot => {
    if (typeof window === "undefined") {
      return {
        deltaX: 0,
        deltaY: 0,
        originWidth: Math.min(maxWidth, 320),
        originRadius: 12,
        targetWidth: maxWidth,
      };
    }

    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const targetWidth = Math.min(maxWidth, Math.max(280, viewportWidth - 32));
    const el = triggerRef.current;

    if (!el) {
      return {
        deltaX: 0,
        deltaY: 12,
        originWidth: Math.min(260, targetWidth),
        originRadius: 12,
        targetWidth,
      };
    }

    const rect = el.getBoundingClientRect();
    const computedRadius = Number.parseFloat(window.getComputedStyle(el).borderRadius);
    const originRadius = Number.isFinite(computedRadius)
      ? Math.min(computedRadius, Math.min(rect.height / 2, 24))
      : 12;

    const originCenterX = rect.left + rect.width / 2;
    const originCenterY = rect.top + rect.height / 2;

    return {
      deltaX: originCenterX - viewportWidth / 2,
      deltaY: originCenterY - viewportHeight / 2,
      originWidth: Math.min(targetWidth, Math.max(rect.width, 140)),
      originRadius,
      targetWidth,
    };
  }, [maxWidth]);

  const setOpenState = useCallback(
    (next: boolean) => {
      if (next) {
        setOrigin(captureOrigin());
      }
      if (!isControlled) {
        setUncontrolledOpen(next);
      }
      onOpenChange?.(next);
    },
    [captureOrigin, isControlled, onOpenChange],
  );

  // Sync origin snapshot when controlled `open` flips from false -> true externally.
  useLayoutEffect(() => {
    if (isOpen && !wasOpenRef.current) {
      setOrigin(captureOrigin());
    }
  }, [isOpen, captureOrigin]);

  // Keep targetWidth responsive if viewport resizes while open.
  useEffect(() => {
    if (!isOpen) return;
    const handleResize = () => {
      setOrigin(captureOrigin());
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [isOpen, captureOrigin]);

  // Body scroll lock, Escape dismissal, focus trap, and focus restoration.
  useEffect(() => {
    if (!isOpen) {
      if (wasOpenRef.current) {
        wasOpenRef.current = false;
        triggerRef.current?.focus();
      }
      return;
    }

    wasOpenRef.current = true;

    const previousOverflow = document.body.style.overflow;
    const previousPaddingRight = document.body.style.paddingRight;
    const scrollbarGap = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = "hidden";
    if (scrollbarGap > 0) {
      document.body.style.paddingRight = `${scrollbarGap}px`;
    }

    const focusTimer = window.requestAnimationFrame(() => {
      const dialog = dialogRef.current;
      if (!dialog) return;
      const focusables = dialog.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR);
      if (focusables.length > 0) {
        focusables[0].focus();
      } else {
        dialog.focus();
      }
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpenState(false);
        return;
      }

      if (event.key === "Tab") {
        const dialog = dialogRef.current;
        if (!dialog) return;
        const focusables = Array.from(
          dialog.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
        ).filter((node) => node.offsetParent !== null);

        if (focusables.length === 0) {
          event.preventDefault();
          dialog.focus();
          return;
        }

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement as HTMLElement | null;

        if (event.shiftKey) {
          if (!active || active === first || !dialog.contains(active)) {
            event.preventDefault();
            last.focus();
          }
        } else if (!active || active === last || !dialog.contains(active)) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.cancelAnimationFrame(focusTimer);
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      document.body.style.paddingRight = previousPaddingRight;
    };
  }, [isOpen, setOpenState]);

  const snapshot: OriginSnapshot = origin ?? {
    deltaX: 0,
    deltaY: 12,
    originWidth: Math.min(260, maxWidth),
    originRadius: 12,
    targetWidth: maxWidth,
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls={isOpen ? dialogId : undefined}
        onClick={() => setOpenState(true)}
        className={`cursor-pointer text-left transition-[opacity,background-color,border-color,transform] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.97] ${
          isOpen ? "pointer-events-none opacity-0" : "opacity-100"
        } ${triggerClassName}`}
      >
        {trigger}
      </button>

      {mounted &&
        createPortal(
          <AnimatePresence>
            {isOpen && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                <motion.div
                  key="morphing-dialog-backdrop"
                  aria-hidden="true"
                  onClick={() => setOpenState(false)}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={
                    prefersReducedMotion
                      ? { duration: 0 }
                      : { duration: 0.2, ease: EASE_ENTER }
                  }
                  className="fixed inset-0 bg-background/65 backdrop-blur-sm dark:bg-background/75"
                />

                <motion.div
                  ref={dialogRef}
                  key="morphing-dialog-shell"
                  id={dialogId}
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby={titleId}
                  aria-describedby={description ? descriptionId : undefined}
                  tabIndex={-1}
                  initial={
                    prefersReducedMotion
                      ? {
                          opacity: 0,
                          x: 0,
                          y: 0,
                          width: snapshot.targetWidth,
                          borderRadius: 16,
                        }
                      : {
                          opacity: 0.88,
                          x: snapshot.deltaX,
                          y: snapshot.deltaY,
                          width: snapshot.originWidth,
                          borderRadius: snapshot.originRadius,
                        }
                  }
                  animate={{
                    opacity: 1,
                    x: 0,
                    y: 0,
                    width: snapshot.targetWidth,
                    borderRadius: 16,
                  }}
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0, transition: { duration: 0 } }
                      : {
                          opacity: 0,
                          x: snapshot.deltaX,
                          y: snapshot.deltaY,
                          width: snapshot.originWidth,
                          borderRadius: snapshot.originRadius,
                          transition: {
                            x: SPRING_MORPH,
                            y: SPRING_MORPH,
                            width: SPRING_MORPH,
                            borderRadius: SPRING_MORPH,
                            opacity: { duration: 0.16, ease: EASE_EXIT },
                          },
                        }
                  }
                  transition={
                    prefersReducedMotion
                      ? { duration: 0 }
                      : {
                          x: SPRING_MORPH,
                          y: SPRING_MORPH,
                          width: SPRING_MORPH,
                          borderRadius: SPRING_MORPH,
                          opacity: { duration: 0.16, ease: EASE_ENTER },
                        }
                  }
                  className={`relative z-10 max-h-[85vh] overflow-hidden border border-border bg-card text-card-foreground shadow-[0_14px_40px_rgba(0,0,0,0.12)] outline-none dark:shadow-[0_18px_52px_rgba(0,0,0,0.48)] ${dialogClassName}`}
                >
                  {/* Fixed inner width prevents line reflow or font warping while the shell expands */}
                  <motion.div
                    style={{ width: snapshot.targetWidth }}
                    initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: 4, transition: { duration: 0.1, ease: EASE_EXIT } }
                    }
                    transition={
                      prefersReducedMotion
                        ? { duration: 0 }
                        : { duration: 0.2, delay: 0.04, ease: EASE_ENTER }
                    }
                    className="flex max-h-[85vh] flex-col"
                  >
                    <div className="flex items-start justify-between gap-4 border-b border-border/80 px-5 py-4">
                      <div className="min-w-0 space-y-1">
                        {badge && <div className="mb-1.5">{badge}</div>}
                        <h2
                          id={titleId}
                          className="text-[16px] font-semibold tracking-tight text-foreground"
                        >
                          {title}
                        </h2>
                        {description && (
                          <p
                            id={descriptionId}
                            className="text-[13px] leading-relaxed text-muted-foreground"
                          >
                            {description}
                          </p>
                        )}
                      </div>

                      <button
                        ref={closeButtonRef}
                        type="button"
                        aria-label={closeLabel}
                        onClick={() => setOpenState(false)}
                        className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-transparent text-muted-foreground transition-[background-color,color,transform] duration-150 hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.96]"
                      >
                        <X className="size-4" strokeWidth={1.75} />
                      </button>
                    </div>

                    <div className="overflow-y-auto px-5 py-4">{children}</div>

                    {footer && (
                      <div className="flex items-center justify-end gap-2 border-t border-border/80 bg-muted/35 px-5 py-3.5">
                        {footer}
                      </div>
                    )}
                  </motion.div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
}
