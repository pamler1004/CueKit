import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  "slug": "agent-clarification-card",
  "componentName": "AgentClarificationCard",
  "category": "ai-composer",
  "name": {
    "zh": "Agent 补问卡",
    "en": "Agent Clarification Card"
  },
  "description": {
    "zh": "任务缺少信息时，在对话原位收集选项或补充说明，再把答案交给 Agent。",
    "en": "Collect structured choices and short answers in context when an agent needs input to continue."
  },
  "dependencies": [
    "lucide-react"
  ],
  "usage": "import { AgentClarificationCard } from \"@/components/cuekit/agent-clarification-card\";\n\n<AgentClarificationCard\n  title=\"What format should the report use?\"\n  fields={[{ id: \"format\", label: \"Format\", type: \"choice\", required: true,\n    options: [{ value: \"markdown\", label: \"Markdown\" }, { value: \"pdf\", label: \"PDF\" }],\n  }]}\n  onSubmit={(answers) => resumeRun(answers)}\n/>",
  "recreationPrompt": "Build a compact React clarification form with labeled text and native radio controls. Trim required text, focus the first missing answer, preserve drafts through controlled or initial values, and emit valid answers to the host. Provide translated labels and a host-driven pending state.",
  "props": [
    {
      "name": "title / description",
      "type": "string",
      "description": {
        "zh": "标题与可选任务说明",
        "en": "Title and optional run context"
      }
    },
    {
      "name": "fields",
      "type": "readonly ClarificationField[]",
      "description": {
        "zh": "文本或单选字段，可标为必填",
        "en": "Text or single-choice fields, optionally required"
      }
    },
    {
      "name": "value / defaultValue",
      "type": "ClarificationAnswers",
      "description": {
        "zh": "受控或初始答案",
        "en": "Controlled or initial answers"
      }
    },
    {
      "name": "onValueChange / onSubmit",
      "type": "(answers: ClarificationAnswers) => void",
      "description": {
        "zh": "答案变更和验证通过时的回调",
        "en": "Reports draft changes and validated submissions"
      }
    },
    {
      "name": "pending",
      "type": "boolean",
      "description": {
        "zh": "调用方正在恢复任务时锁定提交",
        "en": "Disables editing while the host resumes a run"
      }
    },
    {
      "name": "labels",
      "type": "Partial<ClarificationLabels>",
      "description": {
        "zh": "覆盖提交、等待及校验文案",
        "en": "Overrides submission, pending, and validation text"
      }
    }
  ],
  "discovery": {
    "category": "input",
    "useCases": [
      "Agent 缺少参数时原位追问",
      "Collect human input before resuming a paused agent run"
    ],
    "searchTerms": [
      "补问",
      "追问",
      "澄清",
      "缺少参数",
      "human in the loop",
      "clarification",
      "ask user",
      "question form",
      "resume"
    ],
    "visualTags": [
      "neutral",
      "card",
      "form",
      "dark-light"
    ],
    "interactions": [
      "select",
      "type",
      "validate",
      "submit"
    ],
    "caveat": "The host owns run resumption, asynchronous errors, and draft persistence across unmounts."
  },
  "stageHeight": 320
};
