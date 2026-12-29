import * as React from "react";
import type { CueCategoryId } from "@registry/schema";
import { AppProvider, useApp } from "@/context/app-context";
import { SiteHeader } from "@/components/shell/site-header";
import { SiteFooter } from "@/components/shell/site-footer";
import { CommandSearch } from "@/components/shell/command-search";
import { DocsSidebar } from "@/components/docs/docs-sidebar";
import { ComponentDetail } from "@/components/docs/component-detail";
import { HomePage } from "@/pages/home-page";
import { CatalogPage } from "@/pages/catalog-page";
import { AiDocsPage } from "@/pages/ai-docs-page";
import { InstallDocsPage } from "@/pages/install-docs-page";

function AppShell() {
  const { route } = useApp();
  const [activeCategory, setActiveCategory] = React.useState<CueCategoryId | null>(null);
  const [mobileNavOpen, setMobileNavOpen] = React.useState(false);

  const isHome = route === "/";
  const isDetail = route.startsWith("/components/") && route.length > "/components/".length;
  const slug = isDetail ? route.slice("/components/".length) : "";

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <SiteHeader onOpenMobileNav={isHome ? undefined : () => setMobileNavOpen(true)} />
      <CommandSearch />

      <div className="flex-1">
        {isHome ? (
          <HomePage onSelectCategory={setActiveCategory} />
        ) : (
          <div className="mx-auto flex max-w-[1440px] items-start gap-8 px-4 pt-6 sm:px-6 lg:gap-10">
            <DocsSidebar
              activeCategory={activeCategory}
              onSelectCategory={setActiveCategory}
              mobileOpen={mobileNavOpen}
              onCloseMobile={() => setMobileNavOpen(false)}
            />

            <main className="min-w-0 flex-1">
              {isDetail ? (
                <ComponentDetail slug={slug} />
              ) : route === "/docs/ai" ? (
                <AiDocsPage />
              ) : route === "/docs/install" ? (
                <InstallDocsPage />
              ) : (
                <CatalogPage
                  activeCategory={activeCategory}
                  onSelectCategory={setActiveCategory}
                />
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
