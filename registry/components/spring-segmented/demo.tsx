import * as React from "react";
import { Brain, Sparkles, Zap } from "lucide-react";
import { SpringSegmented, type SegmentedOption } from "./index";

const COPY = {
  zh: {
    effortLabel: "推理强度",
    viewLabel: "结果视图",
    effort: { fast: "极速", reason: "深度推理", max: "专家模式" },
    view: { preview: "预览", code: "源码", diff: "变更" },
    current: "当前档位：",
    viewing: "视图：",
    hint: "支持方向键、Home / End 键切换",
  },
  en: {
    effortLabel: "Reasoning effort",
    viewLabel: "Result view",
    effort: { fast: "Fast", reason: "Reasoning", max: "Expert" },
    view: { preview: "Preview", code: "Code", diff: "Changes" },
    current: "Effort: ",
    viewing: "View: ",
    hint: "Use arrow keys, Home, or End to switch",
  },
} as const;

type Locale = keyof typeof COPY;

function effortOptions(locale: Locale): SegmentedOption[] {
  const l = COPY[locale].effort;
  return [
    { value: "fast", label: l.fast, icon: <Zap className="size-3.5" /> },
    { value: "reason", label: l.reason, icon: <Brain className="size-3.5" />, badge: "3.2s" },
    { value: "max", label: l.max, icon: <Sparkles className="size-3.5" /> },
  ];
}

function viewOptions(locale: Locale): SegmentedOption[] {
  const l = COPY[locale].view;
  return [
    { value: "preview", label: l.preview, badge: 10 },
    { value: "code", label: l.code },
    { value: "diff", label: l.diff, badge: "+42" },
  ];
}

export default function SpringSegmentedDemo({
  compact = false,
  locale = "zh",
}: {
  compact?: boolean;
  locale?: "zh" | "en";
}) {
  const t = COPY[locale];
  const [effort, setEffort] = React.useState("reason");
  const [view, setView] = React.useState("preview");
  const efforts = React.useMemo(() => effortOptions(locale), [locale]);
  const views = React.useMemo(() => viewOptions(locale), [locale]);

  if (compact) {
    return (
      <div className="@container flex w-full min-w-0 flex-col items-center gap-3.5">
        <SpringSegmented options={efforts} value={effort} onValueChange={setEffort} ariaLabel={t.effortLabel} className="@max-[300px]:w-full" />
        <SpringSegmented options={views} value={view} onValueChange={setView} size="sm" ariaLabel={t.viewLabel} />
      </div>
    );
  }

  const effortName = efforts.find((o) => o.value === effort)?.label;
  const viewName = views.find((o) => o.value === view)?.label;

  return (
    <div className="@container flex w-full max-w-md flex-col items-center gap-5">
      <SpringSegmented options={efforts} value={effort} onValueChange={setEffort} ariaLabel={t.effortLabel} className="@max-[300px]:w-full" />
      <SpringSegmented
        options={views}
        value={view}
        onValueChange={setView}
        size="sm"
        fullWidth
        ariaLabel={t.viewLabel}
      />
      <div className="flex flex-col items-center gap-1 text-center text-[13px] text-muted-foreground">
        <p aria-live="polite">
          {t.current}<span className="font-medium text-foreground">{effortName}</span>
          <span className="mx-1.5 text-muted-foreground/60">·</span>
          {t.viewing}<span className="font-medium text-foreground">{viewName}</span>
        </p>
        <p className="text-xs text-muted-foreground/80">{t.hint}</p>
      </div>
    </div>
  );
}
