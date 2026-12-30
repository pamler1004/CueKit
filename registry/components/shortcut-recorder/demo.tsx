import type { CueDemoProps } from "../../schema";
import { ShortcutRecorder } from "./index";

export default function Demo({ locale = "zh", compact = false }: CueDemoProps) {
  const zh = locale === "zh";
  return (
    <div className="w-full max-w-md space-y-2">
      <ShortcutRecorder defaultValue={{ code: "KeyJ", key: "J", modifiers: ["Alt", "Shift"] }} labels={zh ? { label: "跳转到待审项目", record: "录制快捷键", listening: "按下组合键，或按 Esc 取消", empty: "未分配", clear: "清除快捷键", invalid: "请使用 Ctrl、Alt 或 Meta 加上主键" } : { label: "Jump to pending reviews" }} />
      {!compact && <p className="text-xs text-muted-foreground">{zh ? "组合键只保存在当前试玩，点击键帽即可重新录制。" : "This shortcut stays in the demo. Select the keycaps to record a new one."}</p>}
    </div>
  );
}
