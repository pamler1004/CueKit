import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "inline-phrase-morph",
  componentName: "InlinePhraseMorph",
  category: "ai-composer",
  name: {
    zh: "内联词组变形",
    en: "Inline Phrase Morph",
  },
  description: {
    zh: "句子内嵌可点击切换的词组胶囊，相同字符平滑重排，实测宽度弹性过渡并保持句式自然居中。",
    en: "Interactive inline prompt capsules where shared characters glide into place, measured width springs smoothly without warping text, and icons swap cleanly.",
  },
  dependencies: ["motion"],
  usage: `import { InlinePhraseMorph } from "@/components/cuekit/inline-phrase-morph";

<InlinePhraseMorph
  segments={[
    { type: "text", text: "Draft a" },
    {
      type: "token",
      id: "tone",
      ariaLabel: "Tone",
      options: [
        { value: "concise", label: "concise" },
        { value: "technical", label: "technical" },
      ],
    },
    { type: "text", text: "brief." },
  ]}
  values={values}
  onValuesChange={setValues}
/>`,
  recreationPrompt:
    "Build a standalone React, Motion (`motion/react`), and Tailwind CSS v4 InlinePhraseMorph component for interactive AI prompt templates. Render an editorial sentence mixing static text and interactive `<button>` token capsules. Measure each capsule's exact natural width via a hidden mirror span and ResizeObserver, animating only `width` with a damped spring (`stiffness: 430, damping: 33`) so glyphs never stretch. Inside each capsule, tokenize characters by occurrence index and apply position-only FLIP (`layout='position'`) so shared characters glide smoothly while entering/exiting glyphs cross-fade, paired with an inline icon cross-pop. Support controlled/uncontrolled `values`, keyboard navigation (Enter, Space, Arrow keys, Home/End), polite `aria-live` announcements, and `useReducedMotion()`.",
  props: [
    {
      name: "segments",
      type: "readonly InlineMorphSegment[]",
      description: {
        zh: "按顺序排列的纯文本片段与可切换词组胶囊定义（支持自定义选项图标）",
        en: "Ordered array of static text fragments and interactive token capsules with optional icons",
      },
    },
    {
      name: "values / defaultValues",
      type: "Record<string, string>",
      description: {
        zh: "受控或非受控的各词组当前选中值映射（以 token.id 为键）",
        en: "Controlled or uncontrolled map of selected option values keyed by token id",
      },
    },
    {
      name: "onValuesChange",
      type: "(next: Record<string, string>, changedId: string) => void",
      description: {
        zh: "任一胶囊切换选项后触发，返回完整新映射与变更的胶囊 id",
        en: "Fired whenever any capsule cycles, returning the updated map and changed token id",
      },
    },
    {
      name: "ariaLabel",
      type: "string",
      description: {
        zh: "整个句式组合的无障碍分组标签",
        en: "Accessible group label for the interactive phrase container",
      },
    },
  ],
  discovery: {
    category: "input",
    useCases: [
      "自然语言式 AI 提示词填空模板",
      "可切换风格/格式/受众的指令句式编辑器",
      "Fill-in-the-blank AI prompt builder with tactile word morphing",
      "Interactive hero headline or workflow sentence composer",
    ],
    searchTerms: [
      "内联词组",
      "文字变形",
      "字符重排",
      "提示词填空",
      "胶囊切换",
      "句式模板",
      "inline phrase morph",
      "text morph",
      "prompt template",
      "inline pills",
      "character flip",
      "interactive sentence",
    ],
    visualTags: ["neutral", "typographic", "pills", "dark-light", "spring"],
    interactions: ["click", "keyboard", "morph"],
    caveat:
      "Character-level FLIP gliding is most expressive when adjacent options share letters or CJK characters; options with completely disjoint characters smoothly cross-fade and resize width instead.",
  },
  stageHeight: 320,
};
