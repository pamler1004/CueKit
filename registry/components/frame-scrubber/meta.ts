import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "frame-scrubber",
  componentName: "FrameScrubber",
  category: "controls",
  name: { zh: "关键帧定位滑轨", en: "Frame Scrubber" },
  description: { zh: "拖动、方向键或逐帧按钮定位，并在同一轨道标出关键帧。", en: "Scrub through discrete frames using a marked range or previous and next controls." },
  dependencies: ["lucide-react"],
  usage: `import { FrameScrubber } from "@/components/cuekit/frame-scrubber";

<FrameScrubber count={60} value={frame} markers={[12, 24, 48]} onValueChange={setFrame} />`,
  recreationPrompt: "Build an accessible React and Tailwind frame scrubber. Scrub through discrete frames using a marked range or previous and next controls. Use neutral CueKit surface tokens and token-based focus rings in both themes. Frame indices are one-based. The host seeks or renders the corresponding media frame.",
  props: [
    { name: "count", type: "number", description: { zh: "帧数，最少 1", en: "Frame count, with a minimum of one" } },
    { name: "value / defaultValue", type: "number", description: { zh: "受控或初始帧号，从 1 开始", en: "Controlled or initial one-based frame" } },
    { name: "markers", type: "readonly number[]", description: { zh: "仅作为轨道刻线的帧号", en: "Frame indices shown as visual ticks" } },
    { name: "onValueChange", type: "(frame: number) => void", description: { zh: "返回当前选定帧", en: "Receive the chosen frame" } },
    { name: "labels", type: "Partial<FrameScrubberLabels>", description: { zh: "滑轨与前后按钮文案", en: "Override track and step labels" } },
  ],
  discovery: {
    category: "controls",
    useCases: ["定位视频关键帧", "Seek video keyframes"],
    searchTerms: ["关键帧浏览", "逐帧前进", "时间线滑轨", "帧号", "frame scrubber", "keyframe navigation", "seek frame", "frame stepping"],
    visualTags: ["neutral", "dark-light", "ticks"],
    interactions: ["drag", "step", "keyboard"],
    caveat: "Frame indices are one-based. The host seeks or renders the corresponding media frame.",
  },
  stageHeight: 280,
};
