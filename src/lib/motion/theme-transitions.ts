export type CueTheme = "light" | "dark";

let activeIris: ViewTransition | undefined;

/**
 * Cue Iris — CueKit's signature theme transition.
 * Expands a circular iris + fine monochrome ring from the theme trigger button
 * over 520ms via the native View Transitions API (zero WebGL overhead).
 */
export function runCueIrisThemeTransition(
  control: HTMLElement | undefined,
  change: () => void,
) {
  activeIris?.skipTransition();

  if (
    document.hidden ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    typeof document.startViewTransition !== "function"
  ) {
    change();
    return;
  }

  const root = document.documentElement;
  const rect = control?.getBoundingClientRect();
  const x = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
  const y = rect ? rect.top + rect.height / 2 : window.innerHeight / 2;
  const radius = Math.ceil(
    Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y)),
  );

  const ring = document.createElement("div");
  ring.setAttribute("aria-hidden", "true");
  Object.assign(ring.style, {
    position: "fixed",
    pointerEvents: "none",
    zIndex: "9999",
    left: `${x - radius}px`,
    top: `${y - radius}px`,
    width: `${2 * radius}px`,
    height: `${2 * radius}px`,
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
  void transition.ready
    .then(() => {
      const timing = {
        duration: 520,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        fill: "both",
      } as const;
      animations.push(
        root.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${radius}px at ${x}px ${y}px)`,
            ],
          },
          { ...timing, pseudoElement: "::view-transition-new(root)" },
        ),
      );
      animations.push(
        root.animate(
          { transform: ["scale(0)", "scale(1)"], opacity: [0.9, 0.65, 0] },
          { ...timing, pseudoElement: "::view-transition-new(cue-iris-ring)" },
        ),
      );
    })
    .catch(() => transition.skipTransition());
}
