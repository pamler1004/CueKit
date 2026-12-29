import { Braces, Cpu, FileText, Search, PanelTop, Archive } from "lucide-react";
import { useState } from "react";
import { AnimatedBeamFlow } from "./index";

const examples = {
  zh: {
    label: "资料汇聚流程",
    title: "资料汇聚",
    caption: "输入 → 推理 → 输出",
    single: "单向",
    both: "双向",
    speed: "流速",
    sources: [
      { id: "docs", label: "文档", icon: <FileText /> },
      { id: "code", label: "代码", icon: <Braces /> },
      { id: "search", label: "检索", icon: <Search /> },
    ],
    hub: { id: "core", label: "AI 核心", icon: <Cpu /> },
    destinations: [
      { id: "preview", label: "预览", icon: <PanelTop /> },
      { id: "archive", label: "归档", icon: <Archive /> },
    ],
  },
  en: {
    label: "Research pipeline",
    title: "Research pipeline",
    caption: "Input → Reasoning → Output",
    single: "One way",
    both: "Two way",
    speed: "Speed",
    sources: [
      { id: "docs", label: "Docs", icon: <FileText /> },
      { id: "code", label: "Code", icon: <Braces /> },
      { id: "search", label: "Search", icon: <Search /> },
    ],
    hub: { id: "core", label: "AI Core", icon: <Cpu /> },
    destinations: [
      { id: "preview", label: "Preview", icon: <PanelTop /> },
      { id: "archive", label: "Archive", icon: <Archive /> },
    ],
  },
};

const control = "h-8 cursor-pointer rounded-full border border-border bg-card px-3.5 text-[13px] font-medium text-foreground hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background motion-safe:transition-transform motion-safe:duration-150 motion-safe:active:scale-[0.96]";

export default function Demo({ compact = false, locale = "zh" }: { compact?: boolean; locale?: "zh" | "en" }) {
  const copy = examples[locale];
  const [bidirectional, setBidirectional] = useState(false);
  const [speed, setSpeed] = useState(1);
  return (
    <div className="flex w-full max-w-[540px] flex-col items-center gap-4">
      <div className="w-full rounded-2xl border border-border bg-card p-4 text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)] sm:px-6 sm:py-5">
        <div className="mb-6">
          <p className="text-sm font-semibold">{copy.title}</p>
          <p className="mt-1 text-xs text-muted-foreground">{copy.caption}</p>
        </div>
        <AnimatedBeamFlow
          label={copy.label}
          sources={copy.sources}
          hub={copy.hub}
          destinations={copy.destinations}
          bidirectional={bidirectional}
          speed={speed}
        />
      </div>
      {!compact && (
        <div className="flex flex-wrap justify-center gap-2">
          <button type="button" className={control} aria-pressed={!bidirectional} onClick={() => setBidirectional(false)}>{copy.single}</button>
          <button type="button" className={control} aria-pressed={bidirectional} onClick={() => setBidirectional(true)}>{copy.both}</button>
          <div role="group" aria-label={copy.speed} className="flex flex-wrap justify-center gap-2">
            {[0.6, 1, 1.6].map((option) => (
              <button type="button" key={option} className={`${control} font-mono tabular-nums`} aria-pressed={speed === option} onClick={() => setSpeed(option)}>{option}×</button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
