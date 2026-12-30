import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "layer-explode-view",
  componentName: "LayerExplodeView",
  category: "creative-motion",
  name: { zh: "分层拆解视图", en: "Layer Explode View" },
  description: { zh: "滑动控制图层间距，同时保留图层顺序和文字索引。", en: "Spread composited layers apart on a directly tracked slider while keeping their order legible." },
  dependencies: [],
  usage: `import { LayerExplodeView } from "@/components/cuekit/layer-explode-view";

<LayerExplodeView layers={[
  { id: "base", label: "Base", preview: <BaseThumbnail /> },
  { id: "mask", label: "Mask", preview: <MaskThumbnail /> },
]} />`,
  recreationPrompt: "Build an accessible React and Tailwind layer explode view. Spread composited layers apart on a directly tracked slider while keeping their order legible. Use neutral CueKit surface tokens and token-based focus rings in both themes. Use lightweight decorative thumbnails. The illustrations are inert and the layer names are available separately.",
  props: [
    { name: "layers", type: "readonly ExplodedLayer[]", description: { zh: "唯一 ID、标签和不可交互的视觉预览，由底到顶", en: "Unique ID, label, and decorative preview, back to front" } },
    { name: "value / defaultValue", type: "number", description: { zh: "0 至 100 的间距，默认 38", en: "Separation from 0 to 100, defaults to 38" } },
    { name: "onValueChange", type: "(value: number) => void", description: { zh: "间距变更回调", en: "Receive separation changes" } },
    { name: "label", type: "string", description: { zh: "滑块名", en: "Slider label" } },
  ],
  discovery: {
    category: "motion",
    useCases: ["检查图形叠层", "Inspect compositing layers"],
    searchTerms: ["图层拆解", "爆炸视图", "光学分层", "图层间距", "layer explode", "layer inspection", "exploded view", "stack separation"],
    visualTags: ["neutral", "dark-light", "depth-stack"],
    interactions: ["drag", "keyboard", "inspect"],
    caveat: "Use lightweight decorative thumbnails. The illustrations are inert and the layer names are available separately.",
  },
  stageHeight: 335,
};
