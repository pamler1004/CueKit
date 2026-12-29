import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  "slug": "undo-action-notice",
  "componentName": "UndoActionNotice",
  "category": "feedback",
  "name": {
    "zh": "限时撤销提示",
    "en": "Undo Action Notice"
  },
  "description": {
    "zh": "操作完成后显示剩余撤销时间，截止后关闭入口，由调用方执行恢复。",
    "en": "Offer an undo until a host-supplied deadline and report undo or expiry to the caller."
  },
  "dependencies": [
    "lucide-react"
  ],
  "usage": "import { UndoActionNotice } from \"@/components/cuekit/undo-action-notice\";\n\n<UndoActionNotice\n  message=\"Version adopted\"\n  deadline={undoUntil}\n  onUndo={restorePreviousVersion}\n  onExpire={clearPendingUndo}\n/>",
  "recreationPrompt": "Build an unobtrusive React notice for a reversible action. Use an absolute expiration timestamp, restore only on an in-window button press, and report expiry once per deadline. Clean up timers and announce the message without reading every countdown tick.",
  "props": [
    {
      "name": "message",
      "type": "string",
      "description": {
        "zh": "已经执行的操作说明",
        "en": "Description of the completed operation"
      }
    },
    {
      "name": "deadline",
      "type": "number",
      "description": {
        "zh": "Unix 时间戳，单位毫秒",
        "en": "Absolute Unix deadline in milliseconds"
      }
    },
    {
      "name": "onUndo",
      "type": "() => void",
      "description": {
        "zh": "期限内请求恢复时触发一次",
        "en": "Emits one request to undo while the deadline is open"
      }
    },
    {
      "name": "onExpire",
      "type": "() => void",
      "description": {
        "zh": "挂载期间达到截止时间时触发",
        "en": "Optional notification when the deadline passes while mounted"
      }
    },
    {
      "name": "showCountdown",
      "type": "boolean",
      "description": {
        "zh": "是否显示倒计时，默认显示",
        "en": "Show a visual countdown by default"
      }
    },
    {
      "name": "labels",
      "type": "Partial<UndoNoticeLabels>",
      "description": {
        "zh": "覆盖撤销文案和倒计时格式",
        "en": "Overrides undo copy and countdown formatting"
      }
    }
  ],
  "discovery": {
    "category": "feedback",
    "useCases": [
      "短时撤销一次采用、归档或移动",
      "Offer a short undo window after a reversible action"
    ],
    "searchTerms": [
      "限时撤销",
      "撤销操作",
      "倒计时",
      "恢复上一步",
      "undo toast",
      "undo action",
      "reversible action",
      "deadline"
    ],
    "visualTags": [
      "neutral",
      "notice",
      "status",
      "dark-light"
    ],
    "interactions": [
      "undo",
      "deadline",
      "expire"
    ],
    "caveat": "The host must perform and validate the real rollback. Treat the deadline as part of the host’s transaction."
  },
  "stageHeight": 280
};
