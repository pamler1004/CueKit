import * as React from "react";
import { ArrowRight, CornerUpLeft, FileCode2, Folder, Home, RotateCcw, Sparkles } from "lucide-react";
import { BreadcrumbMorph, type BreadcrumbItem } from "./index";

const COPY = {
  zh: {
    labels: { nav: "面包屑导航", expand: (n: number) => `显示 ${n} 个隐藏层级`, hidden: "隐藏的层级", current: "（当前）" },
    home: "主目录",
    path: ["素材库", "录音", "2026", "东京", "麦克风测试", "night-take-03.wav"],
    trail: ["导航", "组件目录", "BreadcrumbMorph"],
    controls: { deeper: "进入下一级", up: "返回上一级", reset: "重置路径" },
    callback: "onValueChange",
    depth: "路径深度",
    selected: "已选择",
    none: "尚未选择层级",
    hint: "点击 … 展开隐藏层级，Esc 或点击外部关闭",
  },
  en: {
    labels: { nav: "Breadcrumb", expand: (n: number) => `Show ${n} hidden levels`, hidden: "Hidden levels", current: " (current)" },
    home: "Home",
    path: ["Library", "Recordings", "2026", "Tokyo", "Mic checks", "night-take-03.wav"],
    trail: ["Navigation", "Catalog", "BreadcrumbMorph"],
    controls: { deeper: "Go deeper", up: "Go up", reset: "Reset path" },
    callback: "onValueChange",
    depth: "Path depth",
    selected: "Selected",
    none: "No level selected yet",
    hint: "Click the … pill to reveal hidden levels; Esc or an outside click closes it",
  },
} as const;

const INITIAL_DEPTH = 5;

type Copy = (typeof COPY)[keyof typeof COPY];

function buildItems(t: Copy, depth: number): BreadcrumbItem[] {
  return [
    { id: "home", label: t.home, icon: <Home />, iconOnly: true },
    ...t.path.slice(0, depth).map((label, index, all) => ({
      id: `level-${index}`,
      label,
      icon: index === all.length - 1 ? <FileCode2 /> : <Folder />,
    })),
  ];
}

export default function BreadcrumbMorphDemo({
  compact = false,
  locale = "zh",
}: {
  compact?: boolean;
  locale?: "zh" | "en";
}) {
  const t = COPY[locale];
  const [depth, setDepth] = React.useState(INITIAL_DEPTH);
  const [selected, setSelected] = React.useState<string | null>(null);

  const items = React.useMemo(() => buildItems(t, depth), [t, depth]);
  const trail = React.useMemo<BreadcrumbItem[]>(
    () => [
      { id: "cuekit", label: "CueKit", icon: <Sparkles /> },
      ...t.trail.map((label) => ({ id: label, label })),
    ],
    [t],
  );

  const handleNavigate = (id: string, index: number) => {
    setSelected(String(items[index]?.label ?? id));
    // Walking to an earlier crumb trims the path, which morphs the trail back.
    if (index < items.length - 1) setDepth(Math.max(1, index));
  };

  // Trim the trail while the host card is narrow (single-column catalog).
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

  if (compact) {
    return (
      <div
        ref={compactRef}
        className="flex w-full max-w-[420px] flex-col gap-5 rounded-2xl border border-border/80 bg-card px-5 py-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
      >
        <BreadcrumbMorph items={items} maxVisible={narrow ? 3 : 4} labels={t.labels} />
        <div className="h-px bg-border/70" />
        <BreadcrumbMorph items={narrow ? trail.slice(-2) : trail} labels={t.labels} />
      </div>
    );
  }

  const maxDepth = t.path.length;
  const buttonClass =
    "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-[13px] text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-card";

  return (
    <div className="flex w-full max-w-[520px] flex-col gap-4">
      <BreadcrumbMorph items={items} maxVisible={4} labels={t.labels} onValueChange={handleNavigate} />

      <div className="flex min-h-[188px] flex-col justify-between gap-3 rounded-xl border border-border/80 bg-card p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
        <p className="text-[13px] text-muted-foreground" aria-live="polite">
          {t.callback}
          <span className="ml-1.5 font-mono text-xs text-foreground">→</span>
          <span className="ml-1.5 font-medium text-foreground">{selected ?? t.none}</span>
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={depth <= 1}
            onClick={() => setDepth((value) => Math.max(1, value - 1))}
            className={buttonClass}
          >
            <CornerUpLeft className="size-3.5" />
            {t.controls.up}
          </button>
          <button
            type="button"
            disabled={depth >= maxDepth}
            onClick={() => setDepth((value) => Math.min(maxDepth, value + 1))}
            className={buttonClass}
          >
            {t.controls.deeper}
            <ArrowRight className="size-3.5" />
          </button>
          <button type="button" onClick={() => setDepth(INITIAL_DEPTH)} className={buttonClass}>
            <RotateCcw className="size-3.5" />
            {t.controls.reset}
          </button>
          <span className="ml-auto inline-flex h-8 items-center gap-1.5 rounded-full bg-muted px-3.5 text-xs text-muted-foreground">
            {t.depth}
            <span className="font-mono tabular-nums text-foreground">
              {items.length}
              <span className="text-muted-foreground/60">/{maxDepth + 1}</span>
            </span>
          </span>
        </div>
        <p className="text-xs text-muted-foreground/80">{t.hint}</p>
      </div>
    </div>
  );
}
