import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "response-rating-scale",
  componentName: "ResponseRatingScale",
  category: "ai-feedback",
  name: { zh: "回答评估标尺", en: "Response Rating Scale" },
  description: { zh: "按自定义标准评分，选中时展开展示评价依据。", en: "Select a rubric level and show its criterion alongside the score." },
  dependencies: ["lucide-react"],
  usage: `import { ResponseRatingScale } from "@/components/cuekit/response-rating-scale";

<ResponseRatingScale label="Delivery rating" levels={[
  { id: "review", title: "Review", criterion: "Confirm source provenance." },
  { id: "ready", title: "Ready", criterion: "Verified for handoff." },
]} onValueChange={setRating} />`,
  recreationPrompt: "Build an accessible React and Tailwind response rating scale. Select a rubric level and show its criterion alongside the score. Use neutral CueKit surface tokens and token-based focus rings in both themes. This is a human rating input. Define the actual rubric and store ratings in your own application.",
  props: [
    { name: "label", type: "string", description: { zh: "评分项名称", en: "Name of the rubric" } },
    { name: "levels", type: "readonly RatingLevel[]", description: { zh: "唯一 ID、档位名称与评分依据", en: "Unique ID, level name, and rubric criterion" } },
    { name: "value / defaultValue", type: "string", description: { zh: "受控或初始档位 ID", en: "Controlled or initial level ID" } },
    { name: "onValueChange", type: "(id: string) => void", description: { zh: "返回选定档位 ID", en: "Receive the chosen level ID" } },
  ],
  discovery: {
    category: "feedback",
    useCases: ["分档审阅 AI 输出", "Rate AI outputs"],
    searchTerms: ["回答评分", "审阅分档", "评分标准", "模型输出人工评估", "rubric scale", "response rating", "answer review", "evaluation criteria"],
    visualTags: ["neutral", "dark-light", "review"],
    interactions: ["select", "arrow-keys", "review"],
    caveat: "This is a human rating input. Define the actual rubric and store ratings in your own application.",
  },
  stageHeight: 280,
};
