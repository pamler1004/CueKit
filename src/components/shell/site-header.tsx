import * as React from "react";
import { Menu, Moon, PanelLeft, Search, Sun, X } from "lucide-react";
import { useApp } from "@/context/app-context";
import { ScrollHideHeader } from "@/components/shell/scroll-hide-header";
import { warmCueIrisTheme } from "@/lib/motion/theme-transitions";
import { SiteLink } from "@/components/shell/site-link";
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
  const { t, locale, toggleLocale, theme, toggleTheme, route, navigate, setSearchOpen } = useApp();
  const [mobileMenu, setMobileMenu] = React.useState(false);

  const navItems = [
    { href: "/", label: t("首页", "Home") },
    { href: "/components", label: t("组件库", "Components") },
    { href: "/workflows", label: t("工作流", "Workflow") },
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
      className="sticky top-0 z-30 bg-background/85 backdrop-blur-md"
    >
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 md:grid md:grid-cols-[1fr_auto_1fr]">
        <div className="flex items-center gap-3 md:justify-self-start">
          {onOpenMobileNav && (
            <button
              type="button"
              onClick={onOpenMobileNav}
              aria-label={t("打开组件侧栏", "Open component sidebar")}
              className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground lg:hidden"
            >
              <PanelLeft aria-hidden="true" className="size-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => navigate("/")}
            className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold tracking-tight text-foreground"
          >
            <CueKitMark className="size-6" />
            <span>CueKit</span>
            <span className="hidden rounded-full bg-muted/70 px-1.5 py-0.5 font-mono text-[10px] font-normal text-muted-foreground sm:inline-block">
              v0.6
            </span>
          </button>
        </div>

        <nav className="hidden items-center gap-1 md:flex md:justify-self-center" aria-label="Main">
          {navItems.map((item) => (
            <SiteLink
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={cn(
                "cursor-pointer whitespace-nowrap rounded-full px-3 py-1.5 text-[13.5px] transition-colors",
                isActive(item.href)
                  ? "bg-muted font-medium text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <span className="inline-block">{item.label}</span>
            </SiteLink>
          ))}
        </nav>

        <div className="flex items-center gap-1 md:justify-self-end">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="inline-flex h-8 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full bg-muted/55 px-3 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <Search className="size-3.5 shrink-0" />
            <span className="hidden sm:inline-block">{t("搜索组件...", "Search...")}</span>
            <kbd className="hidden shrink-0 rounded bg-background/80 px-1 py-0.5 font-mono text-[10px] text-muted-foreground sm:inline">
              ⌘K
            </kbd>
          </button>

          <button
            type="button"
            data-language-toggle
            onClick={toggleLocale}
            lang={locale === "zh" ? "en" : "zh-CN"}
            title={locale === "zh" ? "Switch to English" : "切换为中文"}
            aria-label={locale === "zh" ? "Switch to English" : "切换为中文"}
            className="relative inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full text-xs font-medium text-muted-foreground transition-[color,background-color,transform] duration-150 ease-out hover:bg-muted hover:text-foreground active:scale-95 motion-reduce:transition-none"
          >
            <span
              aria-hidden="true"
              className="relative block h-4 w-full overflow-hidden leading-4"
            >
              <span
                className={cn(
                  "absolute inset-0 flex items-center justify-center transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                  locale === "zh"
                    ? "translate-y-0 opacity-100"
                    : "-translate-y-full opacity-0",
                )}
              >
                EN
              </span>
              <span
                className={cn(
                  "absolute inset-0 flex items-center justify-center transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                  locale === "en"
                    ? "translate-y-0 opacity-100"
                    : "translate-y-full opacity-0",
                )}
              >
                中
              </span>
            </span>
          </button>

          <button
            type="button"
            data-theme-toggle
            aria-pressed={theme === "dark"}
            onPointerEnter={warmCueIrisTheme}
            onFocus={warmCueIrisTheme}
            onClick={(event) => toggleTheme(event.currentTarget)}
            title={t("切换明暗主题 (快捷键 D)", "Toggle theme (press D)")}
            aria-label={t("切换明暗主题", "Toggle theme")}
            className="relative grid size-8 shrink-0 cursor-pointer place-items-center overflow-hidden rounded-full text-muted-foreground transition-[color,background-color,transform] duration-150 ease-out hover:bg-muted hover:text-foreground active:scale-[0.94] motion-reduce:transition-none"
          >
            <Sun
              aria-hidden="true"
              className={cn(
                "col-start-1 row-start-1 size-3.5 transition-[transform,opacity] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                theme === "dark"
                  ? "rotate-90 scale-50 opacity-0"
                  : "rotate-0 scale-100 opacity-100",
              )}
            />
            <Moon
              aria-hidden="true"
              className={cn(
                "col-start-1 row-start-1 size-3.5 transition-[transform,opacity] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                theme === "dark"
                  ? "rotate-0 scale-100 opacity-100"
                  : "-rotate-90 scale-50 opacity-0",
              )}
            />
          </button>

          <button
            type="button"
            aria-expanded={mobileMenu}
            onClick={() => setMobileMenu((prev) => !prev)}
            aria-label="Menu"
            className="inline-flex size-8 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground md:hidden"
          >
            {mobileMenu ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </div>

      {mobileMenu && (
        <div className="bg-background/95 px-4 pb-3 pt-1 backdrop-blur-md md:hidden">
          <div className="flex flex-wrap gap-1.5">
            {navItems.map((item) => (
              <SiteLink
                key={item.href}
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                onClick={() => setMobileMenu(false)}
                className={cn(
                  "rounded-full px-3 py-1.5 text-xs",
                  isActive(item.href)
                    ? "bg-foreground font-medium text-background"
                    : "bg-muted text-muted-foreground",
                )}
              >
                {item.label}
              </SiteLink>
            ))}
          </div>
        </div>
      )}
    </ScrollHideHeader>
  );
}
