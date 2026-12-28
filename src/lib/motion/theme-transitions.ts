import { loadThemeSweep, type GlassTheme } from "@/lib/liquid-glass/theme-turn";

export { warmThemeSweep } from "@/lib/liquid-glass/theme-turn";
export type ThemeMotionMode = "iris" | "ripple";

const colors = {
  light: ["#0f172a", "#38bdf8", "#cbd5e1", "#f8fafc"],
  dark: ["#09090b", "#6366f1", "#94a3b8", "#e2e8f0"],
};

let activeIris: ViewTransition | undefined;

function iris(control: HTMLElement | undefined, change: () => void) {
  const root = document.documentElement;
  const rect = control?.getBoundingClientRect();
  const x = rect ? rect.left + rect.width / 2 : innerWidth / 2;
  const y = rect ? rect.top + rect.height / 2 : innerHeight / 2;
  const radius = Math.ceil(Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)));
  const ring = document.createElement("div");
  ring.setAttribute("aria-hidden", "true");
  // A separate snapshot keeps the hairline above both page images.
  Object.assign(ring.style, {
    position: "fixed", pointerEvents: "none", zIndex: "9999",
    left: `${x - radius}px`, top: `${y - radius}px`,
    width: `${2 * radius}px`, height: `${2 * radius}px`,
    viewTransitionName: "cue-iris-ring",
  });
  root.dataset.cuekitThemeIris = "active";
  const transition = document.startViewTransition(() => {
    change();
    document.body.append(ring);
  });
  activeIris = transition;
  const animations: Animation[] = [];
  const cleanup = () => {
    animations.forEach((animation) => animation.cancel());
    ring.remove();
    if (activeIris === transition) {
      activeIris = undefined;
      delete root.dataset.cuekitThemeIris;
    }
  };
  void transition.finished.then(cleanup, cleanup);
  void transition.ready.then(() => {
    const timing = { duration: 520, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "both" } as const;
    animations.push(root.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
      { ...timing, pseudoElement: "::view-transition-new(root)" },
    ));
    animations.push(root.animate(
      { transform: ["scale(0)", "scale(1)"], opacity: [0.9, 0.65, 0] },
      { ...timing, pseudoElement: "::view-transition-new(cue-iris-ring)" },
    ));
  }).catch(() => transition.skipTransition());
}

export function runThemeTransition(
  mode: ThemeMotionMode,
  next: GlassTheme,
  control: HTMLElement | undefined,
  change: () => void,
) {
  activeIris?.skipTransition();
  if (document.hidden || matchMedia("(prefers-reduced-motion: reduce)").matches ||
      typeof document.startViewTransition !== "function" || document.documentElement.hasAttribute("data-sweep")) {
    change();
    return;
  }
  if (mode === "iris") {
    iris(control, change);
    return;
  }
  if (!control) {
    change();
    return;
  }
  void loadThemeSweep().then(({ sweepFrom, sweepPage }) => {
    const started = sweepPage({
      ...sweepFrom(control, "center"),
      from: "center",
      colors: colors[next],
      tune: { look: "wave", gather: 220, hold: 1, strike: 1, snap: 180, release: 140, run: 1100 },
      work: Promise.resolve(),
      change,
    });
    if (!started) change();
  }, change);
}
