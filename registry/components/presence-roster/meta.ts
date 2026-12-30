import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "presence-roster",
  componentName: "PresenceRoster",
  category: "ai-workflow",
  name: { zh: "协作者在场名册", en: "Presence Roster" },
  description: { zh: "头像与在线人数一眼可见，展开后逐人读取状态。", en: "Summarize collaborators and disclose individual presence without relying on color alone." },
  dependencies: ["lucide-react"],
  usage: `import { PresenceRoster } from "@/components/cuekit/presence-roster";

<PresenceRoster members={[
  { id: "mei", name: "Mei", initials: "M", status: "online" },
]} />`,
  recreationPrompt: "Build an accessible React and Tailwind presence roster. Summarize collaborators and disclose individual presence without relying on color alone. Use neutral CueKit surface tokens and token-based focus rings in both themes. The host supplies presence and updates it from its own session or service.",
  props: [
    { name: "members", type: "readonly PresenceMember[]", description: { zh: "成员 ID、姓名、头像缩写及当前状态", en: "Unique ID, name, initials, and presence per member" } },
    { name: "open / defaultOpen", type: "boolean", description: { zh: "受控展开或初始状态", en: "Controlled or initial disclosure state" } },
    { name: "onOpenChange", type: "(open: boolean) => void", description: { zh: "展开或收起回调", en: "Receive changes to disclosure" } },
    { name: "labels", type: "Partial<PresenceRosterLabels>", description: { zh: "组名、空态和在场状态", en: "Localize roster, empty state, and presence labels" } },
  ],
  discovery: {
    category: "workflow",
    useCases: ["查看协作者在线", "See team presence"],
    searchTerms: ["协作者列表", "在线状态", "在场名册", "成员在线", "presence roster", "online collaborators", "team availability", "member list"],
    visualTags: ["neutral", "dark-light", "presence"],
    interactions: ["disclose", "collapse", "keyboard"],
    caveat: "The host supplies presence and updates it from its own session or service.",
  },
  stageHeight: 295,
};
