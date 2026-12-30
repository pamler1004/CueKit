import * as React from "react";
import { ArrowDown, ArrowUp, Plus } from "lucide-react";
import { FloatingPillNavbar } from "./index";

const COPY = {
  zh: {
    a11y: "主导航",
    brand: "CueKit",
    action: "新建",
    items: [
      ["overview", "概览", "产品概览", "一个安静的中性组件库，专注 AI 界面里恰到好处的反馈。"],
      ["activity", "动态", "最近动态", "滑块、胶囊与浮层都遵循同一套快阻尼动效参数。"],
      ["members", "成员", "协作者", "设计与工程共用同一份设计宪法，保证风格不漂移。"],
      ["settings", "设置", "工作区设置", "在这里管理主题、语言与注册表的同步方式。"],
    ] as const,
    body: [
      "向下滚动时导航会收成紧凑态：只保留品牌标记、当前路由和快捷按钮；回到顶部附近自动还原。",
      "把鼠标划过各个路由，可以看到柔和的高亮即时跟随指针，当前路由则由实心胶囊标出。",
      "使用左右方向键、Home 与 End 可以在路由之间切换，和点击的效果完全一致。",
    ],
    controls: {
      top: "回到顶部",
      down: "向下滚动",
      condensed: { auto: "紧凑态：跟随滚动", on: "紧凑态：开", off: "紧凑态：关" },
    },
    hint: "在卡片内滚动，或点击路由跳转",
  },
  en: {
    a11y: "Primary navigation",
    brand: "CueKit",
    action: "New",
    items: [
      ["overview", "Overview", "Product overview", "A quiet, neutral component library focused on well-timed feedback for AI interfaces."],
      ["activity", "Activity", "Recent activity", "Sliders, pills, and overlays all share the same fast-damped motion tokens."],
      ["members", "Members", "Collaborators", "Design and engineering work from one design constitution, so the style never drifts."],
      ["settings", "Settings", "Workspace settings", "Manage theme, language, and how the registry stays in sync."],
    ] as const,
    body: [
      "Scroll down and the bar condenses: only the brand mark, the active route, and the quick action remain. It restores near the top.",
      "Move the pointer across routes to see the soft highlight snap to whichever one is underneath. The active route sits in a solid pill.",
      "Use the left and right arrow keys, Home, and End to move between routes, exactly like clicking.",
    ],
    controls: {
      top: "Back to top",
      down: "Scroll down",
      condensed: { auto: "Condensed: follows scroll", on: "Condensed: on", off: "Condensed: off" },
    },
    hint: "Scroll inside the card, or click a route to jump",
  },
} as const;

type Route = (typeof COPY)["zh"]["items"][number][0];

const NAV_TOP = 76;

