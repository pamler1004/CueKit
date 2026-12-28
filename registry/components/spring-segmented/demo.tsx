import * as React from "react";
import { Brain, Sparkles, Zap } from "lucide-react";
import { SpringSegmented, type SegmentedOption } from "./index";

const EFFORT_OPTIONS: SegmentedOption[] = [
  { value: "fast", label: "极速", icon: <Zap className="size-3.5" /> },
  { value: "reason", label: "深度推理", icon: <Brain className="size-3.5" />, badge: "3.2s" },
  { value: "max", label: "专家模式", icon: <Sparkles className="size-3.5" /> },
];

const VIEW_OPTIONS: SegmentedOption[] = [
  { value: "preview", label: "预览", badge: 10 },
  { value: "code", label: "源码" },
  { value: "diff", label: "变更", badge: "+42" },
];

export default function SpringSegmentedDemo({ compact = false }: { compact?: boolean }) {
  const [effort, setEffort] = React.useState("reason");
  const [view, setView] = React.useState("preview");

  if (compact) {
    return (
      <div className="flex flex-col items-center gap-3.5">
        <SpringSegmented options={EFFORT_OPTIONS} value={effort} onValueChange={setEffort} />
        <SpringSegmented options={VIEW_OPTIONS} value={view} onValueChange={setView} size="sm" />
      </div>
    );
  }

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-5 px-4">
      <SpringSegmented options={EFFORT_OPTIONS} value={effort} onValueChange={setEffort} />
      <SpringSegmented
        options={VIEW_OPTIONS}
        value={view}
        onValueChange={setView}
        size="sm"
        fullWidth
      />
      <p className="text-[13px] text-muted-foreground">
        当前档位：<span className="font-mono text-foreground">{effort}</span> · 视图：
        <span className="font-mono text-foreground">{view}</span>（支持键盘左右方向键切换）
      </p>
    </div>
  );
}
