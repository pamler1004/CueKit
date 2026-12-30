import * as React from "react";
import { CUE_CATEGORIES } from "@registry/schema";
import { COMPONENT_BY_SLUG } from "@/generated/registry";
import { AppProvider, useApp } from "@/context/app-context";
import { SiteHeader } from "@/components/shell/site-header";
import { SiteLink } from "@/components/shell/site-link";
import { SiteFooter } from "@/components/shell/site-footer";
import { CommandSearch } from "@/components/shell/command-search";
import { DocsSidebar } from "@/components/docs/docs-sidebar";
import { ComponentDetail } from "@/components/docs/component-detail";
import { HomePage } from "@/pages/home-page";
import { catalogHref, readCatalogState } from "@/lib/catalog-location";
import { CatalogPage } from "@/pages/catalog-page";
import { AiDocsPage } from "@/pages/ai-docs-page";
import { InstallDocsPage } from "@/pages/install-docs-page";

const WorkflowPage = React.lazy(() => import("@/pages/workflow-page"));

function AppShell() {
  const { locale, route, routeSearch, searchOpen, t } = useApp();
  const catalogState = readCatalogState(route === "/components" ? routeSearch : "");
  const [mobileNavOpen, setMobileNavOpen] = React.useState(false);

  const isHome = route === "/";
  const isWorkflow = route === "/workflows";
  const isDetail = route.startsWith("/components/") && route.length > "/components/".length;
  const slug = isDetail ? route.slice("/components/".length) : "";
  const isDocs = isDetail || route === "/components" || route === "/docs/ai" || route === "/docs/install";

  React.useEffect(() => {
    let pageTitle: string;
    if (isHome) {
      pageTitle = locale === "zh"
        ? "CueKit — 为 AI 应用与现代网页打造的高质感微交互组件库"
        : "CueKit — Tactile cues for AI interfaces";
    } else if (isDetail) {
      const entry = COMPONENT_BY_SLUG.get(slug);
      pageTitle = entry
        ? `${entry.meta.name[locale]} — CueKit`
        : `${locale === "zh" ? "未找到该组件" : "Component Not Found"} — CueKit`;
    } else if (route === "/components") {
      const cat = CUE_CATEGORIES.find((item) => item.id === catalogState.category);
      pageTitle = `${cat ? cat.label[locale] : locale === "zh" ? "组件库" : "Components"} — CueKit`;
    } else if (isWorkflow) {
      pageTitle = `${locale === "zh" ? "摄影展简报工作流" : "Exhibition Brief Workflow"} — CueKit`;
    } else if (route === "/docs/ai") {
      pageTitle = `${locale === "zh" ? "AI Skill 与静态检索接入" : "AI Skill & Static Discovery"} — CueKit`;
    } else if (route === "/docs/install") {
      pageTitle = `${locale === "zh" ? "安装与接入指南" : "Installation"} — CueKit`;
    } else {
      pageTitle = `${locale === "zh" ? "找不到这个页面" : "Page Not Found"} — CueKit`;
    }
    document.title = pageTitle;
  }, [isHome, isDetail, isWorkflow, route, slug, catalogState.category, locale]);

  React.useEffect(() => setMobileNavOpen(false), [route, searchOpen]);
  React.useEffect(() => {
    const desktop = window.matchMedia("(min-width: 64rem)");
    const closeOnDesktop = () => { if (desktop.matches) setMobileNavOpen(false); };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <a href="#main-content" className="sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:not-sr-only focus:rounded-lg focus:bg-background focus:px-3 focus:py-2 focus:text-foreground focus:ring-2 focus:ring-ring">
        {t("跳到主要内容", "Skip to main content")}
      </a>
      <SiteHeader onOpenMobileNav={isDocs ? () => setMobileNavOpen(true) : undefined} mobileNavOpen={mobileNavOpen} />
      <CommandSearch />

      <div className="flex-1">
        {isHome ? (
          <HomePage />
        ) : isWorkflow ? (
          <React.Suspense fallback={<main id="main-content" tabIndex={-1} className="mx-auto max-w-5xl px-4 py-12 text-sm text-muted-foreground"><p role="status">{t("正在打开工作流…", "Opening the workflow…")}</p></main>}>
            <WorkflowPage key={routeSearch} />
          </React.Suspense>
        ) : isDocs ? (
          <div className="mx-auto flex max-w-[1440px] items-start gap-8 px-4 pt-6 sm:px-6 lg:gap-10">
            <DocsSidebar
              activeCategory={catalogState.category}
              getCategoryHref={(category) => catalogHref({ ...catalogState, category })}
              mobileOpen={mobileNavOpen}
              onCloseMobile={() => setMobileNavOpen(false)}
            />

            <main id="main-content" tabIndex={-1} className="min-w-0 flex-1 scroll-mt-20">
              {isDetail ? (
                <ComponentDetail key={slug} slug={slug} />
              ) : route === "/docs/ai" ? (
                <AiDocsPage />
              ) : route === "/docs/install" ? (
                <InstallDocsPage />
              ) : (
                <CatalogPage state={catalogState} />
              )}
            </main>
          </div>
        ) : (
          <main id="main-content" tabIndex={-1} className="mx-auto max-w-lg scroll-mt-20 px-4 py-20 text-center">
            <h1 className="text-2xl font-semibold tracking-tight">{t("找不到这个页面", "Page not found")}</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {t("链接可能已更改，你可以返回首页或直接浏览全部组件。", "This route doesn't exist. Head back home or browse the component gallery.")}
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              <SiteLink href="/" className="inline-flex min-h-9 items-center rounded-full bg-foreground px-4 text-sm font-medium text-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
                {t("返回首页", "Back to home")}
              </SiteLink>
              <SiteLink href="/components" className="cuekit-exhibit-control inline-flex min-h-9 items-center rounded-full px-4 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-ring">
                {t("浏览组件库", "Browse components")}
              </SiteLink>
            </div>
          </main>
        )}
      </div>

      <SiteFooter />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
