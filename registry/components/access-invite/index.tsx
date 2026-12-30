"use client";

import * as React from "react";
import { UserPlus } from "lucide-react";

const defaults = { title: "Invite collaborator", email: "Email address", access: "Access level", view: "Can view", comment: "Can comment", edit: "Can edit", invite: "Invite", duplicate: "This address already has access" };
export type AccessInviteLabels = typeof defaults;

export type InviteRole = "view" | "comment" | "edit";

export function AccessInvite({ knownEmails = [], onInvite, disabled = false, labels }: {
  knownEmails?: readonly string[];
  onInvite: (email: string, role: InviteRole) => void;
  disabled?: boolean;
  labels?: Partial<AccessInviteLabels>;
}) {
  const [email, setEmail] = React.useState("");
  const [role, setRole] = React.useState<InviteRole>("view");
  const [duplicate, setDuplicate] = React.useState(false);
  const errorId = React.useId();
  const emailField = React.useRef<HTMLInputElement>(null);
  const text = { ...defaults, ...labels };
  const field = "min-h-9 w-full min-w-0 rounded-lg bg-muted/65 px-2.5 text-[13px] focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50";
  const roles: InviteRole[] = ["view", "comment", "edit"];

  return (
    <form className="@container w-full min-w-0 space-y-3 rounded-2xl bg-card p-4 text-foreground ring-1 ring-inset ring-foreground/[0.06]" onSubmit={event => {
      event.preventDefault();
      if (disabled) return;
      const address = email.trim();
      if (knownEmails.some(known => known.trim().toLowerCase() === address.toLowerCase())) {
        setDuplicate(true);
        emailField.current?.focus();
        return;
      }
      onInvite(address, role);
      setEmail("");
      emailField.current?.focus();
    }}>
      <h3 className="flex items-center gap-2 text-sm font-semibold"><UserPlus aria-hidden="true" className="size-4" />{text.title}</h3>
      <div className="grid grid-cols-1 gap-2 @min-[340px]:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <label className="grid gap-1 text-xs text-muted-foreground">{text.email}
          <input ref={emailField} type="email" required autoComplete="email" value={email} disabled={disabled} onChange={event => { setEmail(event.target.value); setDuplicate(false); }} aria-invalid={duplicate || undefined} aria-describedby={duplicate ? errorId : undefined} className={`${field} text-foreground`} />
        </label>
        <label className="grid gap-1 text-xs text-muted-foreground">{text.access}
          <select value={role} disabled={disabled} onChange={event => setRole(event.target.value as InviteRole)} className={`${field} text-foreground`}>{roles.map(option => <option key={option} value={option}>{text[option]}</option>)}</select>
        </label>
      </div>
      {duplicate && <p role="alert" id={errorId} className="text-xs text-rose-600 dark:text-rose-400">{text.duplicate}</p>}
      <button type="submit" disabled={disabled} className="min-h-8 rounded-full bg-foreground px-3.5 text-[13px] font-medium text-background focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 motion-safe:active:scale-[0.96]">{text.invite}</button>
    </form>
  );
}
