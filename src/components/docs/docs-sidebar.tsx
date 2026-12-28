import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { BookOpen, ChevronRight, Download, LayoutGrid, Sparkles, X } from "lucide-react";
import { CUE_CATEGORIES, type CueCategoryId } from "@registry/schema";
import { REGISTERED_COMPONENTS } from "@/generated/registry";
import { useApp } from "@/context/app-context";
import { cn } from "@/lib/utils";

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

  const grouped = CUE_CATEGORIES.map((cat) => ({
    ...cat,
    items: REGISTERED_COMPONENTS.filter((c) => c.meta.category === cat.id),
  })).filter((g) => g.items.length > 0);

  const navContent = (
    <div className="flex h-full flex-col gap-5 overflow-y-auto px-3 py-4">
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
            const isOpen = expanded.has(group.id);
            const isCatSelected = route === "/components" && activeCategory === group.id;
            return (
              <li key={group.id} className="pt-0.5">
                <div className="flex items-center">
                  <button
                    type="button"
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
                    <span className="flex items-center gap-1.5">
                      <ChevronRight
                        className={cn(
                          "size-3.5 transition-transform duration-200",
                          isOpen && "rotate-90",
                        )}
                      />
                      <span>{group.label[locale]}</span>
                    </span>
                    <span className="font-mono text-xs tabular-nums text-muted-foreground">
                      {group.items.length}
                    </span>
                  </button>
                </div>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.ul
                      initial={reduced ? false : { height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={reduced ? undefined : { height: 0, opacity: 0 }}
                      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden pl-4"
                    >
                      <div className="space-y-0.5 border-l border-border/70 py-1 pl-2">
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
                      </div>
                    </motion.ul>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop floating rounded sidebar (240px, LeiBox DESIGN.md layout) */}
      <aside className="sticky top-[72px] hidden h-[calc(100vh-88px)] w-[240px] shrink-0 rounded-2xl border border-border/70 bg-background/85 backdrop-blur-md lg:block">
        {navContent}
      </aside>

      {/* Mobile slide-over drawer */}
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
              className="fixed inset-y-0 left-0 z-10 flex w-[270px] flex-col border-r border-border bg-background shadow-2xl"
            >
              <div className="flex h-14 items-center justify-between border-b border-border/70 px-4">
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
