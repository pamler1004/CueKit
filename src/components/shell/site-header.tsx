import * as React from "react";
import { Menu, Moon, PanelLeft, Search, Sun, X } from "lucide-react";
import { useApp } from "@/context/app-context";
import { ScrollHideHeader } from "@/components/shell/scroll-hide-header";
import { warmCueIrisTheme } from "@/lib/motion/theme-transitions";
import { SiteLink } from "@/components/shell/site-link";
import { cn } from "@/lib/utils";

export function CueKitMark({ className = "size-[26px]" }: { className?: string }) {
  return (
    <img
      src="/brand/cuekit-mark.webp"
      alt=""
      aria-hidden="true"
      draggable={false}
      decoding="async"
      className={cn(
        "shrink-0 select-none object-contain drop-shadow-[0_1px_1.5px_rgba(0,0,0,0.18)] dark:drop-shadow-[0_1px_2.5px_rgba(0,0,0,0.55)]",
        className,
      )}
    />
  );
}

export function SiteHeader({ onOpenMobileNav, mobileNavOpen = false }: {
  onOpenMobileNav?: () => void;
  mobileNavOpen?: boolean;
}) {
  const { t, locale, toggleLocale, theme, toggleTheme, route, searchOpen, setSearchOpen } = useApp();
  const [mobileMenu, setMobileMenu] = React.useState(false);
  const menuButton = React.useRef<HTMLButtonElement>(null);

  React.useEffect(() => setMobileMenu(false), [route, searchOpen, mobileNavOpen]);
  React.useEffect(() => {
    if (!mobileMenu) return;
    const desktop = window.matchMedia("(min-width: 48rem)");
    const onBreakpoint = () => { if (desktop.matches) setMobileMenu(false); };
    const onEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      setMobileMenu(false);
      menuButton.current?.focus();
    };
    desktop.addEventListener("change", onBreakpoint);
    window.addEventListener("keydown", onEscape);
    return () => {
      desktop.removeEventListener("change", onBreakpoint);
      window.removeEventListener("keydown", onEscape);
    };
  }, [mobileMenu]);

  const navItems = [
    { href: "/", label: t("首页", "Home") },
    { href: "/components", label: t("组件库", "Components") },
    { href: "/workflows", label: t("工作流", "Workflows") },
    { href: "/docs/ai", label: t("AI Skill", "AI Skill") },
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
      className="cuekit-site-header sticky top-0 z-30"
    >
      <div className="mx-auto flex h-16 max-w-[1360px] min-w-0 items-center justify-between gap-2 px-3 sm:gap-4 sm:px-8 md:grid md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-3 md:justify-self-start">
          {onOpenMobileNav && (
            <button
              type="button"
              onClick={onOpenMobileNav}
              aria-label={t("打开组件侧栏", "Open component sidebar")}
              aria-haspopup="dialog"
              aria-expanded={mobileNavOpen}
              aria-controls={mobileNavOpen ? "component-sidebar" : undefined}
              className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring lg:hidden"
            >
              <PanelLeft aria-hidden="true" className="size-4" />
            </button>
          )}
          <SiteLink
            href="/"
            onClick={() => setMobileMenu(false)}
            className="inline-flex min-w-0 items-center gap-2 rounded-lg text-[15px] font-semibold tracking-tight text-foreground focus-visible:outline-2 focus-visible:outline-ring"
          >
            <CueKitMark className="size-[26px]" />
            <span className={onOpenMobileNav ? "max-[360px]:sr-only" : undefined}>CueKit</span>
          </SiteLink>
        </div>

        <nav className="hidden items-center gap-3 md:flex md:justify-self-center lg:gap-6" aria-label={t("主导航", "Main navigation")}>
          {navItems.map((item) => {
            const active = isActive(item.href);
            return (
              <SiteLink
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative cursor-pointer whitespace-nowrap rounded-sm py-1 text-[13.5px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring",
                  active
                    ? "font-medium text-foreground after:absolute after:inset-x-0 after:-bottom-1 after:h-[1.5px] after:rounded-full after:bg-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <span className="inline-block">{item.label}</span>
              </SiteLink>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2 md:justify-self-end">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label={t("搜索组件", "Search components")}
            aria-haspopup="dialog"
            className="cuekit-exhibit-slot inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full xl:w-auto xl:px-3 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring motion-reduce:transition-none"
          >
            <Search className="size-3.5 shrink-0 opacity-75" />
            <span className="cuekit-optical-label hidden xl:inline-block">{t("搜索组件...", "Search components...")}</span>
            <kbd className="hidden shrink-0 rounded bg-muted/80 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground xl:inline">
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
            className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-full border border-border/80 bg-card/70 px-2.5 text-[11.5px] font-medium text-muted-foreground transition-[color,background-color,border-color,transform] duration-150 ease-out hover:border-foreground/25 hover:bg-card hover:text-foreground active:scale-95 motion-reduce:transition-none"
          >
            <span className={cn("transition-colors", locale === "en" ? "font-semibold text-foreground" : "text-muted-foreground/60")}>
              EN
            </span>
            <span aria-hidden="true" className="text-muted-foreground/40">/</span>
            <span className={cn("cuekit-optical-label transition-colors", locale === "zh" ? "font-semibold text-foreground" : "text-muted-foreground/60")}>
              中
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
            className="relative grid size-8 shrink-0 cursor-pointer place-items-center overflow-hidden rounded-full border border-border/80 bg-card/70 text-muted-foreground transition-[color,background-color,border-color,transform] duration-150 ease-out hover:border-foreground/25 hover:bg-card hover:text-foreground active:scale-[0.94] motion-reduce:transition-none"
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
            ref={menuButton}
            aria-expanded={mobileMenu}
            aria-controls={mobileMenu ? "mobile-site-menu" : undefined}
            onClick={() => setMobileMenu((prev) => !prev)}
            aria-label={mobileMenu ? t("关闭网站菜单", "Close site menu") : t("打开网站菜单", "Open site menu")}
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-border/75 bg-card/70 text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring md:hidden"
          >
            {mobileMenu ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </div>

      {mobileMenu && (
        <nav id="mobile-site-menu" className="px-3 pb-3 pt-1 md:hidden" aria-label={t("主导航", "Main navigation")}>
          <div className="flex flex-wrap gap-1.5">
            {navItems.map((item) => (
              <SiteLink
                key={item.href}
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                onClick={() => setMobileMenu(false)}
                className={cn(
                  "inline-flex min-h-8 items-center rounded-full px-3 text-xs focus-visible:outline-2 focus-visible:outline-ring",
                  isActive(item.href)
                    ? "bg-foreground font-medium text-background"
                    : "bg-muted text-muted-foreground",
                )}
              >
                {item.label}
              </SiteLink>
            ))}
          </div>
        </nav>
      )}
    </ScrollHideHeader>
  );
}
