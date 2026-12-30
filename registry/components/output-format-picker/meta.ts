import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "output-format-picker",
  componentName: "OutputFormatPicker",
  category: "ai-composer",
  name: { zh: "输出格式预览器", en: "Output Format Picker" },
  description: { zh: "在格式选择旁实时展示对应的纯文本样例。", en: "Preview the exact sample text for the chosen export format." },
  dependencies: ["lucide-react"],
  usage: `import { OutputFormatPicker } from "@/components/cuekit/output-format-picker";

<OutputFormatPicker formats={[
  { id: "json", label: "JSON", extension: ".json", sample: '{"ready": true}' },
  { id: "text", label: "Text", extension: ".txt", sample: "Ready" },
]} onValueChange={setFormat} />`,
  recreationPrompt: "Build an accessible React and Tailwind output format picker. Preview the exact sample text for the chosen export format. Use neutral CueKit surface tokens and token-based focus rings in both themes. Pass preformatted plain-text samples. Actual data serialization and downloading are host responsibilities.",
  props: [
    { name: "formats", type: "readonly OutputFormat[]", description: { zh: "唯一 ID、显示名、扩展名、样例和禁用状态", en: "Unique ID, name, extension, sample text, and optional disabled state" } },
    { name: "value / defaultValue", type: "string", description: { zh: "受控或初始格式 ID", en: "Controlled or initial format ID" } },
    { name: "onValueChange", type: "(id: string) => void", description: { zh: "返回格式 ID", en: "Receive the selected format ID" } },
    { name: "label / previewLabel", type: "string", description: { zh: "控件组名和样例辅助标签", en: "Labels for the control group and preview" } },
  ],
  discovery: {
    category: "input",
    useCases: ["预览文件导出", "Preview exports"],
    searchTerms: ["输出格式", "导出预览", "文本序列化", "格式选择", "export format", "preview output format", "structured output", "JSON markdown picker"],
    visualTags: ["neutral", "dark-light", "monospace"],
    interactions: ["select", "preview", "arrow-keys"],
    caveat: "Pass preformatted plain-text samples. Actual data serialization and downloading are host responsibilities.",
  },
  stageHeight: 295,
};
