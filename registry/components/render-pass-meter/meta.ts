import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "render-pass-meter",
  componentName: "RenderPassMeter",
  category: "ai-feedback",
  name: { zh: "渲染分道进度尺", en: "Render Pass Meter" },
  description: { zh: "独立展示各渲染阶段的实际进度与失败状态。", en: "Display independent progress and explicit outcomes for parallel or sequential render passes." },
  dependencies: ["lucide-react"],
  usage: `import { RenderPassMeter } from "@/components/cuekit/render-pass-meter";

<RenderPassMeter passes={[
  { id: "decode", label: "Decode", state: "complete" },
  { id: "tone", label: "Tone map", state: "running", progress: 64 },
]} />`,
  recreationPrompt: "Build an accessible React and Tailwind render pass meter. Display independent progress and explicit outcomes for parallel or sequential render passes. Use neutral CueKit surface tokens and token-based focus rings in both themes. The host schedules render jobs and reports actual progress. No background work runs inside the meter.",
  props: [
    { name: "passes", type: "readonly RenderPass[]", description: { zh: "各阶段唯一 ID、名称、状态及实际进度", en: "Unique pass ID, label, state, and measured progress" } },
    { name: "labels", type: "Partial<RenderPassLabels>", description: { zh: "标题及各阶段状态文案", en: "Override the title and pass status labels" } },
  ],
  discovery: {
    category: "feedback",
    useCases: ["监视图像处理进度", "Track image processing"],
    searchTerms: ["渲染阶段", "分道进度", "照片处理", "并行渲染", "render passes", "parallel rendering", "multi-track progress", "rendering status"],
    visualTags: ["neutral", "dark-light", "meter"],
    interactions: ["progress", "status"],
    caveat: "The host schedules render jobs and reports actual progress. No background work runs inside the meter.",
  },
  stageHeight: 345,
};
