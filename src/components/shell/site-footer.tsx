import { BookOpen, Github, Moon, Sparkles, Sun } from "lucide-react";
import { useApp } from "@/context/app-context";
import { CueKitMark } from "@/components/shell/site-header";
import { warmCueIrisTheme } from "@/lib/motion/theme-transitions";
import { SiteLink } from "@/components/shell/site-link";
import { cn } from "@/lib/utils";

export function SiteFooter() {
  const { t, locale, toggleLocale, theme, toggleTheme } = useApp();

  return (
    <footer className="border-t border-border/55 bg-background">
      <div className="mx-auto max-w-[1360px] px-4 py-10 sm:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <SiteLink
            href="/"
            className="inline-flex min-h-8 w-fit items-center gap-2.5 rounded-lg text-[15px] font-semibold tracking-tight text-foreground focus-visible:outline-2 focus-visible:outline-ring"
          >
            <CueKitMark className="size-7" />
            <span>CueKit</span>
          </SiteLink>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
            <a
              href="https://github.com/pamler1004/CueKit"
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-8 items-center gap-1.5 rounded-md transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
            >
              <Github aria-hidden="true" className="size-3.5" />
              <span>GitHub</span>
            </a>

            <SiteLink
              href="/docs/install"
              className="inline-flex min-h-8 items-center gap-1.5 rounded-md transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
            >
              <BookOpen aria-hidden="true" className="size-3.5" />
              <span className="inline-block">{t("安装指南", "Docs")}</span>
            </SiteLink>

            <SiteLink
              href="/docs/ai"
              className="inline-flex min-h-8 items-center gap-1.5 rounded-md transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
            >
              <Sparkles aria-hidden="true" className="size-3.5" />
              <span className="inline-block">{t("AI Skill", "AI Skill")}</span>
            </SiteLink>

            <button
              type="button"
              onClick={toggleLocale}
              aria-label={locale === "zh" ? "Switch to English" : "切换为中文"}
              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full border border-border/80 bg-card/70 px-2.5 text-[11px] font-medium transition-colors hover:border-foreground/25 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
            >
              <span className={cn(locale === "en" ? "font-semibold text-foreground" : "opacity-60")}>
                EN
              </span>
              <span aria-hidden="true" className="opacity-35">/</span>
              <span className={cn("cuekit-optical-label", locale === "zh" ? "font-semibold text-foreground" : "opacity-60")}>
                中
              </span>
            </button>

            <button
              type="button"
              aria-pressed={theme === "dark"}
              onPointerEnter={warmCueIrisTheme}
              onFocus={warmCueIrisTheme}
              onClick={(event) => toggleTheme(event.currentTarget)}
              aria-label={t("切换明暗主题", "Toggle theme")}
              className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full border border-border/80 bg-card/70 text-muted-foreground transition-colors hover:border-foreground/25 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
            >
              {theme === "dark" ? (
                <Moon aria-hidden="true" className="size-3.5" />
              ) : (
                <Sun aria-hidden="true" className="size-3.5" />
              )}
            </button>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3 border-t border-border/40 pt-5 text-[11.5px] text-muted-foreground/80 sm:flex-row sm:items-center sm:justify-between">
          <span>
            © {new Date().getFullYear()} CueKit.{" "}
            {t("100% 原创开源 · MIT 协议。", "Open source, MIT License.")}
          </span>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[10.5px]">
            <a href="/ai/search-index.json" target="_blank" rel="noreferrer" className="inline-flex min-h-7 items-center rounded-sm hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring">
              /ai/search-index.json
            </a>
            <a href="/r/registry.json" target="_blank" rel="noreferrer" className="inline-flex min-h-7 items-center rounded-sm hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring">
              /r/registry.json
            </a>
            <a href="/llms.txt" target="_blank" rel="noreferrer" className="inline-flex min-h-7 items-center rounded-sm hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring">
              /llms.txt
            </a>
          </div>

          <span>{t("更好的界面，更懂人。", "Better interfaces. More human.")}</span>
        </div>
      </div>
    </footer>
  );
}
