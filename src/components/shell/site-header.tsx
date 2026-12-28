import * as React from "react";
import { Menu, Moon, Search, Sun, X } from "lucide-react";
import { useApp } from "@/context/app-context";
import { warmThemeSweep } from "@/lib/motion/theme-transitions";
import { ScrollHideHeader } from "@/components/shell/scroll-hide-header";
import { cn } from "@/lib/utils";

export function CueKitMark({ className = "size-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
      <rect width="32" height="32" rx="9" className="fill-foreground" />
      <path
        d="M21.2 11.4a7 7 0 1 0 0 9.2"
        className="stroke-background"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <circle cx="21.5" cy="16" r="2.3" className="fill-background" />
    </svg>
  );
}

export function SiteHeader({ onOpenMobileNav }: { onOpenMobileNav?: () => void }) {
  const { t, locale, toggleLocale, theme, themeMotion, toggleTheme, route, navigate, setSearchOpen } = useApp();
  const [mobileMenu, setMobileMenu] = React.useState(false);

  const navItems = [
    { href: "/", label: t("首页", "Home") },
    { href: "/components", label: t("组件库", "Components") },
    { href: "/lab", label: t("动效实验", "Lab") },
    { href: "/docs/ai", label: t("AI 接入", "AI Skill") },
    { href: "/docs/install", label: t("安装", "Install") },
  ];

  const isActive = (href: string) => {
    if (href === "/") return route === "/";
    if (href === "/components") return route.startsWith("/components");
    return route === href;
  };

  return (
    <ScrollHideHeader
      route={route}
      className="sticky top-0 z-30 border-b border-border/60 bg-background/80 backdrop-blur-md"
    >
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-3">
          {onOpenMobileNav && (
            <button
              type="button"
              onClick={onOpenMobileNav}
              aria-label={t("打开侧栏导航", "Open navigation")}
              className="inline-flex size-8 items-center justify-center rounded-lg border border-border/70 text-muted-foreground hover:bg-muted hover:text-foreground lg:hidden"
            >
              <Menu className="size-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => navigate("/")}
            className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold tracking-tight text-foreground"
          >
            <CueKitMark className="size-6" />
            <span>CueKit</span>
            <span className="hidden rounded-full border border-border px-1.5 py-0.5 font-mono text-[10px] font-normal text-muted-foreground sm:inline-block">
              v0.2
            </span>
          </button>
        </div>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
          {navItems.map((item) => (
            <button
              key={item.href}
              type="button"
              onClick={() => navigate(item.href)}
              className={cn(
                "cursor-pointer rounded-full px-3 py-1.5 text-[13.5px] transition-colors",
                isActive(item.href)
                  ? "bg-muted font-medium text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="inline-flex h-8 cursor-pointer items-center gap-2 rounded-full border border-border/70 bg-muted/40 px-3 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <Search className="size-3.5" />
            <span className="hidden sm:inline">{t("搜索组件...", "Search...")}</span>
            <kbd className="hidden rounded border border-border bg-background px-1 font-mono text-[10px] sm:inline">
              ⌘K
            </kbd>
          </button>

          <button
            type="button"
            data-language-toggle
            onClick={() => toggleLocale()}
            lang={locale === "zh" ? "en" : "zh-CN"}
            title={locale === "zh" ? "Switch to English" : "切换为中文"}
            aria-label={locale === "zh" ? "Switch to English" : "切换为中文"}
            className="inline-flex h-8 min-w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-border/70 px-2.5 text-xs font-medium text-muted-foreground transition-[color,background-color,transform] duration-150 ease-out hover:bg-muted hover:text-foreground active:scale-95 motion-reduce:transition-none"
          >
            {locale === "zh" ? "EN" : "中"}
          </button>

          <button
            type="button"
            data-theme-toggle
            aria-pressed={theme === "dark"}
            onPointerEnter={themeMotion === "ripple" ? warmThemeSweep : undefined}
            onFocus={themeMotion === "ripple" ? warmThemeSweep : undefined}
            onClick={(event) => toggleTheme(event.currentTarget)}
            title={t("切换明暗主题 (快捷键 D)", "Toggle theme (press D)")}
            aria-label={t("切换明暗主题", "Toggle theme")}
            className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full border border-border/70 text-muted-foreground transition-[color,background-color,transform] duration-150 ease-out hover:bg-muted hover:text-foreground active:scale-[0.96] motion-reduce:transition-none"
          >
            {theme === "dark" ? <Moon className="size-3.5" /> : <Sun className="size-3.5" />}
          </button>

          <button
            type="button"
            aria-expanded={mobileMenu}
            onClick={() => setMobileMenu((prev) => !prev)}
            aria-label="Menu"
            className="inline-flex size-8 items-center justify-center rounded-full border border-border/70 text-muted-foreground lg:hidden"
          >
            {mobileMenu ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </div>

      {mobileMenu && (
        <div className="border-t border-border/60 bg-background px-4 py-2 lg:hidden">
          <div className="flex flex-wrap gap-1.5">
            {navItems.map((item) => (
              <button
                key={item.href}
                type="button"
                onClick={() => {
                  navigate(item.href);
                  setMobileMenu(false);
                }}
                className={cn(
                  "rounded-full px-3 py-1.5 text-xs",
                  isActive(item.href)
                    ? "bg-foreground font-medium text-background"
                    : "bg-muted text-muted-foreground",
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </ScrollHideHeader>
  );
}
