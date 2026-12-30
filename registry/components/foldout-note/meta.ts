import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "foldout-note",
  componentName: "FoldoutNote",
  category: "surfaces",
  name: { zh: "折页便笺", en: "Foldout Note" },
  description: { zh: "将长备注折叠在一句摘要下，打开时纸面逐步展开。", en: "Reveal supporting note content under a short summary in a paper-like foldout." },
  dependencies: ["lucide-react"],
  usage: `import { FoldoutNote } from "@/components/cuekit/foldout-note";

<FoldoutNote title="Installation note" excerpt="North gallery">
  Check the beam angles after the proof is approved.
</FoldoutNote>`,
  recreationPrompt: "Build an accessible React and Tailwind foldout note. Reveal supporting note content under a short summary in a paper-like foldout. Use neutral CueKit surface tokens and token-based focus rings in both themes. Use a short excerpt for the collapsed note. Expanded content remains in DOM but is inert when closed.",
  props: [
    { name: "title / excerpt", type: "string", description: { zh: "折叠时可读的标题与摘要", en: "Heading and excerpt visible when closed" } },
    { name: "children", type: "React.ReactNode", description: { zh: "展开后的备注内容", en: "Content of the expanded note" } },
    { name: "open / defaultOpen", type: "boolean", description: { zh: "受控或初始状态，默认收起", en: "Controlled or initial expansion, closed by default" } },
    { name: "onOpenChange", type: "(open: boolean) => void", description: { zh: "展开或收起回调", en: "Receive requested expansion changes" } },
  ],
  discovery: {
    category: "cards",
    useCases: ["打开交接备注", "Expand handoff notes"],
    searchTerms: ["折页", "交接便笺", "短文展开", "披露卡片", "folded note", "collapsible note", "paper disclosure", "editorial note"],
    visualTags: ["neutral", "dark-light", "foldout"],
    interactions: ["disclose", "collapse", "keyboard"],
    caveat: "Use a short excerpt for the collapsed note. Expanded content remains in DOM but is inert when closed.",
  },
  stageHeight: 300,
};
