import * as React from "react";
import type { CueDemoProps } from "../../schema";
import { MorphingSearchInput } from "./index";

interface CatalogEntry {
  id: string;
  zh: string;
  en: string;
  tagZh: string;
  tagEn: string;
  latency: string;
}

const ENTRIES: readonly CatalogEntry[] = [
  { id: "thinking", zh: "推理思考胶囊", en: "Thinking Pill", tagZh: "反馈", tagEn: "Feedback", latency: "12ms" },
  { id: "stepper", zh: "磁阻微调步进器", en: "Magnetic Stepper", tagZh: "控件", tagEn: "Controls", latency: "16ms" },
  { id: "reel", zh: "惯性滚轮日期", en: "Inertial Date Reel", tagZh: "控件", tagEn: "Controls", latency: "8ms" },
  { id: "diff", zh: "变更对比审阅器", en: "Diff Review", tagZh: "工作流", tagEn: "Workflow", latency: "24ms" },
  { id: "search", zh: "呼吸形变搜索框", en: "Morphing Search", tagZh: "输入", tagEn: "Input", latency: "6ms" },
];

const COPY = {
  zh: {
    placeholder: "搜索组件或指令...",
    ariaLabel: "搜索组件目录",
    clearLabel: "清空搜索词",
    empty: "没有匹配项，按 Esc 清空继续检索",
    hint: "聚焦或键入时平滑呼吸展宽，输入内容后清除按钮弹簧浮现且清空后保持焦点",
    quickLabel: "快捷试搜",
    samples: ["步进", "控件", "搜索", "不存在"],
    shortcutToggle: "快捷键提示",
  },
  en: {
    placeholder: "Search components...",
    ariaLabel: "Filter component catalog",
    clearLabel: "Clear query",
    empty: "No matches found — press Esc to clear and keep typing",
    hint: "Rests compactly, expands smoothly on focus, springs in a focus-preserving clear button, and displays a tabular match pill",
    quickLabel: "Try query",
    samples: ["Stepper", "Controls", "Search", "None"],
    shortcutToggle: "Shortcut hint",
  },
} as const;

export default function MorphingSearchInputDemo({
  compact = false,
  locale = "zh",
}: CueDemoProps) {
  const t = COPY[locale];
  const [query, setQuery] = React.useState("");
  const [shortcut, setShortcut] = React.useState<"/" | "⌘K">("/");

  const matches = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ENTRIES;
    return ENTRIES.filter((entry) => {
      const text =
        locale === "zh"
          ? `${entry.zh} ${entry.tagZh} ${entry.en}`.toLowerCase()
          : `${entry.en} ${entry.tagEn}`.toLowerCase();
      return text.includes(q);
    });
  }, [locale, query]);

  if (compact) {
    return (
      <div className="flex w-full max-w-full min-w-0 items-center justify-center px-4">
        <MorphingSearchInput
          value={query}
          onValueChange={setQuery}
          placeholder={t.placeholder}
          ariaLabel={t.ariaLabel}
          clearLabel={t.clearLabel}
          shortcutHint="/"
          matchCount={query.trim() ? matches.length : undefined}
          totalCount={ENTRIES.length}
          collapsedWidth={224}
          expandedWidth={304}
        />
      </div>
    );
  }

  return (
    <div className="flex w-full max-w-md min-w-0 flex-col items-center gap-4 px-4">
      <MorphingSearchInput
        value={query}
        onValueChange={setQuery}
        placeholder={t.placeholder}
        ariaLabel={t.ariaLabel}
        clearLabel={t.clearLabel}
        shortcutHint={shortcut}
        enableGlobalShortcut
        matchCount={matches.length}
        totalCount={ENTRIES.length}
        collapsedWidth={236}
        expandedWidth={360}
      />

      {/* Live filtered preview list */}
      <div className="w-full min-w-0 overflow-hidden rounded-2xl bg-card p-1.5 ring-1 ring-inset ring-border/80">
        {matches.length === 0 ? (
          <div className="px-3 py-5 text-center text-[12.5px] text-muted-foreground">
            {t.empty}
          </div>
        ) : (
          <ul className="flex flex-col gap-0.5">
            {matches.map((item) => (
              <li
                key={item.id}
                className="flex min-w-0 items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-[13px] transition-colors hover:bg-muted/70"
              >
                <span className="truncate font-medium text-foreground">
                  {locale === "zh" ? item.zh : item.en}
                </span>
                <span className="flex shrink-0 items-center gap-2 font-mono text-[11px] tabular-nums text-muted-foreground">
                  <span>{locale === "zh" ? item.tagZh : item.tagEn}</span>
                  <span>{item.latency}</span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <p className="text-center text-[12.5px] leading-relaxed text-muted-foreground">
        {t.hint}
      </p>

      <div className="flex flex-wrap items-center justify-center gap-2">
        {t.samples.map((sample) => (
          <button
            key={sample}
            type="button"
            onClick={() => setQuery(sample)}
            className="h-8 cursor-pointer rounded-full bg-card px-3.5 text-[13px] text-foreground ring-1 ring-inset ring-border transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96]"
          >
            {sample}
          </button>
        ))}

        <button
          type="button"
          onClick={() => setShortcut((s) => (s === "/" ? "⌘K" : "/"))}
          className="h-8 cursor-pointer rounded-full bg-muted px-3.5 font-mono text-[12px] text-foreground ring-1 ring-inset ring-border/80 transition-colors hover:bg-muted/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96]"
        >
          {t.shortcutToggle}: {shortcut}
        </button>
      </div>
    </div>
  );
}
