import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "scroll-edge-dock",
  componentName: "ScrollEdgeDock",
  category: "navigation",
  name: {
    zh: "灵动岛操作坞",
    en: "Scroll Edge Dock",
  },
  description: {
    zh: "受灵动岛启发的多态悬浮操作胶囊：在 idle 状态、selection 批量操作、saving 进度与 saved 确认之间切换。宽度由 ResizeObserver 实测后以弹簧过渡，各状态内容在胶囊中线上原地交叉淡入，文字绝不拉伸。",
    en: "A Dynamic-Island-style action capsule that morphs between idle status, batch selection actions, saving progress, and an emerald saved confirmation. Width springs between ResizeObserver-measured pixels while content cross-fades in place, so text never stretches.",
  },
  dependencies: ["motion", "lucide-react"],
  usage: `import { ScrollEdgeDock } from "@/components/cuekit/scroll-edge-dock";

export function Example() {
  const [state, setState] = useState<ScrollEdgeDockState>("idle");
  return (
    <ScrollEdgeDock
      state={state}
      onStateChange={setState}
      style={{ position: "fixed", bottom: 24, left: "50%", translate: "-50% 0" }}
      idle={{ label: "就绪" }}
      selection={{ count: 3, actions: [{ id: "export", label: "批量导出", onClick: exportAll }] }}
      saving={{ progress }}
      saved={{ label: "已保存" }}
    />
  );
}`,
  recreationPrompt: `Create a standalone React 19 + Tailwind CSS v4 + Motion component named ScrollEdgeDock, strictly following CueKit's Design Constitution.
Requirements:
- Four states: "idle" (compact status), "selection" (count + action buttons + dismiss), "saving" (spinner, label, progress bar, tabular percent, optional cancel), "saved" (emerald checkmark confirmation). Controlled state + onStateChange or uncontrolled defaultState; saved auto-returns to idle after autoDismissMs.
- A 44px rounded-full capsule (bg-card, border-border, shadow up to 0 8px 30px). Its width is a MotionValue animated with a spring (stiffness 440, damping 34) toward the value measured by a ResizeObserver on the current content layer. NEVER wrap the capsule in a Framer layout projection or scale it: text must keep its shape.
- Each state renders as a layer centred on the capsule midline (absolute, left 50%, translateX -50%). AnimatePresence cross-fades layers: enter 240ms from y: 6px, exit 140ms toward y: -5px, ease [0.22, 1, 0.36, 1] and [0.4, 0, 1, 1].
- Actions come from props (default variant = bg-foreground text-background, danger = rose). Saved check is drawn with pathLength. The spinner uses animate-spin with motion-reduce:animate-none. role="status" live text announces each state.
- Reduced motion jumps widths and skips the path draw. Clean up the ResizeObserver, timers, and entrance animations on unmount.`,
  props: [
    {
      name: "state",
      type: '"idle" | "selection" | "saving" | "saved"',
      description: { zh: "受控当前状态", en: "Controlled dock state" },
    },
    {
      name: "defaultState",
      type: '"idle" | "selection" | "saving" | "saved"',
      defaultValue: '"idle"',
      description: { zh: "非受控初始状态", en: "Initial state when uncontrolled" },
    },
    {
      name: "onStateChange",
      type: "(state: ScrollEdgeDockState) => void",
      description: {
        zh: "组件自行请求切换状态时触发（取消选择、saved 自动回到 idle）",
        en: "Fired when the dock requests a change itself (dismiss, saved → idle)",
      },
    },
    {
      name: "idle",
      type: "{ icon?; label?; onClick? }",
      description: { zh: "空闲态内容；带 onClick 时渲染为按钮", en: "Idle content; rendered as a button when onClick is given" },
    },
    {
      name: "selection",
      type: "{ count; label?; actions?: DockAction[] }",
      description: { zh: "选择态的计数、文案与操作按钮", en: "Count, copy, and action buttons for the selection state" },
    },
    {
      name: "saving",
      type: "{ progress?; label?; onCancel? }",
      description: { zh: "进行中的进度（0–1）、文案与可选取消", en: "Progress (0–1), copy, and optional cancel while saving" },
    },
    {
      name: "saved",
      type: "{ label?; autoDismissMs? }",
      description: { zh: "完成态文案与自动回到 idle 的延时（默认 1800ms，0 为不自动）", en: "Confirmation copy and idle delay (default 1800ms, 0 disables)" },
    },
    {
      name: "labels",
      type: "Partial<ScrollEdgeDockLabels>",
      description: { zh: "默认文案与无障碍名称，默认中文", en: "Default copy and accessible names (Chinese by default)" },
    },
    {
      name: "className",
      type: "string",
      description: { zh: "胶囊附加类名", en: "Extra class on the capsule" },
    },
    {
      name: "style",
      type: "React.CSSProperties",
      description: { zh: "由宿主定位，例如 fixed 居中", en: "Host-side positioning, e.g. fixed and centred" },
    },
  ],
  discovery: {
    category: "navigation",
    useCases: [
      "文件、素材列表的多选批量操作条",
      "导出、上传、同步时的进度与完成确认",
      "Dynamic-island style action capsule for selection, saving, and saved states",
      "Floating bottom action bar that morphs width between states",
    ],
    searchTerms: [
      "dynamic island",
      "dock",
      "action bar",
      "floating action",
      "batch actions",
      "selection toolbar",
      "progress capsule",
      "morphing pill",
      "bottom bar",
      "灵动岛",
      "操作坞",
      "批量操作",
      "多选",
      "悬浮操作条",
      "进度",
      "导出",
      "胶囊",
    ],
    visualTags: ["minimal", "pill", "neutral", "elevated", "spring", "dark-light"],
    interactions: ["click", "controlled-value", "width-spring", "cross-fade", "progress", "reduced-motion"],
    caveat:
      "组件不负责定位，请在宿主用 fixed / sticky 摆放。进度值由外部驱动，内部不做模拟；同一时间只渲染当前状态，切换过快时以最后一次为准。胶囊高度固定 44px。",
  },
  stageHeight: 460,
};
