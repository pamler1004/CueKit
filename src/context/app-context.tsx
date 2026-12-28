import * as React from "react";
import { flushSync } from "react-dom";
import { turnGlassTheme, type GlassTheme } from "@/lib/liquid-glass/theme-turn";
import { useLanguageTransition } from "@/hooks/use-language-transition";
import { SYNC_SCROLL_HEADER_EVENT } from "@/components/shell/scroll-hide-header";

export type Locale = "zh" | "en";
export type Theme = GlassTheme;

interface AppContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
  t: (zh: string, en: string) => string;
  theme: Theme;
  toggleTheme: (source?: HTMLElement) => void;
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

  const setLocale = useLanguageTransition(locale, route, commitLocale);

  const toggleLocale = React.useCallback(() => {
    setLocale(locale === "zh" ? "en" : "zh");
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
    (source?: HTMLElement) => {
      const next: Theme = document.documentElement.classList.contains("dark") ? "light" : "dark";
      const control =
        source ??
        Array.from(document.querySelectorAll<HTMLElement>("[data-theme-toggle]")).find(
          (element) => element.getClientRects().length > 0,
        );
      turnGlassTheme(next, control, () => commitTheme(next));
    },
    [commitTheme],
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

  // Global keyboard shortcuts: D triggers Liquid Glass sweep theme toggle, Cmd/Ctrl+K opens search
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
