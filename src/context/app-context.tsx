import * as React from "react";
import { flushSync } from "react-dom";
import { runThemeTransition, type ThemeMotionMode } from "@/lib/motion/theme-transitions";
import type { GlassTheme } from "@/lib/liquid-glass/theme-turn";
import { useLanguageTransition, type LangMotionMode } from "@/hooks/use-language-transition";
import { SYNC_SCROLL_HEADER_EVENT } from "@/components/shell/scroll-hide-header";

export type Locale = "zh" | "en";
export type Theme = GlassTheme;

interface AppContextValue {
  locale: Locale;
  langMotion: LangMotionMode;
  setLangMotion: (mode: LangMotionMode) => void;
  setLocale: (locale: Locale, overrideMode?: LangMotionMode) => void;
  toggleLocale: (overrideMode?: LangMotionMode) => void;
  t: (zh: string, en: string) => string;
  theme: Theme;
  themeMotion: ThemeMotionMode;
  setThemeMotion: (mode: ThemeMotionMode) => void;
  toggleTheme: (source?: HTMLElement, overrideMode?: ThemeMotionMode) => void;
  route: string;
  navigate: (to: string) => void;
  searchOpen: boolean;
  setSearchOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

const AppContext = React.createContext<AppContextValue | null>(null);

function readInitialRoute(): string {
  const hash = window.location.hash.replace(/^#/, "");
  if (hash.startsWith("/")) return hash;
  const pathname = window.location.pathname;
  return pathname && pathname !== "/" ? pathname : "/";
}

function useMotionPreference<T extends string>(key: string, initial: T, alternate: T) {
  const [value, setValue] = React.useState<T>(() => {
    try {
      return localStorage.getItem(key) === alternate ? alternate : initial;
    } catch {
      return initial;
    }
  });
  const save = React.useCallback((mode: T) => {
    setValue(mode);
    try {
      localStorage.setItem(key, mode);
    } catch {
      // The selection still applies for this session.
    }
  }, [key]);
  return [value, save] as const;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = React.useState<Locale>(() => {
    try {
      const saved = localStorage.getItem("cuekit-locale");
      return saved === "en" ? "en" : "zh";
    } catch {
      return "zh";
    }
  });

  const [theme, setThemeState] = React.useState<Theme>(() =>
    document.documentElement.classList.contains("dark") ? "dark" : "light",
  );

  const [themeMotion, setThemeMotion] = useMotionPreference("cuekit-theme-motion", "iris", "ripple");
  const [langMotion, setLangMotion] = useMotionPreference("cuekit-lang-motion", "slot", "wipe");
  const [route, setRoute] = React.useState<string>(() => readInitialRoute());
  const [searchOpen, setSearchOpen] = React.useState(false);

  const commitLocale = React.useCallback((next: Locale) => {
    setLocaleState(next);
    document.documentElement.lang = next === "zh" ? "zh-CN" : "en";
    try {
      localStorage.setItem("cuekit-locale", next);
    } catch {
      // Ignore storage failures
    }
  }, []);

  const setLocale = useLanguageTransition(locale, route, commitLocale, langMotion);

  const toggleLocale = React.useCallback((overrideMode?: LangMotionMode) => {
    setLocale(locale === "zh" ? "en" : "zh", overrideMode);
  }, [locale, setLocale]);

  const commitTheme = React.useCallback((next: Theme) => {
    flushSync(() => {
      setThemeState(next);
      document.documentElement.classList.toggle("dark", next === "dark");
    });
    try {
      localStorage.setItem("cuekit-theme", next);
    } catch {
      // Ignore storage failures
    }
    // Finish CSS color transitions before paint so the WebGL2 sweep captures clean colors.
    const swap = new ResizeObserver(() => {
      swap.disconnect();
      for (const animation of document.getAnimations()) {
        if (animation instanceof CSSTransition) animation.finish();
      }
    });
    swap.observe(document.documentElement);
  }, []);

  const toggleTheme = React.useCallback(
    (source?: HTMLElement, overrideMode?: ThemeMotionMode) => {
      const next: Theme = document.documentElement.classList.contains("dark") ? "light" : "dark";
      const control =
        source ??
        Array.from(document.querySelectorAll<HTMLElement>("[data-theme-toggle]")).find(
          (element) => element.getClientRects().length > 0,
        );
      runThemeTransition(overrideMode ?? themeMotion, next, control, () => commitTheme(next));
    },
    [commitTheme, themeMotion],
  );

  const navigate = React.useCallback((to: string) => {
    const normalized = to.startsWith("/") ? to : `/${to}`;
    if (window.location.hash !== `#${normalized}`) {
      window.location.hash = normalized;
    }
    setRoute(normalized);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    window.dispatchEvent(new Event(SYNC_SCROLL_HEADER_EVENT));
  }, []);

  React.useEffect(() => {
    const onHashChange = () => setRoute(readInitialRoute());
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  // Global keyboard shortcuts: D toggles the theme, Cmd/Ctrl+K opens search
  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen((prev) => !prev);
        return;
      }
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (event.key.toLowerCase() === "d") {
        toggleTheme();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [toggleTheme]);

  const t = React.useCallback(
    (zh: string, en: string) => (locale === "zh" ? zh : en),
    [locale],
  );

  return (
    <AppContext.Provider
      value={{
        locale,
        setLocale,
        toggleLocale,
        langMotion,
        setLangMotion,
        themeMotion,
        setThemeMotion,
        t,
        theme,
        toggleTheme,
        route,
        navigate,
        searchOpen,
        setSearchOpen,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = React.useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
