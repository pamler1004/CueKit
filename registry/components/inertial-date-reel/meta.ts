import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "inertial-date-reel",
  componentName: "InertialDateReel",
  category: "controls",
  name: {
    zh: "惯性滚轮日期选择器",
    en: "Inertial Date Reel",
  },
  description: {
    zh: "多列触感机械滚轮日期与时间选择器：支持指针轻扫惯性滑行、越界对数弹性回弹、滚轮微调、点击直达吸附与每列完整键盘导航，读数精准落入中央凹槽光学读数窗。",
    en: "A multi-column tactile drum date and time picker with pointer flick inertia, logarithmic overscroll resistance, wheel scrolling, tap-to-snap selection, and per-column keyboard navigation inside a recessed central optical reading window.",
  },
  dependencies: ["motion"],
  usage: `import { InertialDateReel } from "@/components/cuekit/inertial-date-reel";

export function Example() {
  return (
    <InertialDateReel
      defaultValue={{ month: "03", day: "18", hour: "09:00" }}
      onValueChange={(next) => console.log(next)}
    />
  );
}`,
  recreationPrompt: `Create a standalone React 19 + Tailwind CSS v4 + Motion component named InertialDateReel following CueKit's Design Constitution.
Requirements:
- Multi-column drum/reel picker supporting custom columns (with default Month / Day / Hour columns) and controlled (value + onValueChange) or uncontrolled (defaultValue) state.
- 60/120fps requestAnimationFrame inertial scroll engine updating DOM transforms directly via refs (zero React re-renders per frame during flicks), exponential friction decay, fast-damped spring detent capture, and logarithmic rubber-band overscroll bounds.
- Non-passive wheel scrolling with debounced snap-to-detent, click-to-select any visible row, and full per-column WAI-ARIA listbox keyboard navigation (ArrowUp/ArrowDown/PageUp/PageDown/Home/End).
- Recessed central optical reading window with subtle vertical gradient mask, gentle perspective curvature, vernier index pins, and font-mono tabular-nums readouts using neutral CueKit surface tokens.
- Dynamic prefers-reduced-motion compliance (immediate snap without perspective tilt or coasting) and full rAF/timer/listener cleanup on unmount.`,
  props: [
    {
      name: "columns",
      type: "readonly ReelColumn[]",
      defaultValue: "DEFAULT_DATE_REEL_COLUMNS",
      description: {
        zh: "滚轮列定义数组（含 id、label 与 options）；省略时使用默认月/日/时刻三列",
        en: "Column definitions (id, label, options); defaults to Month / Day / Time",
      },
    },
    {
      name: "value",
      type: "Record<string, string>",
      description: {
        zh: "受控当前各列选中值映射",
        en: "Controlled selected values keyed by column id",
      },
    },
    {
      name: "defaultValue",
      type: "Record<string, string>",
      description: {
        zh: "非受控初始各列选中值",
        en: "Initial values when uncontrolled",
      },
    },
    {
      name: "onValueChange",
      type: "(value: ReelValue, changedColumnId: string) => void",
      description: {
        zh: "任意列读数变化或吸附到位时触发",
        en: "Called when a column changes or snaps to an option",
      },
    },
    {
      name: "itemHeight",
      type: "number",
      defaultValue: "36",
      description: {
        zh: "单个选项行高（像素）",
        en: "Height of each option row in pixels",
      },
    },
    {
      name: "visibleCount",
      type: "number",
      defaultValue: "5",
      description: {
        zh: "每列同时可见的行数（建议奇数）",
        en: "Number of visible rows per column (odd integer recommended)",
      },
    },
    {
      name: "showHeaders",
      type: "boolean",
      defaultValue: "true",
      description: {
        zh: "是否在滚轮顶部显示列标题",
        en: "Whether to render uppercase column headers above the drum",
      },
    },
    {
      name: "formatSummary",
      type: "(value: ReelValue) => string",
      description: {
        zh: "可选底部实时汇总读数格式化函数（带 aria-live 播报）",
        en: "Optional footer summary formatter rendered with aria-live",
      },
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: {
        zh: "禁用全部滚轮交互",
        en: "Disables drag, wheel, click, and keyboard interactions",
      },
    },
    {
      name: "className",
      type: "string",
      description: {
        zh: "外层容器附加样式类",
        en: "Additional classes on the outer container",
      },
    },
  ],
  discovery: {
    category: "controls",
    useCases: [
      "定时任务、AI Agent 定时触发器或发布排期的日期与时间选择",
      "移动端与桌面端统一的精密滚轮数值/区间多列选择器",
      "Inertial multi-column date and time wheel picker for scheduling and reminders",
      "Accessible drum reel control with pointer momentum, wheel scroll, and keyboard navigation",
    ],
    searchTerms: [
      "date reel",
      "wheel picker",
      "drum picker",
      "date picker",
      "time picker",
      "inertial",
      "momentum",
      "scroll snap",
      "schedule",
      "滚轮",
      "日期选择器",
      "时间滚轮",
      "惯性滑动",
      "排期",
      "转轮",
    ],
    visualTags: ["minimal", "tactile", "instrument", "mono", "neutral", "spring", "dark-light"],
    interactions: ["drag", "inertia", "wheel", "click", "keyboard", "reduced-motion"],
    caveat:
      "默认列提供通用 01–31 日期序列，不会自动按平闰年裁剪 2 月天数；若业务需要严格日历校验（如 2 月 29 日或时区换算），请通过受控 columns 与 onValueChange 在宿主层联动裁剪。",
  },
  stageHeight: 320,
};
