import { useState } from "react";
import { CitationPopover, type CitationPart } from "./index";

const COPY = {
  zh: {
    first: "浏览器可以申请麦克风权限并返回音频流",
    second: "。MediaRecorder 负责录制音频",
    third: "。分析节点读取时域采样，用于绘制实时波形",
    sources: [
      { title: "请求麦克风权限", quote: "提示用户授权使用媒体输入设备，并生成带有所请求媒体轨道的媒体流。" },
      { title: "MediaRecorder 录制接口", quote: "创建新的 MediaRecorder 对象，并传入需要录制的媒体流。" },
      { title: "分析节点的时域采样", quote: "将当前波形的时域数据复制到传入的 Float32Array 数组中。" },
    ],
    punctuation: "。",
    labels: { citation: "引用", relevance: "相关度", openSource: "打开来源" },
    clear: "收起引用",
  },
  en: {
    first: "The browser requests microphone access and returns a stream",
    second: ". MediaRecorder captures that stream",
    third: ". An analyser reads samples to draw the waveform",
    sources: [
      { title: "Requesting microphone access", quote: "prompts the user for permission to use a media input which produces a MediaStream" },
      { title: "The MediaRecorder interface", quote: "Creates a new MediaRecorder object, given a MediaStream to record." },
      { title: "Read time-domain samples", quote: "copies the current waveform, or time-domain, data into a Float32Array array passed into it." },
    ],
    punctuation: ".",
    labels: { citation: "Citation", relevance: "Relevance", openSource: "Open source" },
    clear: "Dismiss citation",
  },
};

const SOURCES = [
  { id: "media", number: 1, url: "https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia", relevance: 0.98 },
  { id: "record", number: 2, url: "https://developer.mozilla.org/en-US/docs/Web/API/MediaRecorder", relevance: 0.94 },
  { id: "analyse", number: 3, url: "https://developer.mozilla.org/en-US/docs/Web/API/AnalyserNode/getFloatTimeDomainData", relevance: 0.91 },
];

export default function CitationPopoverDemo({
  compact = false,
  locale = "zh",
}: { compact?: boolean; locale?: "zh" | "en" }) {
  const [active, setActive] = useState<string | null>(null);
  const copy = COPY[locale];
  const references = SOURCES.map((source, index) => ({ ...source, ...copy.sources[index] }));
  const parts: CitationPart[] = [copy.first, references[0], copy.second, references[1], copy.third, references[2], copy.punctuation];

  return (
    <div className="flex w-full max-w-[420px] flex-col gap-3 px-3">
      <div inert={compact} className="rounded-2xl border border-border bg-card px-4 py-3 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
        {compact
          ? <CitationPopover key="compact" parts={parts} labels={copy.labels} />
          : <CitationPopover parts={parts} value={active} onValueChange={setActive} labels={copy.labels} />}
      </div>
      {!compact && (
        <div className="flex flex-wrap gap-2">
          {references.map(({ id, number }) => (
            <button type="button" key={id} onClick={() => setActive(id)} aria-pressed={active === id} className={`h-8 rounded-lg border border-border px-3.5 text-[13px] outline-none focus-visible:ring-2 focus-visible:ring-ring ${active === id ? "bg-foreground text-background" : "bg-card text-foreground hover:bg-muted"}`}>
              {copy.labels.citation} <span className="font-mono tabular-nums">{number}</span>
            </button>
          ))}
          <button type="button" onClick={() => setActive(null)} className="h-8 rounded-lg border border-border bg-card px-3.5 text-[13px] text-foreground outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring">
            {copy.clear}
          </button>
        </div>
      )}
    </div>
  );
}
