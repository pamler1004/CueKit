import * as React from "react";
import type { CueDemoProps } from "../../schema";
import { PresenceRoster } from "./index";

export default function Demo({ locale = "zh", compact = false }: CueDemoProps) {
  const zh = locale === "zh";
  const [online, setOnline] = React.useState(false);
  return (
    <div className="w-full max-w-md space-y-2.5">
      <PresenceRoster defaultOpen members={[
        { id: "mei", name: zh ? "梅 · 策展" : "Mei · Curation", initials: "M", status: "online" },
        { id: "sam", name: zh ? "Sam · 摄影" : "Sam · Photography", initials: "S", status: online ? "online" : "away" },
        { id: "li", name: zh ? "李 · 印刷" : "Li · Print", initials: "L", status: "offline" },
      ]} labels={zh ? { title: "工作区协作者", online: "在线", away: "暂离", offline: "离线", empty: "还没有协作者" } : { title: "Workspace collaborators" }} />
      {!compact && <button type="button" aria-pressed={online} onClick={() => setOnline(current => !current)} className="min-h-8 rounded-full bg-muted px-3.5 text-[13px] focus-visible:ring-2 focus-visible:ring-ring">{zh ? (online ? "模拟 Sam 暂离" : "模拟 Sam 上线") : (online ? "Simulate Sam away" : "Simulate Sam online")}</button>}
    </div>
  );
}
