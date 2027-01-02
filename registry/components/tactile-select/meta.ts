import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "tactile-select",
  componentName: "TactileSelect",
  category: "controls",
  name: {
    zh: "槽位轻弹选择器",
    en: "Tactile Select",
  },
  description: {
    zh: "带有凹槽卡位与“轻弹装填”反馈的精密下拉选择器：已选项以虚线空槽标示已装入触发器，点选新项即轻弹入位并附带语义色点与等宽元信息标签；内置完整 WAI-ARIA Listbox 键盘导航、首字母跳选与视口自动翻转防裁切。",
    en: "A precision dropdown selector with recessed option slots and tactile pop-out selection feedback into the trigger. Supports optional descriptions, tabular-nums metadata badges, semantic tone dots, full WAI-ARIA combobox keyboard navigation, and automatic viewport flip.",
  },
  dependencies: ["motion", "lucide-react"],
  usage: `import { TactileSelect } from "@/components/cuekit/tactile-select";

export function Example() {
  return (
    <TactileSelect
      defaultValue="balanced"
      options={[
        { value: "fast", label: "Fast Routing", description: "Low-latency drafts", badge: "42ms", tone: "emerald" },
        { value: "balanced", label: "Balanced Reasoning", description: "Everyday coding", badge: "180ms", tone: "sky" },
        { value: "deep", label: "Deep Analysis", description: "Long-horizon planning", badge: "640ms", tone: "amber" },
      ]}
    />
  );
}`,
  recreationPrompt: `Create a standalone React 19 + Tailwind CSS v4 + Motion + Lucide component named TactileSelect following CueKit's Design Constitution.
Requirements:
- Trigger button implementing WAI-ARIA Select-Only Combobox (role="combobox", aria-haspopup="listbox", aria-expanded, aria-controls, aria-activedescendant) displaying selected option label, optional tone dot, optional tabular-nums badge, and rotating ChevronDown. Selecting a new option animates the trigger value smoothly into place via AnimatePresence popLayout.
- Popover opens with CueKit fast-damped ease (200ms [0.22, 1, 0.36, 1]) and closes crisply (140ms [0.4, 0, 1, 1]); automatically flips top/bottom based on viewport space and constrains width to the trigger container so there is zero clipping at 320px.
- Tactile recessed-slot aesthetic: each option sits inside a recessed neutral pocket; the currently selected slot renders a subtle dashed recessed socket with an active tag and Check icon (no harsh solid white bar in dark mode); clicking an option triggers a subtle spring pop lift before snapping into the trigger; hover highlight is immediate with zero lagging hover spring.
- Full keyboard support (ArrowDown/ArrowUp skipping disabled items, Home/End, typeahead character jump, Enter/Space select, Escape/outside click close) with guaranteed focus return to the trigger. Controlled (value + onValueChange) and uncontrolled (defaultValue), prefers-reduced-motion compliance, and timer/listener cleanup.`,
  props: [
    {
      name: "options",
      type: "readonly TactileSelectOption[]",
      description: {
        zh: "选项数组（支持 value、label、description、badge、tone 与 disabled）",
        en: "Option definitions supporting value, label, description, badge, tone, and disabled",
      },
    },
    {
      name: "value",
      type: "string",
      description: {
        zh: "受控当前选中值",
        en: "Controlled selected option value",
      },
    },
    {
      name: "defaultValue",
      type: "string",
      description: {
        zh: "非受控初始选中值",
        en: "Initial value when uncontrolled",
      },
    },
    {
      name: "onValueChange",
      type: "(value: string) => void",
      description: {
        zh: "选中新选项时的回调",
        en: "Callback invoked when a new option is chosen",
      },
    },
    {
      name: "placeholder",
      type: "string",
      defaultValue: '"Select an option"',
      description: {
        zh: "未选中任何值时的占位提示",
        en: "Placeholder text shown when no option is selected",
      },
    },
    {
      name: "activeSlotLabel",
      type: "string",
      defaultValue: '"Active"',
      description: {
        zh: "列表内当前已装入槽位的微标文案",
        en: "Small slot tag displayed on the currently loaded option inside the menu",
      },
    },
    {
      name: "ariaLabel",
      type: "string",
      defaultValue: '"Select option"',
      description: {
        zh: "组合框与列表的无障碍名称",
        en: "Accessible label for the combobox and listbox",
      },
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: {
        zh: "禁用选择器交互",
        en: "Disables opening and selection",
      },
    },
  ],
  discovery: {
    category: "controls",
    useCases: [
      "AI 模型档位、推理策略或运行环境的单选下拉切换",
      "带状态色点、延迟徽标与副标题说明的精密筛选菜单",
      "Accessible tactile dropdown select with recessed option slots and pop-out feedback",
      "Keyboard-first combobox selector with automatic viewport flip and focus restoration",
    ],
    searchTerms: [
      "select",
      "dropdown",
      "combobox",
      "listbox",
      "blister",
      "tactile select",
      "model selector",
      "picker",
      "选择器",
      "下拉菜单",
      "下拉选择",
      "胶囊弹出",
      "槽位",
      "模型切换",
    ],
    visualTags: ["minimal", "tactile", "dropdown", "neutral", "spring", "dark-light"],
    interactions: ["click", "pop-out", "keyboard", "typeahead", "outside-click", "reduced-motion"],
    caveat:
      "浮层采用相对容器定位（非 Portal），若外层祖先设置了 overflow-hidden 且高度受限，下拉列表可能被裁切；建议将其放置在允许浮层溢出的表单或卡片容器中。",
  },
  stageHeight: 320,
};
