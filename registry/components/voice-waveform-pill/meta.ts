import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "voice-waveform-pill",
  componentName: "VoiceWaveformPill",
  category: "ai-composer",
  name: { zh: "语音录制波形胶囊", en: "Live Voice Waveform Pill" },
  description: {
    zh: "在一枚胶囊里切换待录制、录制中、处理中和已发送。可接入实时电平，显示秒表并提供取消与发送操作。",
    en: "A width-morphing voice capsule with recording controls, a steady timer, and a harmonic waveform that can follow external levels.",
  },
  dependencies: ["lucide-react"],
  usage: `import { VoiceWaveformPill } from "@/components/cuekit/voice-waveform-pill";

<VoiceWaveformPill
  onStart={() => console.log("Start recorder")}
  onCancel={() => console.log("Discard recording")}
  onSend={async (durationMs) => { console.log("Submit recording", durationMs); }}
/>`,
  recreationPrompt: "Create a standalone voice input capsule for React and Tailwind v4. Support idle, listening, processing and sent. Observe the inner width and animate the shell's width without scaling text. Render 15 harmonically modulated bars using requestAnimationFrame and transform, or map normalized live amplitude samples to the bars. Use a monotonic clock with tabular figures, cancel/send controls, reduced-motion fallback and visibility-based suspension.",
  props: [
    { name: "value", type: "VoiceWaveformState", description: { zh: "受控阶段，支持 idle、listening、processing、sent。调用方负责提交后的状态。", en: "Controlled idle, listening, processing or sent state. The host owns submission completion." } },
    { name: "defaultValue", type: "VoiceWaveformState", defaultValue: '"idle"', description: { zh: "初始阶段。", en: "Initial uncontrolled state." } },
    { name: "onValueChange", type: "(value: VoiceWaveformState) => void", description: { zh: "开始、取消或提交时的状态请求。非受控发送结算时也会触发。", en: "State requests when starting, canceling or submitting, plus settlement for uncontrolled submissions." } },
    { name: "amplitudes", type: "readonly number[]", description: { zh: "归一化至 0–1 的外部振幅，将插值到十五根柱。空数组使用模拟波形。", en: "Normalized levels sampled across 15 bars. Missing or empty input uses the simulated waveform." } },
    { name: "elapsedMs", type: "number", description: { zh: "外部提供的录制毫秒数。", en: "Recording duration supplied by the host in milliseconds." } },
    { name: "defaultElapsedMs", type: "number", defaultValue: "0", description: { zh: "组件首次挂载即在录制时的初始毫秒数。", en: "Initial elapsed milliseconds when mounted in the listening state." } },
    { name: "onStart", type: "() => void", description: { zh: "开始录制或重新录制。", en: "Start or restart recording." } },
    { name: "onCancel", type: "() => void", description: { zh: "取消当前录制。", en: "Discard the current recording." } },
    { name: "onSend", type: "(durationMs: number) => void | Promise<void>", description: { zh: "提交录制。非受控模式等待返回的 Promise 再更新状态。", en: "Submit the recording. Uncontrolled mode waits for a returned promise before settling." } },
    { name: "onSendError", type: "(error: unknown) => void", description: { zh: "提交失败时回传异常。", en: "Receives a synchronous or asynchronous submission failure." } },
    { name: "labels", type: "Partial<VoiceWaveformLabels>", description: { zh: "覆盖阶段与操作的可见文案及可访问名称。", en: "Overrides visible and accessible labels for states and actions." } },
  ],
  discovery: {
    category: "input",
    useCases: ["对话输入栏录制语音消息", "展示麦克风录制与转写进度", "Voice notes in an AI composer", "Visual microphone feedback for dictation"],
    searchTerms: ["voice waveform pill", "audio waveform", "voice recording", "microphone", "dictation", "audio level meter", "recording timer", "语音输入", "语音波形", "录音胶囊", "麦克风电平", "录音计时", "语音转写"],
    visualTags: ["neutral", "capsule", "monospace", "dark-light"],
    interactions: ["record", "cancel", "send", "keyboard", "reduced-motion"],
    caveat: "The host owns microphone access, recording, uploads and transcription. The default waveform is illustrative.",
  },
  stageHeight: 300,
};
