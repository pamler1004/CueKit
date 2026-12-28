import { useState } from "react";
import { AudioLines, Layers3, ScanSearch, Timer } from "lucide-react";
import { SpotlightFeatureCard } from "./index";

export default function Demo({ compact = false }: { compact?: boolean }) {
  const [size, setSize] = useState(240);
  const skill = (
    <SpotlightFeatureCard
      className={compact ? "w-full max-w-[316px]" : ""}
      title="Agent Skill" badge="Local" icon={<Layers3 size={20} strokeWidth={1.6} />}
      description="从本地技能库匹配当前任务，按需载入执行指令。"
      spotlightSize={size}
      footer={<div className="flex items-center gap-1.5"><ScanSearch size={14} />静态检索<span className="ml-auto font-mono text-foreground">0 ms</span></div>}
    />
  );
  if (compact) return skill;

  return (
    <div className="flex w-full max-w-[640px] flex-col items-center gap-6">
      <div className="grid w-full grid-cols-[repeat(auto-fit,minmax(min(100%,230px),1fr))] gap-3">
        {skill}
        <SpotlightFeatureCard
          title="Voice Stream" badge="Realtime" icon={<AudioLines size={20} strokeWidth={1.6} />}
          description="实时转写对话，自动识别停顿并标记说话人。"
          spotlightSize={size}
          footer={<div className="flex items-center gap-1.5"><Timer size={14} />首段延迟<span className="ml-auto font-mono text-foreground">180 ms</span></div>}
        />
      </div>
      <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="光斑半径">
        {[140, 240, 360].map((value, i) => (
          <button key={value} type="button" aria-pressed={size === value} onClick={() => setSize(value)}
            className="h-8 cursor-pointer rounded-full border border-border bg-card px-3.5 text-[13px] text-foreground hover:bg-muted aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background">
            {["聚光", "标准", "柔光"][i]}
          </button>
        ))}
      </div>
    </div>
  );
}
