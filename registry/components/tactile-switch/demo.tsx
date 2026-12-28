import * as React from "react";
import { TactileSwitch } from "./index";

export default function TactileSwitchDemo({ compact = false }: { compact?: boolean }) {
  const [thinking, setThinking] = React.useState(true);
  const [webSearch, setWebSearch] = React.useState(false);

  if (compact) {
    return (
      <div className="flex w-full max-w-[380px] flex-col gap-3">
        <TactileSwitch
          checked={thinking}
          onCheckedChange={setThinking}
          label="深度思考模式"
          description="回答前自动拆解推理步骤"
        />
        <TactileSwitch
          checked={webSearch}
          onCheckedChange={setWebSearch}
          label="实时联网检索"
          description="需要时自动补充最新公开资料"
        />
      </div>
    );
  }

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-5 px-4">
      <div className="w-full space-y-3">
        <TactileSwitch
          checked={thinking}
          onCheckedChange={setThinking}
          label="深度思考模式"
          description="按住滑块片刻再松手，感受阻尼拉伸与回弹就位"
        />
        <TactileSwitch
          checked={webSearch}
          onCheckedChange={setWebSearch}
          label="实时联网检索"
          description="受控状态可与表单或设置面板直接联动"
        />
      </div>

      <div className="flex items-center gap-5 rounded-full border border-border bg-card px-5 py-2.5">
        <span className="text-xs text-muted-foreground">三种尺寸</span>
        <TactileSwitch size="sm" defaultChecked />
        <TactileSwitch size="md" defaultChecked />
        <TactileSwitch size="lg" defaultChecked />
        <TactileSwitch size="md" disabled />
      </div>
    </div>
  );
}
