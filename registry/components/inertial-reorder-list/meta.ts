import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "inertial-reorder-list",
  componentName: "InertialReorderList",
  category: "ai-workflow",
  name: {
    zh: "惯性微倾排序列表",
    en: "Inertial Reorder List",
  },
  description: {
    zh: "面向 AI 流水线步骤与资产编排的高质感拖拽排序列表：拖动卡片触发与速度成比例的克制微倾（上限 ≤ 3.2°）与邻项快阻尼弹簧让位；同时内置一等键盘排序（空格抓取+方向键 / 独立上移下移按钮），移动后稳定保持焦点并通过 aria-live 播报新位次。",
    en: "A high-craft reorderable list for AI pipeline steps and assets featuring velocity-proportional micro-tilt (clamped <= 3.2deg), smooth spring neighbor displacement, and first-class keyboard reordering (Space-to-grab + Arrow keys and Move Up/Down buttons) with deterministic focus preservation and aria-live announcements.",
  },
  dependencies: ["motion", "lucide-react"],
  usage: `import { InertialReorderList } from "@/components/cuekit/inertial-reorder-list";

export function Example() {
  const [steps, setSteps] = React.useState([
    { id: "retrieve", title: "Semantic Retrieval", badge: "28ms", tone: "sky" },
    { id: "rerank", title: "Cross-Encoder Rerank", badge: "44ms", tone: "amber" },
    { id: "synthesize", title: "Grounded Synthesis", badge: "310ms", tone: "emerald" },
  ]);

  return <InertialReorderList items={steps} onReorder={setSteps} />;
}`,
  recreationPrompt: `Create a standalone React 19 + Tailwind CSS v4 + Motion + Lucide component named InertialReorderList following CueKit's Design Constitution.
Requirements:
- Pointer-capture vertical drag engine driving dragged card translation via MotionValues (zero React re-renders per pixel) with low-pass smoothed velocity-proportional micro-tilt strictly clamped to <= 3.2deg (and disabled under prefers-reduced-motion).
- Exact variable-height sibling displacement using fast-damped spring (stiffness 440, damping 34), settling smoothly into the destination slot on release before committing reordered items with zero layout flash.
- First-class keyboard accessibility: (1) Space/Enter on the drag handle grabs/drops the item while ArrowUp/ArrowDown/Home/End reorders and Escape restores the pre-grab snapshot; (2) explicit Move Up / Move Down size-8 icon buttons per row.
- Deterministic focus preservation on the moved item via useLayoutEffect after DOM reordering (falling back cleanly to the opposite button/handle when hitting top/bottom bounds) plus sr-only aria-live="assertive" position announcements ("Moved X to position 2 of 4").
- Controlled (items + onReorder) and uncontrolled (defaultItems), localized messages prop, neutral CueKit tokens, zero horizontal overflow at 320px, and full animation cleanup on unmount.`,
  props: [
    {
      name: "items",
      type: "readonly ReorderItem[]",
      description: {
        zh: "受控排序列表数据（每项含唯一 id、title、可选 subtitle/badge/tone/disabled）",
        en: "Controlled list items (each with unique id, title, optional subtitle, badge, tone, disabled)",
      },
    },
    {
      name: "defaultItems",
      type: "readonly ReorderItem[]",
      description: {
        zh: "非受控初始列表数据",
        en: "Initial items when uncontrolled",
      },
    },
    {
      name: "onReorder",
      type: "(items: ReorderItem[]) => void",
      description: {
        zh: "拖拽松手或键盘移动后返回最新顺序数组",
        en: "Callback invoked with the newly ordered array after drag drop or keyboard move",
      },
    },
    {
      name: "showIndex",
      type: "boolean",
      defaultValue: "true",
      description: {
        zh: "是否显示等宽 01 / 02 执行序号徽标",
        en: "Whether to render tabular-nums 01 / 02 index badges",
      },
    },
    {
      name: "showMoveButtons",
      type: "boolean",
      defaultValue: "true",
      description: {
        zh: "是否显示每行右侧独立的上移 / 下移图标按钮",
        en: "Whether to display explicit Move Up / Move Down buttons on each row",
      },
    },
    {
      name: "messages",
      type: "Partial<InertialReorderMessages>",
      description: {
        zh: "自定义无障碍按钮标签与 aria-live 位次播报文案（便于多语言适配）",
        en: "Override accessible button labels and aria-live announcements for localization",
      },
    },
    {
      name: "ariaLabel",
      type: "string",
      defaultValue: '"Reorderable list"',
      description: {
        zh: "有序列表的无障碍名称",
        en: "Accessible label for the reorderable list",
      },
    },
  ],
  discovery: {
    category: "workflow",
    useCases: [
      "AI Agent 工具链、RAG 检索重排与多阶段执行流水线步骤编排",
      "提示词片段、知识库优先级或任务队列的无障碍拖拽排序",
      "Reorderable workflow step list with velocity-proportional micro-tilt and spring displacement",
      "Keyboard-accessible drag-and-drop list with focus preservation and aria-live announcements",
    ],
    searchTerms: [
      "reorder",
      "sortable",
      "drag and drop",
      "velocity drag",
      "inertial",
      "pipeline steps",
      "keyboard reorder",
      "focus preservation",
      "排序列表",
      "拖拽排序",
      "惯性拖拽",
      "流水线编排",
      "键盘排序",
      "步骤排序",
    ],
    visualTags: ["minimal", "tactile", "workflow", "neutral", "spring", "dark-light"],
    interactions: ["drag", "velocity-tilt", "reorder", "keyboard", "aria-live", "reduced-motion"],
    caveat:
      "组件面向单列纵向短至中等列表（约 2–30 项）优化，不支持跨列拖放或虚拟滚动；拖拽期间在松手吸附到位后触发一次 onReorder。",
  },
  stageHeight: 340,
  featured: true,
};
