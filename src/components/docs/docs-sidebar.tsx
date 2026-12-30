import * as React from "react";
import { Dialog } from "@base-ui/react/dialog";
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
  const { t, locale, route } = useApp();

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
                  <SiteLink href={item.href} onClick={onCloseMobile} aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[14px] transition-colors focus-visible:outline-2 focus-visible:outline-ring motion-reduce:transition-none",
                      active
                        ? "cuekit-exhibit-control cuekit-sidebar-selection font-medium text-foreground"
                        : "text-foreground/80 hover:bg-muted/60 hover:text-foreground",
                    )}
                  >
                    <Icon className="size-4 shrink-0 stroke-[1.7] opacity-75" />
                    <span className="truncate">{item.label}</span>
                  </SiteLink>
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

      <Dialog.Root open={mobileOpen} onOpenChange={(open) => { if (!open) onCloseMobile?.(); }}>
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-40 bg-background/60 backdrop-blur-xs transition-opacity duration-150 data-starting-style:opacity-0 data-ending-style:opacity-0 motion-reduce:transition-none lg:hidden" />
          <Dialog.Popup
            id="component-sidebar"
            className="fixed inset-y-0 left-0 z-50 flex w-[min(17rem,calc(100%-2.5rem))] flex-col bg-background text-foreground shadow-2xl transition-[translate] duration-240 ease-[cubic-bezier(0.22,1,0.36,1)] data-starting-style:-translate-x-full data-ending-style:-translate-x-full motion-reduce:transition-none lg:hidden"
          >
            <div className="flex min-h-14 shrink-0 items-center justify-between px-4">
              <Dialog.Title className="text-sm font-semibold">{t("组件与指南", "Components and guides")}</Dialog.Title>
              <Dialog.Close aria-label={t("关闭组件侧栏", "Close component sidebar")} className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring">
                <X aria-hidden="true" className="size-4" />
              </Dialog.Close>
            </div>
            <nav className="min-h-0 flex-1 overscroll-contain" aria-label={t("组件与指南", "Components and guides")}>{navContent}</nav>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
