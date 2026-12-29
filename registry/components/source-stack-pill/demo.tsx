import * as React from "react";
import { SourceStackPill, type SourceItem, type SourceStackPillLabels } from "./index";

interface DemoCopy {
  labels: SourceStackPillLabels;
  /** Longer plan: three monograms plus a "+2" overflow badge. */
  sources: SourceItem[];
  open: string;
  close: string;
}

// Sample data only: titles and excerpts are placeholders, not quotations from the real pages.
const SOURCES: SourceItem[] = [
  {
    id: "react",
    domain: "react.dev",
    title: "React reference",
    url: "https://react.dev/",
    excerpt: "Hooks, components and APIs grouped by task.",
    relevance: 0.98,
    verified: true,
  },
  {
    id: "tailwind",
    domain: "tailwindcss.com",
    title: "Styling with utility classes",
    url: "https://tailwindcss.com/",
    excerpt: "Utility classes map single-property CSS declarations.",
    relevance: 0.96,
    verified: true,
  },
  {
    id: "motion",
    domain: "motion.dev",
    title: "Spring animations",
    url: "https://motion.dev/",
    excerpt: "Stiffness and damping shape how quickly a spring settles.",
    relevance: 0.94,
    verified: true,
  },
  {
    id: "mdn",
    domain: "developer.mozilla.org",
    title: "CSS transition-behavior",
    url: "https://developer.mozilla.org/",
    excerpt: "allow-discrete lets display participate in transitions.",
    relevance: 0.91,
  },
  {
    id: "w3c",
    domain: "w3.org",
    title: "The popover attribute",
    url: "https://www.w3.org/",
    excerpt: "A showing popover is placed in the top layer.",
    relevance: 0.87,
    verified: true,
  },
];

const COPY: Record<"zh" | "en", DemoCopy> = {
  zh: {
    labels: {
      sourceUnit: "处来源",
      sources: (count) => `查看 ${count} 处来源`,
      sourcesTitle: "来源",
      match: "匹配",
      verified: "已核实",
      openSource: "打开来源",
    },
    sources: SOURCES,
    open: "打开来源面板",
    close: "关闭来源面板",
  },
  en: {
    labels: {
      sourceUnit: "sources",
      sources: (count) => `View ${count} sources`,
      sourcesTitle: "Sources",
      match: "Match",
      verified: "Verified",
      openSource: "Open source",
    },
    sources: SOURCES,
    open: "Open source panel",
    close: "Close source panel",
  },
};

export default function SourceStackPillDemo({
  compact = false,
  locale = "zh",
}: {
  compact?: boolean;
  locale?: "zh" | "en";
}) {
  const copy = COPY[locale];
  const [open, setOpen] = React.useState(false);
  const [count, setCount] = React.useState<3 | 5>(5);

  if (compact) {
    return (
      <div className="flex w-full max-w-[400px] items-center justify-center">
        <SourceStackPill sources={copy.sources} labels={copy.labels} />
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col items-center gap-5 px-4">
      <SourceStackPill sources={copy.sources.slice(0, count)} open={open} onOpenChange={setOpen} labels={copy.labels} />

      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          aria-pressed={open}
          onClick={() => setOpen((value) => !value)}
          className={[
            "inline-flex h-8 cursor-pointer items-center rounded-full border px-3.5 text-[13px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96]",
            open
              ? "border-foreground bg-foreground font-medium text-background"
              : "border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground",
          ].join(" ")}
        >
          {open ? copy.close : copy.open}
        </button>

        <div className="flex items-center rounded-full bg-muted/60 p-0.5" role="group" aria-label={locale === "zh" ? "来源数量" : "Source count"}>
          {([5, 3] as const).map((value) => {
            const active = count === value;
            return (
              <button
                key={value}
                type="button"
                aria-pressed={active}
                onClick={() => setCount(value)}
                className={[
                  "inline-flex h-8 cursor-pointer items-center rounded-full px-3.5 text-[13px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96]",
                  active ? "bg-foreground font-medium text-background" : "text-muted-foreground hover:text-foreground",
                ].join(" ")}
              >
                <span className="font-mono tabular-nums">{value}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
