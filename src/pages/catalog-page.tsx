import * as React from "react";
import { ArrowRight, ArrowUpRight, Check, ChevronDown, Copy, LayoutGrid, List, Rows3, Search, X } from "lucide-react";
import { CUE_CATEGORIES } from "@registry/schema";
import { REGISTERED_COMPONENTS } from "@/generated/registry";
import { useApp } from "@/context/app-context";
import { fetchComponentCode } from "@/hooks/use-component-code";
import { GalleryTile } from "@/components/docs/gallery-tile";
import { FeedStageCard } from "@/components/docs/feed-stage-card";
import { SiteLink } from "@/components/shell/site-link";
import { catalogDetailHref, catalogHref, type CatalogState } from "@/lib/catalog-location";
import { cn } from "@/lib/utils";

const views = [
  { id: "grid", icon: LayoutGrid, label: { zh: "网格", en: "Grid" } },
  { id: "feed", icon: Rows3, label: { zh: "展台流", en: "Feed" } },
  { id: "list", icon: List, label: { zh: "列表", en: "List" } },
] as const;

export function CatalogPage({ state }: { state: CatalogState }) {
  const { t, locale, navigate } = useApp();
  const { category, view, query } = state;
  const filterRef = React.useRef<HTMLInputElement>(null);
  const categoryInfo = CUE_CATEGORIES.find((item) => item.id === category);
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);

  const sections = CUE_CATEGORIES.filter(({ id }) => !category || category === id)
    .map((section) => ({
      ...section,
      items: REGISTERED_COMPONENTS.filter(({ meta }) => {
        if (meta.category !== section.id) return false;
        if (!words.length) return true;
        const haystack = [
          meta.slug, meta.name.zh, meta.name.en, meta.description.zh, meta.description.en,
          ...meta.discovery.searchTerms, ...meta.discovery.useCases,
        ].join(" ").toLowerCase();
        return words.every((word) => haystack.includes(word));
      }),
    }))
    .filter(({ items }) => items.length > 0);
  const count = sections.reduce((sum, { items }) => sum + items.length, 0);

  function updateFilter(query: string) {
    navigate(catalogHref({ ...state, query }), { replace: true, scroll: false });
  }

  return (
    <div className="min-w-0 pb-24">
      <header className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            {categoryInfo?.label[locale] ?? t("组件库", "Components")}
          </h1>
          <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted-foreground">
            {categoryInfo?.description[locale] ?? t(
              "按用途浏览组件，用展台流直接试玩和查看源码。",
              "Browse by purpose, or switch to Feed to try components and see their source in place.",
            )}
          </p>
        </div>
        {!category && (
          <SiteLink href="/workflows" className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-muted/55 px-3.5 text-[13px] font-medium hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring">
            <span className="cuekit-optical-label">{t("试玩工作流", "Try a workflow")}</span>
            <ArrowUpRight aria-hidden="true" className="size-3.5 text-muted-foreground" />
          </SiteLink>
        )}
      </header>

      <div className="mt-6 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div role="group" aria-label={t("浏览方式", "View mode")} className="cuekit-exhibit-slot inline-flex self-start rounded-full p-0.5">
          {views.map(({ id, icon: Icon, label }) => (
            <button
              key={id}
              type="button"
              aria-pressed={view === id}
              onClick={() => navigate(catalogHref({ ...state, view: id }), { scroll: false })}
              className={cn(
                "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-2.5 text-[13px] transition-colors motion-safe:active:scale-[0.96] sm:px-3.5 focus-visible:outline-2 focus-visible:outline-ring motion-reduce:transition-none",
                view === id ? "cuekit-exhibit-control font-medium text-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Icon aria-hidden="true" className="size-3.5 shrink-0" />
              <span className="cuekit-optical-label">{label[locale]}</span>
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-2 min-[380px]:flex-row min-[380px]:items-center xl:w-64">
          <div className="relative min-w-0 min-[380px]:max-w-[46%] shrink-0 lg:hidden">
            <select
              value={category ?? ""}
              aria-label={t("组件分类", "Component category")}
              onChange={(event) => {
                const next = CUE_CATEGORIES.find(({ id }) => id === event.target.value);
                navigate(catalogHref({ ...state, category: next?.id ?? null }));
              }}
              className="cuekit-exhibit-slot h-9 w-full appearance-none rounded-full pl-3 pr-8 text-xs text-foreground focus-visible:outline-2 focus-visible:outline-ring"
            >
              <option value="">{t("全部分类", "All categories")}</option>
              {CUE_CATEGORIES.map(({ id, label }) => <option value={id} key={id}>{label[locale]}</option>)}
            </select>
            <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          </div>
          <div role="search" aria-label={t("组件库筛选", "Filter the catalog")} className="relative min-w-0 flex-1">
            <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              ref={filterRef}
              value={query}
              onChange={(event) => updateFilter(event.target.value)}
              aria-label={t("筛选组件", "Filter components")}
              placeholder={t("按名称或用途筛选", "Filter components")}
              className="cuekit-exhibit-slot h-9 w-full rounded-full pl-9 pr-9 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring"
            />
            {query && (
              <button
                type="button"
                aria-label={t("清除筛选", "Clear filter")}
                onClick={() => { updateFilter(""); filterRef.current?.focus(); }}
                className="absolute right-1 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      <p role="status" className="mt-4 text-xs tabular-nums text-muted-foreground">
        {t(`${count} 个组件`, `${count} ${count === 1 ? "component" : "components"}`)}
      </p>

      {count === 0 ? (
        <div className="mt-5 cuekit-exhibit-slot rounded-2xl px-4 py-12 text-center text-sm">
          <p>{t("没有符合条件的组件", "No matching components")}</p>
          {query && (
            <button
              type="button"
              onClick={() => { updateFilter(""); filterRef.current?.focus(); }}
              className="cuekit-exhibit-control mt-3 inline-flex min-h-8 cursor-pointer items-center rounded-full px-4 text-xs font-medium text-foreground focus-visible:outline-2 focus-visible:outline-ring"
            >
              {t("清除筛选", "Clear filter")}
            </button>
          )}
        </div>
      ) : (
        <div className="mt-5 space-y-12">
          {sections.map((section) => (
            <section key={section.id} aria-labelledby={`catalog-${section.id}`}>
              <h2 id={`catalog-${section.id}`} className={cn("mb-4 text-base font-semibold tracking-tight", category && "sr-only")}>
                {section.label[locale]}
              </h2>
              {view === "grid" ? (
                <ul className="grid grid-cols-1 gap-x-6 gap-y-9 md:grid-cols-2">
                  {section.items.map((entry) => (
                    <li key={entry.meta.slug} className="min-w-0">
                      <GalleryTile
                        entry={entry}
                        href={catalogDetailHref(entry.meta.slug, state)}
                        action={<QuickCopy slug={entry.meta.slug} name={entry.meta.name[locale]} />}
                      />
                    </li>
                  ))}
                </ul>
              ) : view === "feed" ? (
                <div className="mx-auto max-w-3xl space-y-10">
                  {section.items.map((entry) => (
                    <FeedStageCard key={entry.meta.slug} entry={entry} href={catalogDetailHref(entry.meta.slug, state)} />
                  ))}
                </div>
              ) : (
                <ul className="space-y-1">
                  {section.items.map(({ meta }) => (
                    <li key={meta.slug}>
                      <SiteLink
                        href={catalogDetailHref(meta.slug, state)}
                        className="flex min-h-14 items-center justify-between gap-4 rounded-xl px-3.5 py-2.5 transition-colors hover:bg-muted/55 focus-visible:outline-2 focus-visible:outline-ring motion-reduce:transition-none"
                      >
                        <div className="min-w-0">
                          <h3 className="text-sm font-medium">{meta.name[locale]}</h3>
                          <p className="mt-1 truncate text-xs text-muted-foreground">{meta.description[locale]}</p>
                        </div>
                        <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
                      </SiteLink>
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

function QuickCopy({ slug, name }: { slug: string; name: string }) {
  const { t } = useApp();
  const [status, setStatus] = React.useState<"idle" | "loading" | "copied" | "error">("idle");

  React.useEffect(() => {
    if (status !== "copied" && status !== "error") return;
    const timer = window.setTimeout(() => setStatus("idle"), 2000);
    return () => window.clearTimeout(timer);
  }, [status]);

  async function copy() {
    setStatus("loading");
    try {
      const { files } = await fetchComponentCode(slug);
      await navigator.clipboard.writeText(files.map(({ content }) => content).join("\n\n"));
      setStatus("copied");
    } catch {
      setStatus("error");
    }
  }

  const label = status === "copied" ? t("已复制", "Copied")
    : status === "error" ? t("复制失败", "Copy failed")
    : status === "loading" ? t("读取源码", "Loading source")
    : t("复制源码", "Copy source");
  const Icon = status === "copied" ? Check : Copy;

  return (
    <>
      <button
        type="button"
        onClick={() => void copy()}
        disabled={status === "loading"}
        aria-label={`${label} · ${name}`}
        title={label}
        className={cn(
          "inline-flex h-8 items-center gap-1.5 rounded-full bg-background/95 px-2.5 text-xs text-foreground focus-visible:outline-2 focus-visible:outline-ring",
          status === "idle" && "[@media(hover:hover)]:opacity-0 group-hover:opacity-100 focus-visible:opacity-100",
        )}
      >
        <Icon aria-hidden="true" className="size-3.5" />
        {status !== "idle" && <span className="cuekit-optical-label">{label}</span>}
      </button>
      <span role="status" className="sr-only">{status !== "idle" && label}</span>
    </>
  );
}
