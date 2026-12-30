import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "annotation-color-picker",
  componentName: "AnnotationColorPicker",
  category: "controls",
  name: { zh: "文字批注调色盘", en: "Annotation Color Picker" },
  description: { zh: "选择语义高亮或清除标注，勾号可脱离颜色识别选中项。", en: "Choose or clear a text highlight with explicit selection marks and labelled swatches." },
  dependencies: ["lucide-react"],
  usage: `import { AnnotationColorPicker } from "@/components/cuekit/annotation-color-picker";

<AnnotationColorPicker value={color} onValueChange={setColor} />`,
  recreationPrompt: "Build an accessible React and Tailwind annotation color picker. Choose or clear a text highlight with explicit selection marks and labelled swatches. Use neutral CueKit surface tokens and token-based focus rings in both themes. The host owns the text range and applies the selected color. The picker does not mutate document content.",
  props: [
    { name: "value / defaultValue", type: "AnnotationColor", description: { zh: "受控颜色或初始颜色，默认 none", en: "Controlled or initial tone, defaults to none" } },
    { name: "onValueChange", type: "(color: AnnotationColor) => void", description: { zh: "高亮颜色回调", en: "Receive the selected semantic tone" } },
    { name: "labels", type: "Partial<AnnotationColorLabels>", description: { zh: "色盘名称和各色名称", en: "Override group and swatch names" } },
  ],
  discovery: {
    category: "controls",
    useCases: ["添加审阅高亮", "Mark review excerpts"],
    searchTerms: ["批注颜色", "文字高亮", "清除标注", "色盘", "annotation palette", "highlight color", "review marker", "text highlights"],
    visualTags: ["neutral", "dark-light", "swatches"],
    interactions: ["select", "clear", "arrow-keys"],
    caveat: "The host owns the text range and applies the selected color. The picker does not mutate document content.",
  },
  stageHeight: 285,
};
