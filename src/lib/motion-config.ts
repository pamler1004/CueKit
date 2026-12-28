/**
 * Shared light-rebound motion tokens across CueKit.
 * Matches DESIGN.md (adapted from LeiBox's floating menu rebound curve).
 */
export const MENU_POPUP_MOTION = {
  closed: { opacity: 0, y: -4, scale: 0.96 },
  open: { opacity: 1, y: 0, scale: 1 },
  enter: { duration: 0.28, ease: [0.34, 1.56, 0.64, 1] as const },
  exit: { duration: 0.16, ease: [0.4, 0, 1, 1] as const },
} as const;

export const SPRING_SNAPPY = {
  type: "spring" as const,
  stiffness: 420,
  damping: 32,
  mass: 0.9,
};

export const SPRING_GENTLE = {
  type: "spring" as const,
  stiffness: 340,
  damping: 28,
};
