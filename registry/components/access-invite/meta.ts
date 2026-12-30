import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "access-invite",
  componentName: "AccessInvite",
  category: "ai-workflow",
  name: { zh: "协作者邀请表单", en: "Access Invite" },
  description: { zh: "用邮箱邀请协作者，选定权限并识别已有访问权的邮箱。", en: "Collect a valid email and permission level, with duplicate-address feedback." },
  dependencies: ["lucide-react"],
  usage: `import { AccessInvite } from "@/components/cuekit/access-invite";

<AccessInvite knownEmails={["mei@example.com"]} onInvite={(email, role) => {
  enqueueInvitation({ email, role });
}} />`,
  recreationPrompt: "Build an accessible React and Tailwind access invite. Collect a valid email and permission level, with duplicate-address feedback. Use neutral CueKit surface tokens and token-based focus rings in both themes. The host sends invitations, authorizes roles, and supplies validation against its own access list.",
  props: [
    { name: "knownEmails", type: "readonly string[]", description: { zh: "已授权或已邀请的邮箱，大小写不敏感", en: "Emails already invited or authorized, matched case-insensitively" } },
    { name: "onInvite", type: "(email: string, role: InviteRole) => void", description: { zh: "通过本地校验后提交邮箱和权限", en: "Receive a locally validated address and access role" } },
    { name: "disabled", type: "boolean", description: { zh: "禁用输入与提交", en: "Disable fields and submission" } },
    { name: "labels", type: "Partial<AccessInviteLabels>", description: { zh: "表单、权限及重复提示文案", en: "Override form, role, and duplicate labels" } },
  ],
  discovery: {
    category: "workflow",
    useCases: ["共享项目资料", "Invite reviewers"],
    searchTerms: ["共享邀请", "成员权限", "添加协作者", "邮箱邀请", "share invite", "role picker", "access grant", "duplicate invitation"],
    visualTags: ["neutral", "dark-light", "form"],
    interactions: ["input", "select", "submit"],
    caveat: "The host sends invitations, authorizes roles, and supplies validation against its own access list.",
  },
  stageHeight: 310,
};
