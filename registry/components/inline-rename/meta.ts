import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "inline-rename",
  componentName: "InlineRename",
  category: "controls",
  name: { zh: "原位重命名", en: "Inline Rename" },
  description: { zh: "在标题位置直接改名，保存或取消后焦点回到触发器。", en: "Replace a heading with a focused rename field and restore focus after save or cancellation." },
  dependencies: ["lucide-react"],
  usage: `import { InlineRename } from "@/components/cuekit/inline-rename";

<InlineRename value={title} onValueChange={setTitle} maxLength={80} />`,
  recreationPrompt: "Build an accessible React and Tailwind inline rename. Replace a heading with a focused rename field and restore focus after save or cancellation. Use neutral CueKit surface tokens and token-based focus rings in both themes. Validation checks for an empty name. The host validates uniqueness and persists changes.",
  props: [
    { name: "value / defaultValue", type: "string", description: { zh: "受控名称或初始名称", en: "Controlled or initial name" } },
    { name: "onValueChange", type: "(value: string) => void", description: { zh: "保存时返回去除首尾空白的名称", en: "Receive the trimmed name on commit" } },
    { name: "maxLength", type: "number", description: { zh: "输入长度上限，默认 100", en: "Input length limit, defaults to 100" } },
    { name: "labels", type: "Partial<InlineRenameLabels>", description: { zh: "本地化字段、保存和取消", en: "Override field, save, cancel, and validation labels" } },
  ],
  discovery: {
    category: "controls",
    useCases: ["修改项目标题", "Rename project titles"],
    searchTerms: ["原位重命名", "编辑名称", "标题编辑", "取消编辑", "inline rename", "editable title", "commit name", "focus restoration"],
    visualTags: ["neutral", "dark-light", "inline"],
    interactions: ["input", "save", "cancel", "keyboard"],
    caveat: "Validation checks for an empty name. The host validates uniqueness and persists changes.",
  },
  stageHeight: 235,
};
