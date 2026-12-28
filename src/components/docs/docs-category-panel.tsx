import { gsap } from "gsap";
import { useLayoutEffect, useRef, type ReactNode } from "react";

const CATEGORY_MOTION = {
  openDuration: 0.62,
  closeDuration: 0.484,
  revealDuration: 0.43,
  hideDuration: 0.22,
  offset: -7,
} as const;

/**
 * GSAP light-rebound category accordion (adapted from LeiBox DESIGN.md:
 * 620ms back.out(1.2) height open, 484ms power2.inOut close, seamless reversal).
 */
export function DocsCategoryPanel({
  id,
  category,
  expanded,
  reducedMotion,
  children,
}: {
  id: string;
  category: string;
  expanded: boolean;
  reducedMotion: boolean;
  children: ReactNode;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const initialized = useRef(false);

  useLayoutEffect(() => {
    const element = panel.current;
    const content = list.current;
    if (!element || !content) return;
    const items = [...content.children];

    if (!initialized.current) {
      initialized.current = true;
      gsap.set(element, { height: expanded ? "auto" : 0 });
      gsap.set(items, { opacity: expanded ? 1 : 0, y: expanded ? 0 : CATEGORY_MOTION.offset });
      return;
    }

    const finish = () => {
      if (expanded) gsap.set(element, { height: "auto" });
    };

    if (expanded && element.offsetHeight === 0) {
      gsap.set(items, { opacity: 0, y: CATEGORY_MOTION.offset });
    }

    gsap.to(element, {
      height: expanded ? content.offsetHeight : 0,
      duration: reducedMotion
        ? 0
        : expanded
          ? CATEGORY_MOTION.openDuration
          : CATEGORY_MOTION.closeDuration,
      ease: expanded ? "back.out(1.2)" : "power2.inOut",
      overwrite: true,
      onComplete: finish,
    });

    gsap.to(items, {
      opacity: expanded ? 1 : 0,
      y: expanded ? 0 : CATEGORY_MOTION.offset,
      duration: reducedMotion
        ? 0
        : expanded
          ? CATEGORY_MOTION.revealDuration
          : CATEGORY_MOTION.hideDuration,
      ease: "power3.out",
      overwrite: true,
    });

    return () => {
      gsap.killTweensOf([element, ...items]);
    };
  }, [expanded, reducedMotion]);

  return (
    <div
      ref={panel}
      id={id}
      data-sidebar-category-panel={category}
      aria-hidden={!expanded}
      inert={!expanded}
      className="overflow-hidden"
    >
      <ul ref={list} className="space-y-0.5 border-l border-border/70 py-1 pl-2 ml-4">
        {children}
      </ul>
    </div>
  );
}
