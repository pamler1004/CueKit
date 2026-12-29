import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  "slug": "citation-review-strip",
  "componentName": "CitationReviewStrip",
  "category": "ai-workflow",
  "name": {
    "zh": "引用校对条",
    "en": "Citation Review Strip"
  },
  "description": {
    "zh": "把断言和来源原文放在一起，逐条记录有依据、待核实或无效。",
    "en": "Review each claim beside its source excerpt and record whether the citation supports it."
  },
  "dependencies": [
    "lucide-react"
  ],
  "usage": "import { CitationReviewStrip } from \"@/components/cuekit/citation-review-strip\";\n\n<CitationReviewStrip\n  title=\"Verify citations\"\n  claims={[{ id: \"hours\", claim: \"Open until 19:00 on Saturday\",\n    source: { title: \"Venue handbook\", quote: \"Saturday hours: 10:00–19:00.\" },\n  }]}\n  onValueChange={(decisions) => saveReview(decisions)}\n/>",
  "recreationPrompt": "Build a React citation review strip that pairs each assertion with its supplied excerpt. Navigate with named controls and record supported, check-later, or invalid decisions per claim. Prevent marking a missing excerpt as supported. Expose decisions and opening the original to the host.",
  "props": [
    {
      "name": "title",
      "type": "string",
      "description": {
        "zh": "校对标题",
        "en": "Review heading"
      }
    },
    {
      "name": "claims",
      "type": "readonly CitationClaim[]",
      "description": {
        "zh": "稳定标识、断言与可选来源原文",
        "en": "Stable IDs, claims, and optional source excerpts"
      }
    },
    {
      "name": "value / defaultValue",
      "type": "CitationDecisions",
      "description": {
        "zh": "受控或初始判断记录",
        "en": "Controlled or initial decisions"
      }
    },
    {
      "name": "onValueChange",
      "type": "(value: CitationDecisions) => void",
      "description": {
        "zh": "逐条判断变化回调",
        "en": "Reports updates to citation decisions"
      }
    },
    {
      "name": "onOpenSource",
      "type": "(claim: CitationClaim) => void",
      "description": {
        "zh": "打开对应来源的可选回调",
        "en": "Optional callback for opening a source"
      }
    },
    {
      "name": "labels",
      "type": "Partial<CitationReviewLabels>",
      "description": {
        "zh": "覆盖状态与操作名称",
        "en": "Overrides states and action labels"
      }
    }
  ],
  "discovery": {
    "category": "workflow",
    "useCases": [
      "逐条核对 AI 答案的事实断言与来源",
      "Fact-check claims against excerpts before publishing"
    ],
    "searchTerms": [
      "引用校对",
      "事实核查",
      "断言",
      "来源原文",
      "citation review",
      "claim verification",
      "fact check",
      "source excerpt"
    ],
    "visualTags": [
      "neutral",
      "card",
      "review",
      "dark-light"
    ],
    "interactions": [
      "previous-next",
      "mark",
      "open-source"
    ],
    "caveat": "Decisions are human input. This component does not fetch, verify, or authenticate source material."
  },
  "stageHeight": 330
};
