import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "prompt-variable-form",
  componentName: "PromptVariableForm",
  category: "ai-composer",
  name: { zh: "提示词变量表单", en: "Prompt Variable Form" },
  description: { zh: "在变量标记旁填写实际值，通过表单校验后交给模板渲染。", en: "Collect labelled variables for a prompt template and submit only the current fields." },
  dependencies: ["lucide-react"],
  usage: `import { PromptVariableForm } from "@/components/cuekit/prompt-variable-form";

<PromptVariableForm
  fields={[{ key: "audience", label: "Audience", required: true }]}
  onApply={applyPromptVariables}
/>`,
  recreationPrompt: "Build an accessible React and Tailwind prompt variable form. Collect labelled variables for a prompt template and submit only the current fields. Use neutral CueKit surface tokens and token-based focus rings in both themes. The host interpolates variables and decides how to escape them. The form does not generate or send a prompt.",
  props: [
    { name: "fields", type: "readonly PromptVariable[]", description: { zh: "变量键、标签、占位提示和必填配置", en: "Unique variable key, label, optional placeholder, and required flag" } },
    { name: "value / defaultValue", type: "Record<string, string>", description: { zh: "受控或初始变量值", en: "Controlled or initial values by key" } },
    { name: "onValueChange / onApply", type: "(value: Record<string, string>) => void", description: { zh: "分别接收输入变更和经表单校验的提交", en: "Receive draft edits or submitted values" } },
    { name: "labels", type: "Partial<PromptVariableLabels>", description: { zh: "标题与提交文案", en: "Override heading and submit text" } },
  ],
  discovery: {
    category: "input",
    useCases: ["填写简报变量", "Fill prompt templates"],
    searchTerms: ["提示词模板", "变量表单", "Prompt 变量", "占位符输入", "prompt variables", "template fields", "prompt parameter form", "structured inputs"],
    visualTags: ["neutral", "dark-light", "form"],
    interactions: ["input", "validate", "submit"],
    caveat: "The host interpolates variables and decides how to escape them. The form does not generate or send a prompt.",
  },
  stageHeight: 340,
};
