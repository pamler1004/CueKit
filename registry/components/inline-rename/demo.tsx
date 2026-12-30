import * as React from "react";
import type { CueDemoProps } from "../../schema";
import { InlineRename } from "./index";

export default function Demo({ locale = "zh", compact = false }: CueDemoProps) {
  const zh = locale === "zh";
  const initial = zh ? "北厅照明研究" : "North Gallery Lighting Study";
  const [name, setName] = React.useState<string>();
  return (
    <div className="w-full max-w-md space-y-2.5">
      <InlineRename value={name ?? initial} onValueChange={setName} labels={zh ? { edit: "重命名", field: "名称", save: "保存名称", cancel: "取消重命名", empty: "请填写名称" } : undefined} />
      {!compact && <div className="flex flex-wrap items-center justify-between gap-2"><p role="status" className="text-xs text-muted-foreground">{name ? (zh ? `已保存为「${name}」` : `Saved as “${name}”`) : (zh ? "点击名称编辑，按 Esc 取消。" : "Select the name to edit it. Press Escape to cancel.")}</p><button type="button" onClick={() => setName(undefined)} className="min-h-8 rounded-full bg-muted px-3.5 text-[13px] focus-visible:ring-2 focus-visible:ring-ring">{zh ? "恢复原标题" : "Restore original"}</button></div>}
    </div>
  );
}
