import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "citation-popover",
  componentName: "CitationPopover",
  category: "ai-workflow",
  name: { zh: "行内引用浮层", en: "Inline AI Citation Popover" },
  description: {
    zh: "在 AI 回答里插入编号引用。悬停、聚焦或轻点可查看来源域名、引文、相关度及原文链接。",
    en: "Inline numbered citations with a frost-backed source card, quoted excerpt, relevance score and source link. Pointer and keyboard users can move into the card.",
  },
  dependencies: ["lucide-react"],
  usage: `import { CitationPopover } from "@/components/cuekit/citation-popover";

<CitationPopover parts={[
  "The guide recommends reducing motion",
  { id: "motion-guide", number: 1, title: "Motion guidance",
    url: "https://example.com/motion", quote: "Offer a static alternative.", relevance: 0.96 },
  ".",
]} />`,
  recreationPrompt: "Build inline citation badges in React and Tailwind v4 from an array of strings and citation records. Use a manual native popover so the card escapes overflow clipping, flip it at viewport edges, and reserve a transparent hover bridge plus a leave grace period. Include the source domain, a fallback globe or caller-provided icon, an excerpt, a tabular relevance score, and a safe external link. Open on hover, focus or tap; support keyboard link access and Escape. Expose controlled and local open citation IDs.",
  props: [
    { name: "parts", type: "readonly CitationPart[]", description: { zh: "字符串和引用对象交错排列。引用需提供唯一 id、编号、标题、URL，可选域名、图标、引文及 0–1 相关度。", en: "Interleaved text and citation records. Provide each marker's unique ID, number, title and URL. Domain, icon, quote and normalized relevance are optional." } },
    { name: "value", type: "string | null", description: { zh: "受控的已打开引用 ID，null 表示关闭。", en: "Controlled open citation ID, or null when closed." } },
    { name: "defaultValue", type: "string | null", defaultValue: "null", description: { zh: "初始打开的引用 ID。", en: "Initially open citation ID in uncontrolled mode." } },
    { name: "onValueChange", type: "(citationId: string | null) => void", description: { zh: "请求打开或关闭引用时触发。", en: "Receives open and close requests." } },
    { name: "labels", type: "Partial<CitationPopoverLabels>", description: { zh: "覆盖引用、相关度、打开来源三处文案。", en: "Overrides citation, relevance and open-source copy." } },
  ],
  discovery: {
    category: "workflow",
    useCases: ["在 RAG 回答中展开检索证据", "在研究总结中就地查看原文出处", "Inspect provenance in AI-generated prose", "Preview an excerpt without leaving a chat"],
    searchTerms: ["citation popover", "inline source", "source attribution", "reference preview", "RAG citation", "relevance score", "hover bridge", "行内引用", "引用角标", "来源浮层", "出处预览", "证据卡片", "相关度"],
    visualTags: ["neutral", "frosted", "inline", "dark-light"],
    interactions: ["hover", "focus", "tap", "escape", "external-link", "reduced-motion"],
    caveat: "Pass parsed citation parts and source metadata. Links accept absolute HTTP(S) URLs. Escaping ancestor clipping and using the top layer require native popover support.",
  },
  stageHeight: 340,
};
