import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "status-dot-picker",
  componentName: "StatusDotPicker",
  category: "controls",
  name: { zh: "在线状态选择器", en: "Status Dot Picker" },
  description: {
    zh: "带呼吸圆点的状态胶囊。展开后可用方向键浏览状态说明，回车确认，Esc 取消。",
    en: "A presence pill with a breathing dot and a spring-loaded listbox. Browse optional descriptions with the arrow keys, then confirm or dismiss.",
  },
  dependencies: ["motion", "lucide-react"],
  usage: `import { StatusDotPicker } from "@/components/cuekit/status-dot-picker";

export function Example() {
  return (
    <StatusDotPicker
      defaultValue="online"
      options={[
        { value: "online", label: "Available", tone: "online" },
        { value: "busy", label: "Busy", tone: "busy", description: "Focusing" },
        { value: "away", label: "Away", tone: "away" },
      ]}
    />
  );
}`,
  recreationPrompt: `Build a standalone React and Tailwind CSS v4 StatusDotPicker with Motion, semantic neutral theme tokens and tabular monospaced numbers.
Use a controlled or uncontrolled select-only combobox with a live semantic dot and a stable label width. Open a native top-layer listbox with a 450/33 spring, optional descriptions and a check mark. Use soft muted inset rings on hover, highlight and selection. Keep focus on the trigger and support arrows, Home, End, Enter, Space, Escape and outside dismissal.
Respect prefers-reduced-motion and release all resources on unmount.`,
  props: [
    { name: "options", type: "readonly StatusOption[]", description: { zh: "每项含唯一 value、label、tone 和可选 description。tone 可选 online、away、busy、offline、info", en: "Each item has a unique value, label, tone (online, away, busy, offline or info) and optional description" } },
    { name: "value", type: "string", description: { zh: "受控状态标识", en: "Controlled status identifier" } },
    { name: "defaultValue", type: "string", defaultValue: "options[0]?.value", description: { zh: "非受控初始状态，默认选中第一项", en: "Initial uncontrolled status, defaults to the first option" } },
    { name: "onValueChange", type: "(value: string) => void", description: { zh: "确认切换后返回新的状态标识", en: "Called after committing a different status" } },
    { name: "ariaLabel", type: "string", defaultValue: "\"Status\"", description: { zh: "状态选择器的无障碍名称", en: "Accessible label for the picker" } },
    { name: "disabled", type: "boolean", defaultValue: "false", description: { zh: "禁用交互", en: "Disable interaction" } },
    { name: "className", type: "string", defaultValue: "\"\"", description: { zh: "附加样式类名", en: "Additional CSS classes" } },
  ],
  discovery: {
    category: "controls",
    useCases: ["协作应用中切换在线、离开和请勿打扰", "选择当前工作状态", "Pick an availability status in a team workspace"],
    searchTerms: ["presence picker", "status dropdown", "availability", "online indicator", "do not disturb", "listbox", "在线状态", "状态切换", "状态选择器", "忙碌", "请勿打扰", "呼吸圆点", "下拉菜单"],
    visualTags: ["neutral", "pill", "semantic-dot", "popover", "dark-light"],
    interactions: ["click", "keyboard", "arrow-keys", "escape", "outside-click", "reduced-motion"],
    caveat: "依赖原生 Popover API，状态同步由调用方处理。 Requires native Popover support. Presence synchronization is external.",
  },
  stageHeight: 320,
};
