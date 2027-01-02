"use client";

import * as React from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  Bookmark,
  Check,
  Code2,
  Compass,
  Cpu,
  FileText,
  Filter,
  Flame,
  Folder,
  Globe,
  Hash,
  KeyRound,
  Layers,
  Link2,
  Lock,
  Search,
  Shield,
  SlidersHorizontal,
  Sparkles,
  Terminal,
  X,
  Zap,
} from "lucide-react";

export interface CurvedSymbolItem {
  id: string;
  label: string;
  category: string;
  keywords?: string[];
  glyph?: string;
  icon?: React.ReactNode;
}

export interface CurvedSymbolPickerLabels {
  searchPlaceholder: string;
  clearSearch: string;
  allCategory: string;
  gridLabel: string;
  emptyTitle: string;
  emptyReset: string;
}

export interface CurvedSymbolPickerProps {
  /** Custom items list; defaults to a curated monochrome glyph & icon library */
  items?: CurvedSymbolItem[];
  /** Controlled selected symbol id */
  value?: string;
  /** Uncontrolled initial selected symbol id */
  defaultValue?: string;
  /** Fired when a symbol is chosen */
  onValueChange?: (id: string, item: CurvedSymbolItem) => void;
  /** Height of the cylindrical scroll viewport in px */
  viewportHeight?: number;
  /** Show category filter pills under the pinned search field */
  showCategories?: boolean;
  /** Category display label formatter */
  formatCategory?: (category: string) => string;
  /** Accessible & UI text overrides */
  labels?: Partial<CurvedSymbolPickerLabels>;
  className?: string;
}

