import * as React from "react";
import type { CueDemoProps } from "../../schema";
import { AccessInvite, type InviteRole } from "./index";

export default function Demo({ locale = "zh", compact = false }: CueDemoProps) {
  const zh = locale === "zh";
  const [invites, setInvites] = React.useState<{ email: string; role: InviteRole }[]>([]);
  const roles = zh ? { view: "可查看", comment: "可评论", edit: "可编辑" } : { view: "Can view", comment: "Can comment", edit: "Can edit" };
  return (
    <div className="w-full max-w-md space-y-2">
      <AccessInvite knownEmails={["mei@example.com", ...invites.map(invite => invite.email)]} onInvite={(email, role) => setInvites(current => [...current, { email, role }])}
        labels={zh ? { title: "邀请展览项目协作者", email: "邮箱地址", access: "权限", invite: "邀请", duplicate: "此邮箱已有访问权限", ...roles } : { title: "Invite to the exhibition project" }} />
      {!compact && <div aria-live="polite" className="space-y-1 text-xs">
        {invites.length === 0 ? <p className="text-muted-foreground">{zh ? "mei@example.com 已有权限。试玩仅记录邀请，不发送邮件。" : "mei@example.com already has access. The demo records invitations locally."}</p>
          : <ul>{invites.map(({ email, role }) => <li key={email} className="flex flex-wrap justify-between gap-x-2 rounded-lg bg-muted/50 px-2.5 py-1.5"><span className="break-all">{email}</span><span className="text-muted-foreground">{roles[role]}</span></li>)}</ul>}
      </div>}
    </div>
  );
}
