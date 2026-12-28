import * as React from "react";
import type { CueCategoryId } from "@registry/schema";
import { AppProvider, useApp } from "@/context/app-context";
import { SiteHeader } from "@/components/shell/site-header";
import { CommandSearch } from "@/components/shell/command-search";
import { DocsSidebar } from "@/components/docs/docs-sidebar";
import { ComponentDetail } from "@/components/docs/component-detail";
import { LabPage } from "@/pages/lab-page";
import { HomePage } from "@/pages/home-page";
import { CatalogPage } from "@/pages/catalog-page";
import { AiDocsPage } from "@/pages/ai-docs-page";
import { InstallDocsPage } from "@/pages/install-docs-page";

function AppShell() {
  const { route } = useApp();
  const [activeCategory, setActiveCategory] = React.useState<CueCategoryId | null>(null);
  const [mobileNavOpen, setMobileNavOpen] = React.useState(false);

  const isHome = route === "/";
  const isLab = route === "/lab";
  const isDetail = route.startsWith("/components/") && route.length > "/components/".length;
  const slug = isDetail ? route.slice("/components/".length) : "";

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader onOpenMobileNav={isHome || isLab ? undefined : () => setMobileNavOpen(true)} />
      <CommandSearch />

      {isHome ? (
        <HomePage />
      ) : isLab ? (
        <LabPage />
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
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