export const DEFAULT_CURVED_SYMBOLS: CurvedSymbolItem[] = [
  // Commands
  { id: "cmd", label: "Command", category: "commands", glyph: "⌘", keywords: ["meta", "key", "shortcut", "命令"] },
  { id: "opt", label: "Option", category: "commands", glyph: "⌥", keywords: ["alt", "modifier", "选项"] },
  { id: "shift", label: "Shift", category: "commands", glyph: "⇧", keywords: ["upper", "modifier", "上档"] },
  { id: "ctrl", label: "Control", category: "commands", glyph: "⌃", keywords: ["caret", "key", "控制"] },
  { id: "return", label: "Return", category: "commands", glyph: "↵", keywords: ["enter", "submit", "回车"] },
  { id: "tab", label: "Tab", category: "commands", glyph: "⇥", keywords: ["indent", "focus", "制表"] },
  { id: "esc", label: "Escape", category: "commands", glyph: "⎋", keywords: ["cancel", "close", "退出"] },
  { id: "delete", label: "Backspace", category: "commands", glyph: "⌫", keywords: ["erase", "remove", "退格"] },
  { id: "eject", label: "Eject", category: "commands", glyph: "⏏", keywords: ["release", "unmount", "弹出"] },
  { id: "section", label: "Section", category: "commands", glyph: "§", keywords: ["clause", "doc", "章节"] },
  { id: "pilcrow", label: "Paragraph", category: "commands", glyph: "¶", keywords: ["text", "format", "段落"] },
  { id: "ellipsis", label: "Ellipsis", category: "commands", glyph: "…", keywords: ["more", "continue", "省略"] },
  // Geometry
  { id: "star4", label: "Four-Point Star", category: "geometry", glyph: "✦", keywords: ["spark", "ai", "星标"] },
  { id: "diamond-dot", label: "Lozenge", category: "geometry", glyph: "◈", keywords: ["focus", "node", "菱形"] },
  { id: "bullseye", label: "Target", category: "geometry", glyph: "◎", keywords: ["ring", "optical", "同心圆"] },
  { id: "diamond", label: "Outline Diamond", category: "geometry", glyph: "◇", keywords: ["shape", "mark", "空心菱"] },
  { id: "triangle-up", label: "Delta Up", category: "geometry", glyph: "△", keywords: ["delta", "change", "三角"] },
  { id: "triangle-down", label: "Delta Down", category: "geometry", glyph: "▽", keywords: ["invert", "drop", "倒三角"] },
  { id: "square-dot", label: "Framed Point", category: "geometry", glyph: "▣", keywords: ["frame", "box", "方框"] },
  { id: "circle-half", label: "Half Contrast", category: "geometry", glyph: "◐", keywords: ["theme", "mode", "昼夜"] },
  { id: "infinity", label: "Infinity", category: "geometry", glyph: "∞", keywords: ["loop", "continuous", "无限"] },
  { id: "approx", label: "Approximate", category: "geometry", glyph: "≈", keywords: ["estimate", "math", "约等于"] },
  { id: "sum", label: "Summation", category: "geometry", glyph: "∑", keywords: ["total", "aggregate", "求和"] },
  { id: "not-equal", label: "Differs", category: "geometry", glyph: "≠", keywords: ["diff", "compare", "不等"] },
  // Arrows
  { id: "arrow-r", label: "Arrow Right", category: "arrows", glyph: "→", keywords: ["next", "forward", "向右"] },
  { id: "arrow-l", label: "Arrow Left", category: "arrows", glyph: "←", keywords: ["back", "prev", "向左"] },
  { id: "arrow-u", label: "Arrow Up", category: "arrows", glyph: "↑", keywords: ["up", "rise", "向上"] },
  { id: "arrow-d", label: "Arrow Down", category: "arrows", glyph: "↓", keywords: ["down", "fall", "向下"] },
  { id: "arrow-ne", label: "External Link", category: "arrows", icon: <ArrowUpRight className="size-4" />, keywords: ["open", "out", "外链"] },
  { id: "arrow-se", label: "Drill Down", category: "arrows", icon: <ArrowDownRight className="size-4" />, keywords: ["nested", "detail", "下钻"] },
  { id: "ccw", label: "Undo Cycle", category: "arrows", glyph: "↺", keywords: ["revert", "reset", "撤销"] },
  { id: "cw", label: "Redo Cycle", category: "arrows", glyph: "↻", keywords: ["refresh", "sync", "重试"] },
  { id: "swap", label: "Bidirectional", category: "arrows", glyph: "⇄", keywords: ["exchange", "sync", "交换"] },
  { id: "step-in", label: "Branch In", category: "arrows", glyph: "↳", keywords: ["reply", "indent", "分支"] },
  // UI Icons
  { id: "sparkles", label: "AI Assist", category: "icons", icon: <Sparkles className="size-4" />, keywords: ["ai", "generate", "智能"] },
  { id: "terminal", label: "Terminal", category: "icons", icon: <Terminal className="size-4" />, keywords: ["cli", "shell", "终端"] },
  { id: "layers", label: "Layers", category: "icons", icon: <Layers className="size-4" />, keywords: ["stack", "design", "图层"] },
  { id: "cpu", label: "Compute", category: "icons", icon: <Cpu className="size-4" />, keywords: ["model", "chip", "算力"] },
  { id: "code", label: "Code", category: "icons", icon: <Code2 className="size-4" />, keywords: ["source", "dev", "代码"] },
  { id: "compass", label: "Explore", category: "icons", icon: <Compass className="size-4" />, keywords: ["nav", "discover", "探索"] },
  { id: "sliders", label: "Tune", category: "icons", icon: <SlidersHorizontal className="size-4" />, keywords: ["params", "config", "调参"] },
  { id: "shield", label: "Guard", category: "icons", icon: <Shield className="size-4" />, keywords: ["security", "policy", "安全"] },
  { id: "key", label: "Credential", category: "icons", icon: <KeyRound className="size-4" />, keywords: ["token", "auth", "密钥"] },
  { id: "lock", label: "Private", category: "icons", icon: <Lock className="size-4" />, keywords: ["sealed", "vault", "锁定"] },
  { id: "zap", label: "Trigger", category: "icons", icon: <Zap className="size-4" />, keywords: ["fast", "action", "触发"] },
  { id: "flame", label: "Hot", category: "icons", icon: <Flame className="size-4" />, keywords: ["burn", "active", "热点"] },
  { id: "folder", label: "Collection", category: "icons", icon: <Folder className="size-4" />, keywords: ["dir", "group", "目录"] },
  { id: "file", label: "Document", category: "icons", icon: <FileText className="size-4" />, keywords: ["note", "spec", "文档"] },
  { id: "bookmark", label: "Saved", category: "icons", icon: <Bookmark className="size-4" />, keywords: ["pin", "favorite", "收藏"] },
  { id: "link", label: "Reference", category: "icons", icon: <Link2 className="size-4" />, keywords: ["url", "connect", "链接"] },
  { id: "globe", label: "Public", category: "icons", icon: <Globe className="size-4" />, keywords: ["web", "network", "公开"] },
  { id: "hash", label: "Channel", category: "icons", icon: <Hash className="size-4" />, keywords: ["tag", "index", "标签"] },
  { id: "filter", label: "Filter", category: "icons", icon: <Filter className="size-4" />, keywords: ["query", "refine", "筛选"] },
  { id: "check", label: "Verified", category: "icons", icon: <Check className="size-4" />, keywords: ["done", "ok", "完成"] },
];

