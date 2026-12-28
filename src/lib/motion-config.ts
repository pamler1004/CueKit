/**
 * CueKit precision motion tokens — crisp, taut damping (220–360ms).
 */
export const MENU_POPUP_MOTION = {
  closed: { opacity: 0, y: -5, scale: 0.97 },
  open: { opacity: 1, y: 0, scale: 1 },
  enter: { duration: 0.22, ease: [0.22, 1, 0.36, 1] as const },
  exit: { duration: 0.14, ease: [0.4, 0, 1, 1] as const },
} as const;

export const SPRING_SNAPPY = {
  type: "spring" as const,
  stiffness: 460,
  damping: 34,
  mass: 0.85,
};

export const SPRING_GENTLE = {
  type: "spring" as const,
  stiffness: 360,
  damping: 30,
};
