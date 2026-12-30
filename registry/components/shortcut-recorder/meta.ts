import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "shortcut-recorder",
  componentName: "ShortcutRecorder",
  category: "controls",
  name: { zh: "快捷键录制器", en: "Shortcut Recorder" },
  description: { zh: "聚焦时记录带修饰键的按键组合，可按 Esc 取消或清除绑定。", en: "Capture a modified key chord locally, with keyboard cancellation and a clear action." },
  dependencies: ["lucide-react"],
  usage: `import { ShortcutRecorder } from "@/components/cuekit/shortcut-recorder";

<ShortcutRecorder value={binding} onValueChange={setBinding} />`,
  recreationPrompt: "Build an accessible React and Tailwind shortcut recorder. Capture a modified key chord locally, with keyboard cancellation and a clear action. Use neutral CueKit surface tokens and token-based focus rings in both themes. Captures focused events only. The host owns registration and conflicts. Some OS or browser shortcuts cannot be captured.",
  props: [
    { name: "value / defaultValue", type: "ShortcutBinding | null", description: { zh: "受控或初始组合键，null 表示未设置", en: "Controlled or initial binding. Null clears the binding" } },
    { name: "onValueChange", type: "(value: ShortcutBinding | null) => void", description: { zh: "返回键码、显示字符和修饰键", en: "Receive physical code, key label, and modifiers" } },
    { name: "labels", type: "Partial<ShortcutRecorderLabels>", description: { zh: "录制、未设置、清除和校验文案", en: "Override recording, empty, clear, and validation labels" } },
  ],
  discovery: {
    category: "controls",
    useCases: ["设置键盘绑定", "Customize hotkeys"],
    searchTerms: ["快捷键设置", "录制组合键", "键盘键帽", "按键绑定", "keyboard shortcut", "keybinding recorder", "hotkey capture", "modified chord"],
    visualTags: ["neutral", "dark-light", "keycaps"],
    interactions: ["record", "escape", "clear", "keyboard"],
    caveat: "Captures focused events only. The host owns registration and conflicts. Some OS or browser shortcuts cannot be captured.",
  },
  stageHeight: 240,
};
