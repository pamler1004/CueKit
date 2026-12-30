import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "waveform-trimmer",
  componentName: "WaveformTrimmer",
  category: "controls",
  name: { zh: "波形选段器", en: "Waveform Trimmer" },
  description: { zh: "直接拖动波形上的入出点，也可分别用滑块微调边界。", en: "Drag the waveform boundaries directly or adjust each endpoint through a labelled range input." },
  dependencies: ["lucide-react"],
  usage: `import { WaveformTrimmer } from "@/components/cuekit/waveform-trimmer";

<WaveformTrimmer samples={normalizedPeaks} duration={16}
  value={clipRange} onValueChange={setClipRange}
/>`,
  recreationPrompt: "Build an accessible React and Tailwind waveform trimmer. Drag the waveform boundaries directly or adjust each endpoint through a labelled range input. Use neutral CueKit surface tokens and token-based focus rings in both themes. Editing returns timestamps. Playback, sample decoding, and destructive editing stay with the host.",
  props: [
    { name: "samples", type: "readonly number[]", description: { zh: "归一化波形样本，组件按固定柱数汇总峰值", en: "Normalized samples summarized into a fixed number of peak bars" } },
    { name: "duration", type: "number", description: { zh: "总时长，单位秒", en: "Clip duration in seconds" } },
    { name: "value / defaultValue", type: "WaveformRegion", description: { zh: "由起止秒数组成的区间，默认全段", en: "Start and end seconds, defaults to the full interval" } },
    { name: "onValueChange", type: "(value: WaveformRegion) => void", description: { zh: "返回不会交叉的入点和出点", en: "Receive ordered in and out points" } },
    { name: "labels", type: "Partial<WaveformTrimmerLabels>", description: { zh: "标题、入点和出点文案", en: "Override title and endpoint labels" } },
  ],
  discovery: {
    category: "controls",
    useCases: ["截取旁白片段", "Trim voice clips"],
    searchTerms: ["波形剪辑", "选段", "入出点", "语音截取", "waveform trimmer", "in out points", "audio region", "clip selection"],
    visualTags: ["neutral", "dark-light", "waveform"],
    interactions: ["drag", "keyboard", "range"],
    caveat: "Editing returns timestamps. Playback, sample decoding, and destructive editing stay with the host.",
  },
  stageHeight: 300,
};
