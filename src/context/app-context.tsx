import * as React from "react";

export type Locale = "zh" | "en";
export type Theme = "light" | "dark";

interface AppContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
  t: (zh: string, en: string) => string;
  theme: Theme;
  toggleTheme: () => void;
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

  const [theme, setTheme] = React.useState<Theme>(() =>
    document.documentElement.classList.contains("dark") ? "dark" : "light",
  );

  const [route, setRoute] = React.useState<string>(() => readInitialRoute());
  const [searchOpen, setSearchOpen] = React.useState(false);

  const setLocale = React.useCallback((next: Locale) => {
    setLocaleState(next);
    document.documentElement.lang = next === "zh" ? "zh-CN" : "en";
    try {
      localStorage.setItem("cuekit-locale", next);
    } catch {
      // Ignore storage failures
    }
  }, []);

  const toggleLocale = React.useCallback(() => {
    setLocale(locale === "zh" ? "en" : "zh");
  }, [locale, setLocale]);

  const toggleTheme = React.useCallback(() => {
    setTheme((prev) => {
      const next: Theme = prev === "dark" ? "light" : "dark";
      document.documentElement.classList.toggle("dark", next === "dark");
      try {
        localStorage.setItem("cuekit-theme", next);
      } catch {
        // Ignore storage failures
      }
      return next;
    });
  }, []);

  const navigate = React.useCallback((to: string) => {
    const normalized = to.startsWith("/") ? to : `/${to}`;
    if (window.location.hash !== `#${normalized}`) {
      window.location.hash = normalized;
    }
    setRoute(normalized);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, []);

  React.useEffect(() => {
    const onHashChange = () => setRoute(readInitialRoute());
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  // Global keyboard shortcuts: D toggles theme (LeiBox convention), Cmd/Ctrl+K opens search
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
