import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  "slug": "pending-task-inbox",
  "componentName": "PendingTaskInbox",
  "category": "ai-workflow",
  "name": {
    "zh": "待处理任务收件箱",
    "en": "Pending Task Inbox"
  },
  "description": {
    "zh": "把跨任务的待补问、待授权和可重试项放在一个入口，按状态筛选后回到对应任务。",
    "en": "Collect requests for input, approvals, and retryable runs in one filterable inbox."
  },
  "dependencies": [
    "lucide-react"
  ],
  "usage": "import { PendingTaskInbox } from \"@/components/cuekit/pending-task-inbox\";\n\n<PendingTaskInbox\n  title=\"Needs your attention\"\n  items={[{ id: \"run-42\", kind: \"question\", title: \"Exhibition brief\" }]}\n  onOpen={(task) => openRun(task.id)}\n/>",
  "recreationPrompt": "Build a neutral React inbox for tasks that require human input, approval, or retry. Use a labeled native filter and real buttons to open the matching run. Describe the state on every item and keep host navigation in a callback.",
  "props": [
    {
      "name": "title",
      "type": "string",
      "description": {
        "zh": "收件箱标题",
        "en": "Inbox title"
      }
    },
    {
      "name": "items",
      "type": "readonly PendingTask[]",
      "description": {
        "zh": "带稳定标识和状态的任务记录",
        "en": "Task records with stable identifiers and status"
      }
    },
    {
      "name": "value / defaultValue",
      "type": "PendingTaskKind | \"all\"",
      "description": {
        "zh": "受控或初始筛选状态",
        "en": "Controlled or initial status filter"
      }
    },
    {
      "name": "onValueChange",
      "type": "(kind: PendingTaskKind | \"all\") => void",
      "description": {
        "zh": "筛选改变时的回调",
        "en": "Called when the filter changes"
      }
    },
    {
      "name": "onOpen",
      "type": "(item: PendingTask) => void",
      "description": {
        "zh": "打开对应任务",
        "en": "Requests opening the selected run"
      }
    },
    {
      "name": "showFilter / labels",
      "type": "boolean / Partial<InboxLabels>",
      "description": {
        "zh": "筛选可见性与文案覆盖",
        "en": "Filter visibility and copy overrides"
      }
    }
  ],
  "discovery": {
    "category": "workflow",
    "useCases": [
      "跨会话整理等待人工处理的 Agent 任务",
      "A queue of agent runs requiring human attention"
    ],
    "searchTerms": [
      "待处理任务",
      "收件箱",
      "待授权",
      "待补问",
      "重试",
      "inbox",
      "task queue",
      "approval",
      "blocked runs",
      "pending"
    ],
    "visualTags": [
      "neutral",
      "list",
      "card",
      "dark-light"
    ],
    "interactions": [
      "filter",
      "click",
      "open-run"
    ],
    "caveat": "The host supplies tasks, authorization, actions, and navigation. The inbox emits selections."
  },
  "stageHeight": 330
};
