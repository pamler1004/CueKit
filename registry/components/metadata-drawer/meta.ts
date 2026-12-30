import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "metadata-drawer",
  componentName: "MetadataDrawer",
  category: "surfaces",
  name: { zh: "参数抽屉", en: "Metadata Drawer" },
  description: { zh: "收拢技术参数，展开后对齐显示字段和值。", en: "Reveal a compact register of technical facts in a reversible disclosure." },
  dependencies: ["lucide-react"],
  usage: `import { MetadataDrawer } from "@/components/cuekit/metadata-drawer";

<MetadataDrawer title="Frame metadata" summary="image.webp"
  facts={[{ id: "size", label: "Dimensions", value: "1920 × 1280" }]}
/>`,
  recreationPrompt: "Build an accessible React and Tailwind metadata drawer. Reveal a compact register of technical facts in a reversible disclosure. Use neutral CueKit surface tokens and token-based focus rings in both themes. Supply the facts to display. The drawer does not extract metadata from a file.",
  props: [
    { name: "title / summary", type: "string", description: { zh: "抽屉标题和可选摘要", en: "Disclosure heading and optional summary" } },
    { name: "facts", type: "readonly { id: string; label: string; value: string }[]", description: { zh: "字段及其实际值", en: "Stable field IDs, names, and values" } },
    { name: "open / defaultOpen", type: "boolean", description: { zh: "受控展开值或初始状态，默认收起", en: "Controlled or initial expansion. Closed by default" } },
    { name: "onOpenChange", type: "(open: boolean) => void", description: { zh: "展开或收起回调", en: "Receive change requests" } },
  ],
  discovery: {
    category: "cards",
    useCases: ["查看摄影参数", "Image inspection"],
    searchTerms: ["元数据", "属性面板", "图片参数", "字段折叠", "metadata disclosure", "asset properties", "technical details", "camera metadata"],
    visualTags: ["neutral", "dark-light", "collapsible"],
    interactions: ["disclose", "collapse", "keyboard"],
    caveat: "Supply the facts to display. The drawer does not extract metadata from a file.",
  },
  stageHeight: 265,
};
