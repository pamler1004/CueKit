import * as React from "react";
import { StatusDotPicker, type StatusOption } from "./index";

const button = "h-8 cursor-pointer rounded-full border border-border bg-card px-3.5 text-[13px] text-foreground transition duration-150 hover:bg-muted aria-pressed:bg-foreground aria-pressed:text-background focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.96]";

export default function Demo({ compact = false, locale = "zh" }: { compact?: boolean; locale?: "zh" | "en" }) {
  const [status, setStatus] = React.useState("online");
  const [details, setDetails] = React.useState(true);
  const [disabled, setDisabled] = React.useState(false);
  const zh = locale === "zh";
  const options: StatusOption[] = [
    { value: "online", tone: "online", label: zh ? "在线" : "Available", description: zh ? "随时可以联系我" : "Open to messages" },
    { value: "away", tone: "away", label: zh ? "暂时离开" : "Away", description: zh ? "稍后回来" : "Back in a bit" },
    { value: "busy", tone: "busy", label: zh ? "请勿打扰" : "Do not disturb", description: zh ? "专注中，稍后回复" : "Focusing, replies may take longer" },
    { value: "offline", tone: "offline", label: zh ? "离线" : "Offline", description: zh ? "下次上线时回复" : "Will reply when back online" },
  ];
  const picker = (
    <StatusDotPicker
      options={details ? options : options.map((item) => ({ ...item, description: undefined }))}
      value={status} onValueChange={setStatus} disabled={disabled}
      ariaLabel={zh ? "在线状态" : "Presence"}
    />
  );
  if (compact) return <div inert>{picker}</div>;
  return (
    <div className="flex flex-col items-center gap-6">
      {picker}
      <div className="flex flex-wrap justify-center gap-2">
        <button type="button" className={button} aria-pressed={details} onClick={() => setDetails(!details)}>{zh ? "显示说明" : "Descriptions"}</button>
        <button type="button" className={button} aria-pressed={disabled} onClick={() => setDisabled(!disabled)}>{zh ? "禁用" : "Disabled"}</button>
        <button type="button" className={button} onClick={() => { setStatus("online"); setDetails(true); setDisabled(false); }}>{zh ? "重置" : "Reset"}</button>
      </div>
    </div>
  );
}
