import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Bell,
  BookOpen,
  Compass,
  Download,
  GitBranch,
  Layers,
  LayoutGrid,
  Orbit,
  PenLine,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import { CUE_CATEGORIES, type CueCategoryId } from "@registry/schema";
import { REGISTERED_COMPONENTS } from "@/generated/registry";
import { useApp } from "@/context/app-context";
import { SiteLink } from "@/components/shell/site-link";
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
  getCategoryHref: (category: CueCategoryId | null) => string;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export function DocsSidebar({
  activeCategory = null,
  getCategoryHref,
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

  const guides = [
    { href: "/docs/install", icon: Download, label: t("安装指南", "Installation") },
    { href: "/docs/ai", icon: Sparkles, label: t("AI Skill 接入", "AI Integration") },
    { href: "/", icon: BookOpen, label: t("关于 CueKit", "Introduction") },
  ];

  const categories = React.useMemo(
    () =>
      CUE_CATEGORIES.map((cat) => ({
        ...cat,
        count: REGISTERED_COMPONENTS.filter((c) => c.meta.category === cat.id).length,
      })).filter((g) => g.count > 0),
    [],
  );

  const navContent = (
    <div className="flex h-full flex-col overflow-y-auto px-2 py-4">
      <div className="flex flex-col gap-6">
        <div>
          <div className="px-2.5 pb-2 text-[12px] font-medium text-muted-foreground/75">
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
                    aria-current={active ? "page" : undefined}
                    onClick={() => {
                      navigate(item.href);
                      onCloseMobile?.();
                    }}
                    className={cn(
                      "flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[14px] transition-colors focus-visible:outline-2 focus-visible:outline-ring motion-reduce:transition-none",
                      active
                        ? "cuekit-exhibit-control cuekit-sidebar-selection font-medium text-foreground"
                        : "text-foreground/80 hover:bg-muted/60 hover:text-foreground",
                    )}
                  >
                    <Icon className="size-4 shrink-0 stroke-[1.7] opacity-75" />
                    <span className="truncate">{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div>
          <div className="px-2.5 pb-2 text-[12px] font-medium text-muted-foreground/75">
            {t("组件", "Components")}
          </div>
          <ul className="space-y-0.5">
            <li>
              <SiteLink
                href={getCategoryHref(null)}
                onClick={onCloseMobile}
                aria-current={route === "/components" && !activeCategory ? "page" : undefined}
                className={cn(
                  "flex w-full cursor-pointer items-center justify-between rounded-xl px-2.5 py-2 text-[14px] transition-colors focus-visible:outline-2 focus-visible:outline-ring motion-reduce:transition-none",
                  route === "/components" && !activeCategory
                    ? "cuekit-exhibit-control cuekit-sidebar-selection font-medium text-foreground"
                    : "text-foreground/80 hover:bg-muted/60 hover:text-foreground",
                )}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <LayoutGrid className="size-4 shrink-0 stroke-[1.7] opacity-75" />
                  <span className="truncate">{t("浏览全部", "Browse All")}</span>
                </span>
                <span
                  className={cn(
                    "ml-2 shrink-0 cuekit-telemetry text-[12.5px]",
                    route === "/components" && !activeCategory
                      ? "text-foreground/70"
                      : "text-muted-foreground/75",
                  )}
                >
                  {REGISTERED_COMPONENTS.length}
                </span>
              </SiteLink>
            </li>

            {categories.map((group) => {
              const isSelected =
                (route === "/components" && activeCategory === group.id) ||
                activeComponentCategory === group.id;
              const CatIcon = CATEGORY_ICONS[group.id];
              return (
                <li key={group.id}>
                  <SiteLink
                    href={getCategoryHref(group.id)}
                    onClick={onCloseMobile}
                    aria-current={isSelected ? "true" : undefined}
                    className={cn(
                      "flex w-full cursor-pointer items-center justify-between rounded-xl px-2.5 py-2 text-[14px] transition-colors focus-visible:outline-2 focus-visible:outline-ring motion-reduce:transition-none",
                      isSelected
                        ? "cuekit-exhibit-control cuekit-sidebar-selection font-medium text-foreground"
                        : "text-foreground/80 hover:bg-muted/60 hover:text-foreground",
                    )}
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <CatIcon className="size-4 shrink-0 stroke-[1.7] opacity-75" />
                      <span className="min-w-0 break-words leading-snug">{group.label[locale]}</span>
                    </span>
                    <span
                      className={cn(
                        "ml-2 shrink-0 cuekit-telemetry text-[12.5px]",
                        isSelected ? "text-foreground/70" : "text-muted-foreground/75",
                      )}
                    >
                      {group.count}
                    </span>
                  </SiteLink>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="sticky top-[72px] hidden h-[calc(100vh-88px)] w-[228px] shrink-0 lg:block">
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
              className="fixed inset-y-0 left-0 z-10 flex w-[264px] flex-col bg-background shadow-2xl"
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
