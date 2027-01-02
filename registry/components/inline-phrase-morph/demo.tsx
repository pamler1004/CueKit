import * as React from "react";
import {
  BookOpen,
  Code2,
  Compass,
  Feather,
  FileText,
  Layers,
  MessageSquare,
  RotateCcw,
  Shuffle,
  Sparkles,
  Terminal,
  Users,
} from "lucide-react";
import type { CueDemoProps } from "../../schema";
import { InlinePhraseMorph, type InlineMorphSegment } from "./index";

const SEGMENTS_EN: readonly InlineMorphSegment[] = [
  { type: "text", text: "Draft a" },
  {
    type: "token",
    id: "tone",
    ariaLabel: "Tone",
    options: [
      { value: "concise", label: "concise", icon: <Feather className="size-3.5" /> },
      { value: "technical", label: "technical", icon: <Terminal className="size-3.5" /> },
      { value: "editorial", label: "editorial", icon: <BookOpen className="size-3.5" /> },
      { value: "conversational", label: "conversational", icon: <MessageSquare className="size-3.5" /> },
    ],
  },
  {
    type: "token",
    id: "format",
    ariaLabel: "Format",
    options: [
      { value: "brief", label: "brief", icon: <FileText className="size-3.5" /> },
      { value: "report", label: "report", icon: <Layers className="size-3.5" /> },
      { value: "spec", label: "spec", icon: <Code2 className="size-3.5" /> },
      { value: "roadmap", label: "roadmap", icon: <Compass className="size-3.5" /> },
    ],
  },
  { type: "text", text: "for" },
  {
    type: "token",
    id: "audience",
    ariaLabel: "Audience",
    options: [
      { value: "engineers", label: "engineers", icon: <Code2 className="size-3.5" /> },
      { value: "designers", label: "designers", icon: <Sparkles className="size-3.5" /> },
      { value: "researchers", label: "researchers", icon: <BookOpen className="size-3.5" /> },
      { value: "founders", label: "founders", icon: <Users className="size-3.5" /> },
    ],
  },
  { type: "text", text: "." },
];

const SEGMENTS_ZH: readonly InlineMorphSegment[] = [
  { type: "text", text: "以" },
  {
    type: "token",
    id: "tone",
    ariaLabel: "语气风格",
    options: [
      { value: "concise", label: "精炼克制", icon: <Feather className="size-3.5" /> },
      { value: "technical", label: "严谨技术", icon: <Terminal className="size-3.5" /> },
      { value: "editorial", label: "编辑部叙事", icon: <BookOpen className="size-3.5" /> },
      { value: "conversational", label: "自然口语", icon: <MessageSquare className="size-3.5" /> },
    ],
  },
  { type: "text", text: "风格，面向" },
  {
    type: "token",
    id: "audience",
    ariaLabel: "目标读者",
    options: [
      { value: "engineers", label: "工程团队", icon: <Code2 className="size-3.5" /> },
      { value: "designers", label: "设计团队", icon: <Sparkles className="size-3.5" /> },
      { value: "researchers", label: "研究团队", icon: <BookOpen className="size-3.5" /> },
      { value: "founders", label: "产品团队", icon: <Users className="size-3.5" /> },
    ],
  },
  { type: "text", text: "生成" },
  {
    type: "token",
    id: "format",
    ariaLabel: "文档形式",
    options: [
      { value: "brief", label: "评审简报", icon: <FileText className="size-3.5" /> },
      { value: "report", label: "架构报告", icon: <Layers className="size-3.5" /> },
      { value: "spec", label: "接口规格", icon: <Code2 className="size-3.5" /> },
      { value: "roadmap", label: "路线规划", icon: <Compass className="size-3.5" /> },
    ],
  },
  { type: "text", text: "。" },
];

const INITIAL_VALUES: Record<string, string> = {
  tone: "concise",
  format: "brief",
  audience: "engineers",
};

const COPY = {
  zh: {
    ariaLabel: "可切换的提示词句子模板",
    hint: "点击任一词组胶囊或使用方向键切换，相同字符将平滑重排。",
    randomize: "随机组合",
    reset: "恢复默认",
    promptPrefix: "已生成指令",
  },
  en: {
    ariaLabel: "Interactive prompt sentence template",
    hint: "Click any inline pill or use arrow keys; shared characters glide smoothly as width adjusts.",
    randomize: "Shuffle",
    reset: "Reset",
    promptPrefix: "Prompt",
  },
} as const;

export default function InlinePhraseMorphDemo({
  compact = false,
  locale = "zh",
}: CueDemoProps) {
  const t = COPY[locale];
  const segments = locale === "zh" ? SEGMENTS_ZH : SEGMENTS_EN;
  const [values, setValues] = React.useState<Record<string, string>>(INITIAL_VALUES);

  const resolvedSentence = React.useMemo(
    () =>
      segments
        .map((seg) => {
          if (seg.type === "text") return seg.text;
          const opt =
            seg.options.find((item) => item.value === values[seg.id]) ??
            seg.options[0];
          return locale === "en" ? ` ${opt.label} ` : opt.label;
        })
        .join("")
        .replace(/\s+\./g, ".")
        .replace(/\s{2,}/g, " ")
        .trim(),
    [segments, values, locale],
  );

  const handleShuffle = () => {
    const next: Record<string, string> = {};
    for (const seg of segments) {
      if (seg.type !== "token") continue;
      const pool = seg.options.filter((opt) => opt.value !== values[seg.id]);
      const pick = pool[Math.floor(Math.random() * pool.length)] ?? seg.options[0];
      next[seg.id] = pick.value;
    }
    setValues(next);
  };

  if (compact) {
    return (
      <div className="w-full max-w-[360px] min-w-0 rounded-2xl bg-card px-4 py-6 ring-1 ring-inset ring-foreground/[0.07] shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
        <InlinePhraseMorph
          segments={segments}
          values={values}
          onValuesChange={setValues}
          ariaLabel={t.ariaLabel}
          className="text-[16px] sm:text-[17px]"
        />
      </div>
    );
  }

  return (
    <div className="flex w-full max-w-lg min-w-0 flex-col items-center gap-4">
      <div className="w-full rounded-2xl bg-card px-5 py-7 ring-1 ring-inset ring-foreground/[0.07] shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
        <InlinePhraseMorph
          segments={segments}
          values={values}
          onValuesChange={setValues}
          ariaLabel={t.ariaLabel}
        />
      </div>

      <div className="flex w-full min-w-0 items-center gap-2 rounded-xl border border-border/70 bg-muted/45 px-3.5 py-2 text-xs text-muted-foreground">
        <span className="shrink-0 font-mono text-[11px] uppercase tracking-wider opacity-75">
          {t.promptPrefix}
        </span>
        <span className="truncate font-mono text-foreground/90">{resolvedSentence}</span>
      </div>

      <p className="text-center text-[13px] text-muted-foreground motion-reduce:hidden">
        {t.hint}
      </p>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={handleShuffle}
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-foreground bg-foreground px-3.5 text-[13px] font-medium text-background transition-colors focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.96]"
        >
          <Shuffle aria-hidden="true" className="size-3.5" />
          <span>{t.randomize}</span>
        </button>

        <button
          type="button"
          onClick={() => setValues(INITIAL_VALUES)}
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-[13px] text-foreground transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.96]"
        >
          <RotateCcw aria-hidden="true" className="size-3.5" />
          <span>{t.reset}</span>
        </button>
      </div>
    </div>
  );
}
