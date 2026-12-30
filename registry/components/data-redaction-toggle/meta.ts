import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "data-redaction-toggle",
  componentName: "DataRedactionToggle",
  category: "controls",
  name: { zh: "字段遮罩开关", en: "Data Redaction Toggle" },
  description: { zh: "用固定遮罩收起字段，主动显示后可按 Esc 再隐藏。", en: "Hide a rendered field value and reveal it explicitly, with a keyboard way back." },
  dependencies: ["lucide-react"],
  usage: `import { DataRedactionToggle } from "@/components/cuekit/data-redaction-toggle";

<DataRedactionToggle label="Review contact" value={contactEmail} />`,
  recreationPrompt: "Build an accessible React and Tailwind data redaction toggle. Hide a rendered field value and reveal it explicitly, with a keyboard way back. Use neutral CueKit surface tokens and token-based focus rings in both themes. A presentation aid for already authorized values. It does not provide permission checks or prevent programmatic access to supplied data.",
  props: [
    { name: "label / value", type: "string", description: { zh: "字段名与显示时的文本", en: "Field label and visible content" } },
    { name: "revealed / defaultRevealed", type: "boolean", description: { zh: "受控或初始显示状态，默认隐藏", en: "Controlled or initial visibility, hidden by default" } },
    { name: "onRevealedChange", type: "(revealed: boolean) => void", description: { zh: "显示或隐藏回调", en: "Receive visibility changes" } },
    { name: "labels", type: "Partial<DataRedactionLabels>", description: { zh: "显示、隐藏及无障碍遮罩文案", en: "Override actions and screen-reader placeholder" } },
  ],
  discovery: {
    category: "controls",
    useCases: ["临时查看联系人字段", "Reveal contact fields"],
    searchTerms: ["隐私遮罩", "字段显示隐藏", "邮箱掩码", "敏感信息折叠", "field masking", "redaction toggle", "reveal value", "hide contact"],
    visualTags: ["neutral", "dark-light", "inline"],
    interactions: ["reveal", "hide", "escape"],
    caveat: "A presentation aid for already authorized values. It does not provide permission checks or prevent programmatic access to supplied data.",
  },
  stageHeight: 225,
};
