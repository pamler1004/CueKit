import * as React from "react";
import { ArrowRight, LayoutGrid, List, Search } from "lucide-react";
import { CUE_CATEGORIES, type CueCategoryId } from "@registry/schema";
import { REGISTERED_COMPONENTS } from "@/generated/registry";
import { useApp } from "@/context/app-context";
import { LazyDemoStage } from "@/components/docs/lazy-demo-stage";
import { cn } from "@/lib/utils";

interface CatalogPageProps {
  activeCategory: CueCategoryId | null;
  onSelectCategory: (cat: CueCategoryId | null) => void;
}

export function CatalogPage({ activeCategory, onSelectCategory }: CatalogPageProps) {
  const { t, locale, navigate } = useApp();
  const [view, setView] = React.useState<"grid" | "list">("grid");
  const [filter, setFilter] = React.useState("");

  const filtered = React.useMemo(() => {
    const q = filter.trim().toLowerCase();
    return REGISTERED_COMPONENTS.filter(({ meta }) => {
      if (activeCategory && meta.category !== activeCategory) return false;
      if (!q) return true;
      const haystack = [
        meta.slug,
        meta.name.zh,
        meta.name.en,
        meta.description.zh,
        meta.description.en,
        ...meta.discovery.searchTerms,
      ]
        .join(" ")
        .toLowerCase();
      return q.split(/\s+/).every((word) => haystack.includes(word));
    });
  }, [activeCategory, filter]);

  const sections = React.useMemo(() => {
    const cats = activeCategory
      ? CUE_CATEGORIES.filter((c) => c.id === activeCategory)
      : CUE_CATEGORIES;
    return cats
      .map((cat) => ({
        ...cat,
        items: filtered.filter((c) => c.meta.category === cat.id),
      }))
      .filter((s) => s.items.length > 0);
  }, [activeCategory, filtered]);

  return (
    <div className="min-w-0 flex-1 pb-24">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            {t("组件库", "Components")}
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            {t(
              "点开任意组件即可实时试玩、复制源码、下载 ZIP 或一键复制给 AI。",
              "Click any component to interact live, copy source, download ZIP, or hand off to your coding agent.",
            )}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Grid / List segmented pill (LeiBox catalog bar) */}
          <div className="inline-flex rounded-full border border-border/80 bg-muted/40 p-0.5">
            <button
              type="button"
              onClick={() => setView("grid")}
              className={cn(
                "inline-flex h-7 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-xs transition-colors",
                view === "grid"
                  ? "bg-background font-medium text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <LayoutGrid className="size-3.5 shrink-0" />
              <span className="inline-block">{t("网格", "Grid")}</span>
            </button>
            <button
              type="button"
              onClick={() => setView("list")}
              className={cn(
                "inline-flex h-7 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-xs transition-colors",
                view === "list"
                  ? "bg-background font-medium text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <List className="size-3.5 shrink-0" />
              <span className="inline-block">{t("列表", "List")}</span>
            </button>
          </div>

          {/* Inline filter input */}
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder={t("筛选组件...", "Filter...")}
              className="h-8 w-40 rounded-full border border-border/80 bg-muted/40 pl-8 pr-3 text-xs text-foreground placeholder:text-muted-foreground/75 focus:border-foreground/40 focus:bg-background focus:outline-none sm:w-52"
            />
          </div>
        </div>
      </div>

      {/* Category quick filter chips */}
      <div className="mt-5 flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => onSelectCategory(null)}
          className={cn(
            "h-7 cursor-pointer whitespace-nowrap rounded-full border px-3 text-xs transition-colors",
            !activeCategory
              ? "border-foreground bg-foreground font-medium text-background"
              : "border-border bg-card text-muted-foreground hover:text-foreground",
          )}
        >
          <span className="inline-block">{t("全部", "All")} ({REGISTERED_COMPONENTS.length})</span>
        </button>
        {CUE_CATEGORIES.filter((cat) =>
          REGISTERED_COMPONENTS.some((c) => c.meta.category === cat.id),
        ).map((cat) => {
          const count = REGISTERED_COMPONENTS.filter((c) => c.meta.category === cat.id).length;
          const active = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(active ? null : cat.id)}
              className={cn(
                "h-7 cursor-pointer whitespace-nowrap rounded-full border px-3 text-xs transition-colors",
                active
                  ? "border-foreground bg-foreground font-medium text-background"
                  : "border-border bg-card text-muted-foreground hover:text-foreground",
              )}
            >
              <span className="inline-block">{cat.label[locale]} ({count})</span>
            </button>
          );
        })}
      </div>

      {sections.length === 0 ? (
        <div className="mt-16 rounded-2xl border border-dashed border-border py-16 text-center text-sm text-muted-foreground">
          {t("没有符合筛选条件的组件。", "No components match your filter.")}
        </div>
      ) : (
        <div className="mt-10 space-y-12">
          {sections.map((section) => (
            <section key={section.id}>
              <div className="mb-4 flex items-baseline gap-2">
                <h2 className="text-base font-semibold tracking-tight text-foreground">
                  {section.label[locale]}
                </h2>
                <span className="font-mono text-xs text-muted-foreground">
                  {section.items.length}
                </span>
              </div>

              {view === "grid" ? (
                <ul className="grid grid-cols-1 gap-x-6 gap-y-10 md:grid-cols-2">
                  {section.items.map((entry) => {
                    const { meta } = entry;
                    return (
                    <li key={meta.slug} className="group flex flex-col gap-3.5">
                      <div
                        onClick={() => navigate(`/components/${meta.slug}`)}
                        role="link"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            navigate(`/components/${meta.slug}`);
                          }
                        }}
                        className="cuekit-stage-grid relative flex h-[320px] cursor-pointer items-center justify-center overflow-hidden rounded-2xl border border-border/80 bg-stage p-6 transition-colors group-hover:border-foreground/25"
                      >
                        <div
                          className="pointer-events-none flex w-full items-center justify-center"
                          aria-hidden="true"
                        >
                          <LazyDemoStage entry={entry} compact locale={locale} />
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => navigate(`/components/${meta.slug}`)}
                        className="cursor-pointer px-1 text-left"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-[15.5px] font-medium tracking-tight text-foreground group-hover:underline">
                            {meta.name[locale]}
                          </h3>
                          <ArrowRight className="size-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
                        </div>
                        <p className="mt-1 line-clamp-2 text-[13.5px] leading-relaxed text-muted-foreground">
                          {meta.description[locale]}
                        </p>
                      </button>
                    </li>
                    );
                  })}
                </ul>
              ) : (
                <ul className="divide-y divide-border/70 rounded-2xl border border-border/80 bg-card">
                  {section.items.map(({ meta }) => (
                    <li key={meta.slug}>
                      <button
                        type="button"
                        onClick={() => navigate(`/components/${meta.slug}`)}
                        className="flex w-full cursor-pointer items-center justify-between gap-4 px-4 py-3.5 text-left transition-colors hover:bg-muted/50"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-foreground">
                              {meta.name[locale]}
                            </span>
                            <span className="font-mono text-xs text-muted-foreground">
                              {meta.slug}
                            </span>
                          </div>
                          <p className="mt-0.5 truncate text-xs text-muted-foreground">
                            {meta.description[locale]}
                          </p>
                        </div>
                        <ArrowRight className="size-4 shrink-0 text-muted-foreground" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
