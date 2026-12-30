import type { CueDemoProps } from "../../schema";
import { DataRedactionToggle } from "./index";

export default function Demo({ locale = "zh", compact = false }: CueDemoProps) {
  const zh = locale === "zh";
  return (
    <div className="w-full max-w-md space-y-2.5">
      <DataRedactionToggle label={zh ? "送审联系人邮箱（示例）" : "Review contact email (example)"} value="gallery-review@example.com" labels={zh ? { show: "显示邮箱", hide: "隐藏邮箱", hidden: "邮箱已隐藏" } : undefined} />
      {!compact && <p className="text-xs text-muted-foreground">{zh ? "显示后可按 Esc 隐藏。这里用的是示例邮箱。" : "Press Escape to hide the sample email again."}</p>}
    </div>
  );
}
