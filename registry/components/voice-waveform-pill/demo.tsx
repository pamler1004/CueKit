import { useEffect, useState } from "react";
import { VoiceWaveformPill, type VoiceWaveformState } from "./index";

const COPY = {
  zh: {
    start: "录制语音", listening: "正在录音", processing: "正在处理语音", sent: "语音已发送",
    recordAgain: "重新录制", elapsed: "录音时长", cancel: "取消录音", send: "发送录音",
    idle: "待录制", hint: "波形为模拟信号。点击发送可试玩处理和送达状态。",
  },
  en: {
    start: "Record voice", listening: "Recording", processing: "Processing voice", sent: "Voice sent",
    recordAgain: "Record again", elapsed: "Recording time", cancel: "Cancel recording", send: "Send recording",
    idle: "Idle", hint: "The waveform is simulated. Send a recording to try the processing and sent states.",
  },
};
const STATES = ["idle", "listening", "processing", "sent"] as const;

export default function VoiceWaveformPillDemo({
  compact = false,
  locale = "zh",
}: { compact?: boolean; locale?: "zh" | "en" }) {
  const [state, setState] = useState<VoiceWaveformState>("listening");
  const copy = COPY[locale];

  useEffect(() => {
    if (compact || state !== "processing") return;
    const timeout = window.setTimeout(() => setState("sent"), 900);
    return () => window.clearTimeout(timeout);
  }, [compact, state]);

  if (compact) return <div key="compact" inert><VoiceWaveformPill defaultValue="listening" defaultElapsedMs={8000} labels={copy} /></div>;

  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-5 px-3">
      <VoiceWaveformPill value={state} defaultElapsedMs={8000} onValueChange={setState} labels={copy} />
      <div className="flex flex-wrap justify-center gap-2">
        {STATES.map((status) => (
          <button type="button" key={status} aria-pressed={state === status} onClick={() => setState(status)} className={`h-8 rounded-lg border border-border px-3.5 text-[13px] outline-none focus-visible:ring-2 focus-visible:ring-ring ${state === status ? "bg-foreground text-background" : "bg-card text-foreground hover:bg-muted"}`}>
            {copy[status]}
          </button>
        ))}
      </div>
      <p className="text-center text-[13px] text-muted-foreground">{copy.hint}</p>
    </div>
  );
}
