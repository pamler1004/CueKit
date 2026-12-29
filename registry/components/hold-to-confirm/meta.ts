import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "hold-to-confirm",
  componentName: "HoldToConfirm",
  category: "creative-motion",
  name: {
    zh: "长按蓄力确认按钮",
    en: "Hold To Confirm",
  },
  description: {
    zh: "面向高危与关键操作的长按蓄力确认控件：60fps 倒色扫屏填充与环形进度同步推进，85%–100% 呈现克制的机械微张力，提前松手弹簧平滑回退，支持 Space/Enter 键盘长按。",
    en: "A high-craft confirmation button for critical actions featuring a 60fps inverted fill sweep and circular progress ring, subtle micro-tension from 85%–100%, smooth spring rollback on early release, and Space/Enter keyboard hold.",
  },
  dependencies: ["motion", "lucide-react"],
  usage: `import { HoldToConfirm } from "@/components/cuekit/hold-to-confirm";

export function Example() {
  return (
    <HoldToConfirm
      variant="danger"
      durationMs={1200}
      label="长按删除工作区"
      confirmedLabel="已安全删除"
      onConfirm={() => console.log("Confirmed")}
    />
  );
}`,
  recreationPrompt: `Create a standalone React + Tailwind CSS v4 + Motion + Lucide component named HoldToConfirm strictly following CueKit's Design Constitution.
Requirements:
- Driven by a 60fps requestAnimationFrame loop updating a MotionValue progress (0 -> 1) over durationMs (default 1200ms).
- Renders a razor-sharp inverted fill sweep overlay using clip-path inset(0 remain% 0 0) paired with a synchronized SVG circular progress ring (motion.circle pathLength) so text and icon stay high-contrast on both sides of the fill line in light and dark mode.
- Between 85% and 100% progress, applies subtle progressive micro-tension (<= 1.25px micro-tremor and gentle compression) that immediately settles on confirm or release.
- Releasing early smoothly rolls progress back to 0 using a crisp Motion spring (stiffness 420, damping 32) and invokes onCancel.
- Reaching 100% snaps into a crisp confirmed state with an animated Check icon, supports controlled (confirmed + onConfirmedChange) and uncontrolled (defaultConfirmed) state, optional resetDelayMs, variant ("neutral" | "danger"), keyboard Space/Enter hold support, prefers-reduced-motion compliance, and full rAF/timer cleanup.`,
  props: [
    {
      name: "label",
      type: "string",
      defaultValue: '"Hold to confirm"',
      description: {
        zh: "常态按钮文案",
        en: "Default resting button label",
      },
    },
    {
      name: "holdingLabel",
      type: "string",
      description: {
        zh: "长按蓄力过程中展示的文案，默认沿用 label",
        en: "Optional label displayed while actively holding",
      },
    },
    {
      name: "confirmedLabel",
      type: "string",
      defaultValue: '"Confirmed"',
      description: {
        zh: "达到 100% 确认完成后的展示文案",
        en: "Label displayed once confirmation completes",
      },
    },
    {
      name: "durationMs",
      type: "number",
      defaultValue: "1200",
      description: {
        zh: "完成蓄力确认所需的长按时长（毫秒）",
        en: "Required hold duration in milliseconds",
      },
    },
    {
      name: "variant",
      type: '"neutral" | "danger"',
      defaultValue: '"neutral"',
      description: {
        zh: "语义风格：中性高对比或危险删除态",
        en: "Semantic style: neutral high-contrast or destructive danger",
      },
    },
    {
      name: "confirmed",
      type: "boolean",
      description: {
        zh: "受控确认状态",
        en: "Controlled confirmed state",
      },
    },
    {
      name: "defaultConfirmed",
      type: "boolean",
      defaultValue: "false",
      description: {
        zh: "非受控初始确认状态",
        en: "Initial confirmed state when uncontrolled",
      },
    },
    {
      name: "onConfirmedChange",
      type: "(confirmed: boolean) => void",
      description: {
        zh: "确认状态变化回调",
        en: "Callback fired when confirmed state changes",
      },
    },
    {
      name: "onConfirm",
      type: "() => void",
      description: {
        zh: "蓄力满 100% 触发确认时的回调",
        en: "Fired when the hold reaches 100% and confirms",
      },
    },
    {
      name: "onCancel",
      type: "() => void",
      description: {
        zh: "未满 100% 提前松手回弹时的回调",
        en: "Fired when released before completing the hold",
      },
    },
    {
      name: "resetDelayMs",
      type: "number",
      description: {
        zh: "可选自动复位延时（毫秒）；省略则保持已确认态",
        en: "Optional auto-reset delay in ms after confirmation",
      },
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: {
        zh: "是否禁用交互",
        en: "Disables pointer and keyboard holding",
      },
    },
    {
      name: "className",
      type: "string",
      description: {
        zh: "附加自定义样式类",
        en: "Additional utility classes",
      },
    },
  ],
  discovery: {
    category: "motion",
    useCases: [
      "删除对话、清空知识库、撤销发布等高危二次防误触按钮",
      "无需弹出模态确认框的轻量化长按提交与执行确认",
      "Destructive hold-to-confirm button with spring rollback and keyboard Space/Enter hold",
      "Tactile progress-sweep confirmation control with micro-tension near completion",
    ],
    searchTerms: [
      "hold",
      "confirm",
      "press and hold",
      "long press",
      "delete",
      "destructive",
      "danger",
      "progress",
      "rollback",
      "长按",
      "蓄力",
      "确认",
      "防误触",
      "删除",
      "进度",
    ],
    visualTags: ["minimal", "tactile", "spring", "pill", "neutral", "semantic-danger", "dark-light"],
    interactions: ["hold", "progress-sweep", "spring-rollback", "micro-tension", "keyboard", "reduced-motion"],
    caveat:
      "部分移动端浏览器长按文本可能弹出系统菜单，组件已内置 select-none 与 touch-none；真实高危业务请在 onConfirm 回调中对接接口鉴权与幂等控制。",
  },
  stageHeight: 320,
  featured: true,
};
