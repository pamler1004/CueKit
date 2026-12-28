// Adapted from bilalgursen/liquid-glass (MIT) & LeiBox theme-turn configuration.
// Preserves original gather/snap/release/sweep timing and dual cosine palettes.
export const THEME_TURN = {
  look: "band" as const,
  gather: 620,
  hold: 1,
  strike: 1,
  snap: 440,
  release: 220,
  run: 2700,
  tight: 28,
  curve: 0.12,
  alpha: 1.1,
  brightness: 1.15,
  dim: 1.15,
  swell: 0.15,
  tones: 0,
  soft: 1.2,
  dusk: 0.09,
};

export const THEME_PALETTE = {
  dark: {
    a: [0.6845, 0.4668, 0.5485],
    b: [0.3523, 0.3275, 0.4449],
    c: [0.5, 0.5, 0.5],
    d: [0.8777, 0.2144, 0.525],
  },
  light: {
    a: [0.2145, 0.5587, 0.8347],
    b: [0.258, 0.2285, 0.173],
    c: [0.5, 0.5, 0.5],
    d: [0.3511, 0.9302, 0.6401],
  },
};

export type GlassTheme = "light" | "dark";

export const loadThemeSweep = () => import("@/lib/liquid-glass/glass-sweep");
export const warmThemeSweep = () => {
  void loadThemeSweep().catch(() => {});
};

/** Commits the host theme inside the Liquid Glass WebGL2 + View Transition sweep. */
export function turnGlassTheme(
  next: GlassTheme,
  control: HTMLElement | undefined,
  change: () => void,
) {
  if (
    !control ||
    document.hidden ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    change();
    return;
  }

  void loadThemeSweep().then(
    ({ sweepFrom, sweepPage }) => {
      const { at, keep, above } = sweepFrom(control, "center");
      const started = sweepPage({
        at,
        keep,
        above,
        from: "top",
        colors: null,
        tune: { ...THEME_TURN, palette: THEME_PALETTE[next] },
        work: Promise.resolve(),
        change,
      });
      if (!started) change();
    },
    () => change(),
  );
}
