import * as React from "react";
import { AppProvider, useApp } from "@/context/app-context";
import { SiteHeader } from "@/components/shell/site-header";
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
  const { route, routeSearch, t } = useApp();
  const catalogState = readCatalogState(route === "/components" ? routeSearch : "");
  const [mobileNavOpen, setMobileNavOpen] = React.useState(false);

  const isHome = route === "/";
  const isWorkflow = route === "/workflows";
  const isDetail = route.startsWith("/components/") && route.length > "/components/".length;
  const slug = isDetail ? route.slice("/components/".length) : "";

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <SiteHeader onOpenMobileNav={isHome || isWorkflow ? undefined : () => setMobileNavOpen(true)} />
      <CommandSearch />

      <div className="flex-1">
        {isHome ? (
          <HomePage />
        ) : isWorkflow ? (
          <React.Suspense fallback={<p role="status" className="mx-auto max-w-5xl px-4 py-12 text-sm text-muted-foreground">{t("正在打开工作流…", "Opening the workflow…")}</p>}>
            <WorkflowPage key={routeSearch} />
          </React.Suspense>
        ) : (
          <div className="mx-auto flex max-w-[1440px] items-start gap-8 px-4 pt-6 sm:px-6 lg:gap-10">
            <DocsSidebar
              activeCategory={catalogState.category}
              getCategoryHref={(category) => catalogHref({ ...catalogState, category })}
              mobileOpen={mobileNavOpen}
              onCloseMobile={() => setMobileNavOpen(false)}
            />

            <main className="min-w-0 flex-1">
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