export default function FloatingPillNavbarDemo({
  compact = false,
  locale = "zh",
}: {
  compact?: boolean;
  locale?: "zh" | "en";
}) {
  const t = COPY[locale];
  const [route, setRoute] = React.useState<Route>("overview");
  const [drafts, setDrafts] = React.useState(0);
  const [forced, setForced] = React.useState<boolean | null>(null);
  const scrollRef = React.useRef<HTMLDivElement | null>(null);

  // The compact showcase trims itself when its host card is narrow (single-column catalog).
  const compactRef = React.useRef<HTMLDivElement | null>(null);
  const [narrow, setNarrow] = React.useState(false);
  React.useEffect(() => {
    if (!compact) return;
    const node = compactRef.current;
    if (!node || typeof ResizeObserver === "undefined") return;
    const update = () => setNarrow(node.clientWidth < 350);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, [compact]);

  const navItems = React.useMemo(
    () => (compact ? t.items.slice(0, narrow ? 2 : 3) : t.items).map(([value, label]) => ({ value, label })),
    [t, compact, narrow],
  );
  const sharedProps = {
    items: navItems,
    value: route,
    onValueChange: (next: string) => {
      setRoute(next as Route);
      if (!compact) scrollToRoute(next);
    },
    brand: {
      icon: <img src="/brand/cuekit-mark.webp" alt="" draggable={false} className="size-7 rounded-full bg-card object-contain" />,
      label: compact && narrow ? undefined : t.brand,
    },
    action: {
      icon: <Plus />,
      label: compact && narrow ? "" : t.action,
      "aria-label": t.action,
      onClick: () => setDrafts(count => count + 1),
    },
    ariaLabel: t.a11y,
  } as const;

  const scrollToRoute = (next: string, behavior: ScrollBehavior = "smooth") => {
    const container = scrollRef.current;
    const section = container?.querySelector<HTMLElement>(`[data-route="${next}"]`);
    if (!container || !section) return;
    container.scrollTo({ top: Math.max(0, section.offsetTop - NAV_TOP), behavior });
  };

  // Keep the active route in step with manual scrolling.
  React.useEffect(() => {
    if (compact) return;
    const container = scrollRef.current;
    if (!container) return;
    let frame = 0;
    const compute = () => {
      frame = 0;
      const sections = Array.from(container.querySelectorAll<HTMLElement>("[data-route]"));
      let current = sections[0]?.dataset.route;
      sections.forEach((section) => {
        if (section.offsetTop - container.scrollTop <= NAV_TOP + 24) current = section.dataset.route;
      });
      if (current) setRoute(current as Route);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(compute);
    };
    container.addEventListener("scroll", schedule, { passive: true });
    return () => {
      container.removeEventListener("scroll", schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [compact]);

  if (compact) {
    return (
      <div ref={compactRef} className="flex w-full flex-col items-center gap-4">
        <FloatingPillNavbar {...sharedProps} onValueChange={(next) => setRoute(next as Route)} />
        <FloatingPillNavbar {...sharedProps} condensed onValueChange={(next) => setRoute(next as Route)} />
      </div>
    );
  }

  const buttonClass =
    "inline-flex min-h-8 shrink-0 cursor-pointer whitespace-nowrap items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-[13px] text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96]";
  const condensedLabel =
    forced === null ? t.controls.condensed.auto : forced ? t.controls.condensed.on : t.controls.condensed.off;

  return (
    <div className="@container flex w-full max-w-[640px] flex-col gap-4">
      <div
        ref={scrollRef}
        tabIndex={0}
        className="relative h-[300px] overflow-y-auto rounded-2xl border border-border/80 bg-background shadow-[0_1px_2px_rgba(0,0,0,0.04)] [scrollbar-width:thin]"
      >
        <div className="sticky top-3 z-10 flex justify-center px-4">
          <FloatingPillNavbar
            {...sharedProps}
            condensed={forced ?? undefined}
            condenseOnScroll
            scrollRef={scrollRef}
          />
        </div>
        <div className="space-y-10 px-6 pb-10 pt-5">
          {t.items.map(([value, , heading, lead], index) => (
            <section key={value} data-route={value} className="scroll-m-20">
              <p className="font-mono text-xs text-muted-foreground">0{index + 1}</p>
              <h3 className="mt-1 text-[15px] font-semibold tracking-tight text-foreground">{heading}</h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">{lead}</p>
              <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">{t.body[index % t.body.length]}</p>
            </section>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setForced(null);
              scrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className={buttonClass}
          >
            <ArrowUp className="size-3.5" />
            {t.controls.top}
          </button>
          <button
            type="button"
            onClick={() => {
              setForced(null);
              const container = scrollRef.current;
              container?.scrollTo({ top: container.scrollTop + 200, behavior: "smooth" });
            }}
            className={buttonClass}
          >
            <ArrowDown className="size-3.5" />
            {t.controls.down}
          </button>
          <button
            type="button"
            aria-pressed={forced === true}
            onClick={() => setForced((value) => (value === null ? true : value ? false : null))}
            className={`${buttonClass} aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background aria-pressed:hover:bg-foreground/90`}
          >
            {condensedLabel}
          </button>
        </div>
        <p role="status" className="text-xs text-muted-foreground">{drafts
          ? (locale === "zh" ? `新增草稿 · ${drafts} 份` : `Drafts created · ${drafts}`)
          : t.hint}</p>
      </div>
    </div>
  );
}
