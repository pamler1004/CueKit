import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Bell,
  BookOpen,
  ChevronRight,
  Compass,
  Download,
  GitBranch,
  Layers,
  LayoutGrid,
  Orbit,
  PenLine,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import { CUE_CATEGORIES, type CueCategoryId } from "@registry/schema";
import { REGISTERED_COMPONENTS } from "@/generated/registry";
import { useApp } from "@/context/app-context";
import { DocsCategoryPanel } from "@/components/docs/docs-category-panel";
import { cn } from "@/lib/utils";

const CATEGORY_ICONS: Record<CueCategoryId, React.ComponentType<{ className?: string }>> = {
  "ai-feedback": Sparkles,
  "ai-composer": PenLine,
  "ai-workflow": GitBranch,
  "creative-motion": Orbit,
  navigation: Compass,
  surfaces: Layers,
  controls: SlidersHorizontal,
  feedback: Bell,
};

interface DocsSidebarProps {
  activeCategory?: CueCategoryId | null;
  onSelectCategory?: (category: CueCategoryId | null) => void;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export function DocsSidebar({
  activeCategory = null,
  onSelectCategory,
  mobileOpen = false,
  onCloseMobile,
}: DocsSidebarProps) {
  const { t, locale, route, navigate } = useApp();
  const reduced = Boolean(useReducedMotion());
  const navId = React.useId();

  const activeSlug = route.startsWith("/components/") ? route.replace("/components/", "") : null;
  const activeComponentCategory = React.useMemo(() => {
    if (!activeSlug) return null;
    return REGISTERED_COMPONENTS.find((c) => c.meta.slug === activeSlug)?.meta.category ?? null;
  }, [activeSlug]);

  const [expanded, setExpanded] = React.useState<Set<CueCategoryId>>(() => {
    const initial = new Set<CueCategoryId>(["ai-feedback", "ai-composer", "ai-workflow"]);
    if (activeComponentCategory) initial.add(activeComponentCategory);
    return initial;
  });
  const [sidebarQuery, setSidebarQuery] = React.useState("");

  React.useEffect(() => {
    if (activeComponentCategory) {
      setExpanded((prev) => new Set(prev).add(activeComponentCategory));
    }
  }, [activeComponentCategory]);

  const toggleCategory = (id: CueCategoryId) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const guides = [
    { href: "/docs/install", icon: Download, label: t("安装指南", "Installation") },
    { href: "/docs/ai", icon: Sparkles, label: t("AI Skill 接入", "AI Integration") },
    { href: "/", icon: BookOpen, label: t("关于 CueKit", "Introduction") },
  ];

  const q = sidebarQuery.trim().toLowerCase();
  const grouped = CUE_CATEGORIES.map((cat) => {
    const items = REGISTERED_COMPONENTS.filter((c) => {
      if (c.meta.category !== cat.id) return false;
      if (!q) return true;
      return (
        c.meta.slug.toLowerCase().includes(q) ||
        c.meta.name.zh.toLowerCase().includes(q) ||
        c.meta.name.en.toLowerCase().includes(q) ||
        cat.label.zh.toLowerCase().includes(q) ||
        cat.label.en.toLowerCase().includes(q)
      );
    });
    return { ...cat, items };
  }).filter((g) => g.items.length > 0);

  const navContent = (
    <div className="flex h-full flex-col">
      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-2 py-4">
      <div>
        <div className="px-2 pb-1.5 text-[11.5px] font-medium text-muted-foreground/75">
          {t("入门指南", "Getting Started")}
        </div>
        <ul className="space-y-0.5">
          {guides.map((item) => {
            const Icon = item.icon;
            const active = route === item.href;
            return (
              <li key={item.href}>
                <button
                  type="button"
                  onClick={() => {
                    navigate(item.href);
                    onCloseMobile?.();
                  }}
                  className={cn(
                    "flex w-full cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-left text-[13.5px] transition-colors",
                    active
                      ? "bg-muted font-medium text-foreground"
                      : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                  )}
                >
                  <Icon className="size-3.5 shrink-0 opacity-75" />
                  <span>{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div>
        <div className="px-2 pb-1.5 text-[11.5px] font-medium text-muted-foreground/75">
          {t("组件", "Components")}
        </div>
        <ul className="space-y-0.5">
          <li>
            <button
              type="button"
              onClick={() => {
                onSelectCategory?.(null);
                if (route !== "/components") navigate("/components");
                onCloseMobile?.();
              }}
              className={cn(
                "flex w-full cursor-pointer items-center justify-between rounded-lg px-2 py-1.5 text-[13.5px] transition-colors",
                route === "/components" && !activeCategory
                  ? "bg-muted font-medium text-foreground"
                  : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
              )}
            >
              <span className="flex items-center gap-2">
                <LayoutGrid className="size-3.5 opacity-75" />
                <span>{t("浏览全部", "Browse All")}</span>
              </span>
              <span className="font-mono text-xs tabular-nums text-muted-foreground">
                {REGISTERED_COMPONENTS.length}
              </span>
            </button>
          </li>

          {grouped.map((group) => {
            const isOpen = q ? true : expanded.has(group.id);
            const isCatSelected = route === "/components" && activeCategory === group.id;
            const panelId = `${navId}-cat-${group.id}`;
            const CatIcon = CATEGORY_ICONS[group.id];
            return (
              <li key={group.id} className="pt-0.5">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => {
                    toggleCategory(group.id);
                    if (onSelectCategory) {
                      onSelectCategory(group.id);
                      if (route !== "/components") navigate("/components");
                    }
                  }}
                  className={cn(
                    "flex w-full cursor-pointer items-center justify-between rounded-lg px-2 py-1.5 text-[13.5px] transition-colors",
                    isCatSelected
                      ? "bg-muted font-medium text-foreground"
                      : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                  )}
                >
                  <span className="flex min-w-0 items-center gap-1.5">
                    <CatIcon className="size-3.5 shrink-0 opacity-70" />
                    <span className="truncate">{group.label[locale]}</span>
                  </span>
                  <span className="flex shrink-0 items-center gap-1">
                    <span className="font-mono text-xs tabular-nums text-muted-foreground">
                      {group.items.length}
                    </span>
                    <ChevronRight
                      className={cn(
                        "size-3 opacity-55 transition-transform duration-200",
                        isOpen && "rotate-90",
                      )}
                    />
                  </span>
                </button>

                <DocsCategoryPanel
                  id={panelId}
                  category={group.id}
                  expanded={isOpen}
                  reducedMotion={reduced}
                >
                  {group.items.map(({ meta }) => {
                    const current = activeSlug === meta.slug;
                    return (
                      <li key={meta.slug}>
                        <button
                          type="button"
                          onClick={() => {
                            navigate(`/components/${meta.slug}`);
                            onCloseMobile?.();
                          }}
                          className={cn(
                            "block w-full cursor-pointer truncate rounded-lg px-2 py-1.5 text-left text-[13px] transition-colors",
                            current
                              ? "bg-muted font-medium text-foreground"
                              : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                          )}
                        >
                          {meta.name[locale]}
                        </button>
                      </li>
                    );
                  })}
                </DocsCategoryPanel>
              </li>
            );
          })}
        </ul>
      </div>
      </div>

      {/* Bottom quick filter */}
      <div className="px-2 pb-3 pt-2">
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground/75" />
          <input
            value={sidebarQuery}
            onChange={(e) => setSidebarQuery(e.target.value)}
            placeholder={t("快速筛侧栏...", "Filter sidebar...")}
            className="h-8 w-full rounded-xl bg-muted/55 pl-8 pr-7 text-xs text-foreground placeholder:text-muted-foreground/70 transition-colors focus:bg-muted/90 focus:outline-none"
          />
          {sidebarQuery && (
            <button
              type="button"
              onClick={() => setSidebarQuery("")}
              aria-label={t("清空筛选", "Clear filter")}
              className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer text-muted-foreground hover:text-foreground"
            >
              <X className="size-3" />
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="sticky top-[72px] hidden h-[calc(100vh-88px)] w-[236px] shrink-0 lg:block">
        {navContent}
      </aside>

      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onCloseMobile}
              className="fixed inset-0 bg-background/60 backdrop-blur-xs"
            />
            <motion.aside
              initial={reduced ? false : { x: "-100%" }}
              animate={{ x: 0 }}
              exit={reduced ? undefined : { x: "-100%" }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-y-0 left-0 z-10 flex w-[270px] flex-col bg-background shadow-2xl"
            >
              <div className="flex h-14 items-center justify-between px-4">
                <span className="text-sm font-semibold">CueKit</span>
                <button
                  type="button"
                  onClick={onCloseMobile}
                  className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted"
                >
                  <X className="size-4" />
                </button>
              </div>
              <div className="min-h-0 flex-1">{navContent}</div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
