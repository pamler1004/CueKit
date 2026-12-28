import * as React from "react";
import { MagneticCommandDock } from "./index";

export default function MagneticCommandDockDemo({ compact = false }: { compact?: boolean }) {
  const [activeId, setActiveId] = React.useState("reason");
  const [notice, setNotice] = React.useState("将鼠标在图标间缓缓划过，体验连续高斯磁性放大");

  if (compact) {
    return (
      <div className="flex items-center justify-center pt-5">
        <MagneticCommandDock activeId="reason" />
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-6 px-4 pt-6">
      <MagneticCommandDock
        activeId={activeId}
        onSelect={(item) => {
          setActiveId(item.id);
          setNotice(`已触发指令：${item.label}${item.shortcut ? ` (${item.shortcut})` : ""}`);
        }}
      />
      <p className="text-[13px] text-muted-foreground">{notice}</p>
    </div>
  );
}
