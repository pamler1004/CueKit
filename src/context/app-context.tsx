import * as React from "react";
import { flushSync } from "react-dom";
import { runCueIrisThemeTransition, type CueTheme } from "@/lib/motion/theme-transitions";
import { useLanguageTransition } from "@/hooks/use-language-transition";
import { SYNC_SCROLL_HEADER_EVENT } from "@/components/shell/scroll-hide-header";

export type Locale = "zh" | "en";
export type Theme = CueTheme;

interface AppContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
  t: (zh: string, en: string) => string;
  theme: Theme;
  toggleTheme: (source?: HTMLElement) => void;
  route: string;
  routeSearch: string;
  navigate: (to: string, options?: { replace?: boolean; scroll?: boolean }) => void;
  searchOpen: boolean;
  setSearchOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

const AppContext = React.createContext<AppContextValue | null>(null);

function normalizeRoutePath(raw: string): string {
  const cleaned = raw.trim();
  if (!cleaned || cleaned === "/") return "/";
  const withLeading = cleaned.startsWith("/") ? cleaned : `/${cleaned}`;
  return withLeading.length > 1 && withLeading.endsWith("/")
    ? withLeading.slice(0, -1)
    : withLeading;
}

function readInitialRoute(): string {
  const hash = window.location.hash.replace(/^#/, "");
  if (hash.startsWith("/")) {
    const legacy = new URL(hash, window.location.origin);
    const normalized = normalizeRoutePath(legacy.pathname);
    try {
      window.history.replaceState(window.history.state, "", normalized + legacy.search);
    } catch {
      // Ignore history API errors in restricted environments
    }
    return normalized;
  }
  return normalizeRoutePath(window.location.pathname || "/");
}

function syncDynamicFavicon(theme: Theme) {
  const isDark = theme === "dark";
  const bg = isDark ? "%23f5f5f3" : "%23141414";
  const fg = isDark ? "%23141414" : "%23f5f5f3";
  const svg = `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><circle cx='16' cy='16' r='15' fill='${bg}'/><polygon points='16,10.5 20.8,13.25 20.8,18.75 16,21.5 11.2,18.75 11.2,13.25' fill='${fg}'/><g stroke='${fg}' stroke-width='1.8' stroke-linecap='round'><line x1='16' y1='10.5' x2='24.5' y2='5.6'/><line x1='20.8' y1='13.25' x2='29.5' y2='18.2'/><line x1='20.8' y1='18.75' x2='20.8' y2='28.6'/><line x1='16' y1='21.5' x2='7.5' y2='26.4'/><line x1='11.2' y1='18.75' x2='2.5' y2='13.8'/><line x1='11.2' y1='13.25' x2='11.2' y2='3.4'/></g></svg>`;
  let link = document.querySelector<HTMLLinkElement>("link[rel='icon']");
  if (!link) {
    link = document.createElement("link");
    link.rel = "icon";
    link.type = "image/svg+xml";
    document.head.appendChild(link);
  }
  link.href = svg;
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

  const [route, setRoute] = React.useState(readInitialRoute);
  const [routeSearch, setRouteSearch] = React.useState(() => window.location.search);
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
  }, []);

  const toggleTheme = React.useCallback(
    (source?: HTMLElement) => {
      const next: Theme = document.documentElement.classList.contains("dark") ? "light" : "dark";
      const control =
        source ??
        Array.from(document.querySelectorAll<HTMLElement>("[data-theme-toggle]")).find(
          (element) => element.getClientRects().length > 0,
        );
      runCueIrisThemeTransition(next, control, () => commitTheme(next));
    },
    [commitTheme],
  );

  React.useEffect(() => {
    syncDynamicFavicon(theme);
  }, [theme]);

  const navigate = React.useCallback((
    to: string,
    { replace = false, scroll = true }: { replace?: boolean; scroll?: boolean } = {},
  ) => {
    const target = new URL(to, window.location.origin);
    const pathname = normalizeRoutePath(target.pathname);
    const href = pathname + target.search;
    if (window.location.pathname + window.location.search !== href || window.location.hash) {
      if (replace) window.history.replaceState(window.history.state, "", href);
      else window.history.pushState(null, "", href);
    }
    setRoute(pathname);
    setRouteSearch(target.search);
    if (scroll) {
      window.scrollTo({ top: 0, behavior: "instant" });
      window.dispatchEvent(new Event(SYNC_SCROLL_HEADER_EVENT));
    }
  }, []);

  React.useEffect(() => {
    const onRouteChange = () => {
      setRoute(readInitialRoute());
      setRouteSearch(window.location.search);
    };
    window.addEventListener("popstate", onRouteChange);
    window.addEventListener("hashchange", onRouteChange);
    return () => {
      window.removeEventListener("popstate", onRouteChange);
      window.removeEventListener("hashchange", onRouteChange);
    };
  }, []);

  // Global keyboard shortcuts: D triggers Cue Iris theme toggle, Cmd/Ctrl+K opens search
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
        routeSearch,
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