const DEFAULT_LABELS: CurvedSymbolPickerLabels = {
  searchPlaceholder: "搜索符号、命令或图标…",
  clearSearch: "清空搜索",
  allCategory: "全部",
  gridLabel: "符号网格选择器",
  emptyTitle: "未找到匹配的符号",
  emptyReset: "重置筛选",
};

const FOLD_ZONE = 56;
const MAX_FOLD_DEG = 46;

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = React.useState(false);
  React.useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return reduced;
}

export function CurvedSymbolPicker({
  items = DEFAULT_CURVED_SYMBOLS,
  value,
  defaultValue,
  onValueChange,
  viewportHeight = 200,
  showCategories = true,
  formatCategory,
  labels,
  className = "",
}: CurvedSymbolPickerProps) {
  const text = { ...DEFAULT_LABELS, ...labels };
  const reduced = usePrefersReducedMotion();

  const [uncontrolledValue, setUncontrolledValue] = React.useState(
    defaultValue ?? items[0]?.id ?? "",
  );
  const isControlled = value !== undefined;
  const currentValue = isControlled ? value : uncontrolledValue;

  const [query, setQuery] = React.useState("");
  const [category, setCategory] = React.useState<string>("all");
  const [columns, setColumns] = React.useState(6);

  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const scrollRef = React.useRef<HTMLDivElement | null>(null);
  const rowRefs = React.useRef<Array<HTMLDivElement | null>>([]);
  const cellRefs = React.useRef(new Map<string, HTMLButtonElement>());
  const rafRef = React.useRef<number | null>(null);

  // Measure container width so narrow 320px viewports stay crisp with 5 columns
  React.useLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const syncCols = () => {
      const w = el.clientWidth;
      setColumns(w < 320 ? 5 : 6);
    };
    syncCols();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(syncCols);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const categories = React.useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    for (const item of items) {
      if (!seen.has(item.category)) {
        seen.add(item.category);
        list.push(item.category);
      }
    }
    return list;
  }, [items]);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (category !== "all" && item.category !== category) return false;
      if (!q) return true;
      if (item.label.toLowerCase().includes(q)) return true;
      if (item.id.toLowerCase().includes(q)) return true;
      if (item.glyph && item.glyph.toLowerCase().includes(q)) return true;
      return Boolean(item.keywords?.some((kw) => kw.toLowerCase().includes(q)));
    });
  }, [category, items, query]);

  const rows = React.useMemo(() => {
    const chunked: CurvedSymbolItem[][] = [];
    for (let i = 0; i < filtered.length; i += columns) {
      chunked.push(filtered.slice(i, i + columns));
    }
    return chunked;
  }, [columns, filtered]);

  // Apply cylindrical 3D fold transforms directly to row DOM nodes (zero React re-renders)
  const applyCylindricalFold = React.useCallback(() => {
    const scroller = scrollRef.current;
    if (!scroller) return;
    const viewTop = scroller.scrollTop;
    const viewHeight = scroller.clientHeight;
    const viewBottom = viewTop + viewHeight;

    for (let i = 0; i < rowRefs.current.length; i++) {
      const row = rowRefs.current[i];
      if (!row) continue;

      if (reduced) {
        row.style.transform = "none";
        row.style.opacity = "1";
        continue;
      }

      const rowTop = row.offsetTop;
      const rowHeight = row.offsetHeight;
      const rowCenter = rowTop + rowHeight / 2;

      const distTop = rowCenter - viewTop;
      const distBottom = viewBottom - rowCenter;

      if (distTop < FOLD_ZONE) {
        const t = clamp(1 - distTop / FOLD_ZONE, 0, 1);
        const eased = t * t * (3 - 2 * t);
        const deg = eased * MAX_FOLD_DEG;
        const scale = 1 - eased * 0.085;
        const shiftY = eased * 7;
        row.style.transformOrigin = "50% 100%";
        row.style.transform = `translate3d(0, ${shiftY.toFixed(2)}px, 0) rotateX(${deg.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
        row.style.opacity = String(clamp(1 - eased * 0.72, 0.16, 1).toFixed(3));
      } else if (distBottom < FOLD_ZONE) {
        const t = clamp(1 - distBottom / FOLD_ZONE, 0, 1);
        const eased = t * t * (3 - 2 * t);
        const deg = -eased * MAX_FOLD_DEG;
        const scale = 1 - eased * 0.085;
        const shiftY = -eased * 7;
        row.style.transformOrigin = "50% 0%";
        row.style.transform = `translate3d(0, ${shiftY.toFixed(2)}px, 0) rotateX(${deg.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
        row.style.opacity = String(clamp(1 - eased * 0.72, 0.16, 1).toFixed(3));
      } else {
        row.style.transformOrigin = "50% 50%";
        row.style.transform = "translate3d(0, 0, 0) rotateX(0deg) scale(1)";
        row.style.opacity = "1";
      }
    }
  }, [reduced]);

  const scheduleFold = React.useCallback(() => {
    if (rafRef.current !== null) return;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      applyCylindricalFold();
    });
  }, [applyCylindricalFold]);

  React.useLayoutEffect(() => {
    rowRefs.current = rowRefs.current.slice(0, rows.length);
    applyCylindricalFold();
  }, [applyCylindricalFold, rows.length, columns, viewportHeight]);

  React.useEffect(() => {
    const scroller = scrollRef.current;
    if (!scroller) return;
    const onScroll = () => scheduleFold();
    scroller.addEventListener("scroll", onScroll, { passive: true });

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(scheduleFold);
      ro.observe(scroller);
    }

    return () => {
      scroller.removeEventListener("scroll", onScroll);
      ro?.disconnect();
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [scheduleFold]);

  const selectItem = (item: CurvedSymbolItem) => {
    if (!isControlled) setUncontrolledValue(item.id);
    onValueChange?.(item.id, item);
  };

  const handleCellKeyDown = (event: React.KeyboardEvent, flatIndex: number) => {
    if (!filtered.length) return;
    let nextIndex: number | null = null;
    if (event.key === "ArrowRight") nextIndex = Math.min(filtered.length - 1, flatIndex + 1);
    else if (event.key === "ArrowLeft") nextIndex = Math.max(0, flatIndex - 1);
    else if (event.key === "ArrowDown") nextIndex = Math.min(filtered.length - 1, flatIndex + columns);
    else if (event.key === "ArrowUp") nextIndex = Math.max(0, flatIndex - columns);
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = filtered.length - 1;

    if (nextIndex === null || nextIndex === flatIndex) return;
    event.preventDefault();
    const target = filtered[nextIndex];
    if (!target) return;
    const btn = cellRefs.current.get(target.id);
    btn?.focus();
    btn?.scrollIntoView({ block: "nearest", behavior: reduced ? "auto" : "smooth" });
  };

  const activeItem = items.find((i) => i.id === currentValue);
  const firstVisibleSelected = filtered.some((i) => i.id === currentValue);

  return (
    <div
      ref={rootRef}
      className={`w-full max-w-full min-w-0 overflow-hidden rounded-2xl border border-border/80 bg-card text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_rgba(0,0,0,0.05)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.4),0_10px_28px_rgba(0,0,0,0.35)] ${className}`}
    >
      {/* Pinned top search + category header */}
      <div className="border-b border-border/70 bg-card px-3 pb-2.5 pt-3">
        <div className="relative flex items-center">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-2.5 size-3.5 text-muted-foreground"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              if (scrollRef.current) scrollRef.current.scrollTop = 0;
            }}
            placeholder={text.searchPlaceholder}
            aria-label={text.searchPlaceholder}
            className="h-9 w-full min-w-0 rounded-xl border border-border/75 bg-muted/45 pl-8 pr-8 text-[13px] text-foreground placeholder:text-muted-foreground focus:border-ring focus:bg-background focus:outline-none focus:ring-2 focus:ring-ring/40"
          />
          {query && (
            <button
              type="button"
              aria-label={text.clearSearch}
              onClick={() => setQuery("")}
              className="absolute right-1 inline-flex size-7 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>

        {showCategories && categories.length > 1 && (
          <div className="mt-2 flex flex-wrap items-center gap-1">
            <button
              type="button"
              onClick={() => {
                setCategory("all");
                if (scrollRef.current) scrollRef.current.scrollTop = 0;
              }}
              className={[
                "inline-flex h-8 shrink-0 cursor-pointer items-center rounded-full px-2.5 text-[12px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96]",
                category === "all"
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              ].join(" ")}
            >
              {text.allCategory}
            </button>
            {categories.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setCategory(cat);
                    if (scrollRef.current) scrollRef.current.scrollTop = 0;
                  }}
                  className={[
                    "inline-flex h-8 shrink-0 cursor-pointer items-center rounded-full px-2.5 text-[12px] font-medium capitalize transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96]",
                    active
                      ? "bg-foreground text-background"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  ].join(" ")}
                >
                  {formatCategory ? formatCategory(cat) : cat}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Cylindrical 3D folded scroll viewport */}
      <div className="relative overflow-hidden">
        {/* Top & bottom cylindrical shadow veil */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-10 h-9 bg-gradient-to-b from-card via-card/65 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-9 bg-gradient-to-t from-card via-card/65 to-transparent"
        />

        <div
          ref={scrollRef}
          role="grid"
          aria-label={text.gridLabel}
          style={{
            height: viewportHeight,
            perspective: reduced ? undefined : "640px",
          }}
          className="overflow-y-auto overscroll-contain px-3 py-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {rows.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-2 text-center">
              <p className="text-[13px] text-muted-foreground">{text.emptyTitle}</p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setCategory("all");
                }}
                className="inline-flex h-8 cursor-pointer items-center rounded-full bg-muted px-3.5 text-[12px] font-medium text-foreground transition-colors hover:bg-muted/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96]"
              >
                {text.emptyReset}
              </button>
            </div>
          ) : (
            <div className="space-y-1.5">
              {rows.map((rowItems, rowIdx) => (
                <div
                  key={rowIdx}
                  role="row"
                  ref={(node) => {
                    rowRefs.current[rowIdx] = node;
                  }}
                  style={{
                    gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
                    willChange: reduced ? undefined : "transform, opacity",
                  }}
                  className="grid gap-1.5"
                >
                  {rowItems.map((item, colIdx) => {
                    const flatIndex = rowIdx * columns + colIdx;
                    const selected = item.id === currentValue;
                    const isTabbable = selected || (!firstVisibleSelected && flatIndex === 0);
                    return (
                      <div key={item.id} role="gridcell" className="flex items-center justify-center">
                        <button
                          ref={(node) => {
                            if (node) cellRefs.current.set(item.id, node);
                            else cellRefs.current.delete(item.id);
                          }}
                          type="button"
                          title={item.label}
                          aria-label={item.label}
                          aria-selected={selected}
                          tabIndex={isTabbable ? 0 : -1}
                          onClick={() => selectItem(item)}
                          onKeyDown={(e) => handleCellKeyDown(e, flatIndex)}
                          className={[
                            "inline-flex h-10 w-full cursor-pointer items-center justify-center rounded-xl text-[16px] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.94]",
                            selected
                              ? "bg-foreground text-background shadow-[0_1px_2px_rgba(0,0,0,0.12)]"
                              : "bg-muted/40 text-foreground hover:bg-muted hover:ring-1 hover:ring-inset hover:ring-border/75",
                          ].join(" ")}
                        >
                          {item.icon ? item.icon : <span className="font-mono leading-none">{item.glyph}</span>}
                        </button>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Subtle footer readout of active symbol */}
      <div className="flex h-9 items-center justify-between border-t border-border/70 bg-muted/25 px-3.5 text-[11px] text-muted-foreground">
        <span className="flex min-w-0 items-center gap-2 truncate">
          {activeItem && (
            <>
              <span className="inline-flex size-5 shrink-0 items-center justify-center rounded-md bg-muted font-mono text-[12px] text-foreground [&>svg]:size-3">
                {activeItem.icon ?? activeItem.glyph}
              </span>
              <span className="truncate font-medium text-foreground">{activeItem.label}</span>
            </>
          )}
        </span>
        <span className="shrink-0 font-mono tabular-nums">{filtered.length}</span>
      </div>
    </div>
  );
}

export default CurvedSymbolPicker;
