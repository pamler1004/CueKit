import { useState, type ReactNode } from "react";
import { AudioLines, Layers3, ScanSearch, Timer } from "lucide-react";
import { SpotlightFeatureCard } from "./index";

const COPY = {
  zh: {
    skill: {
      title: "Agent 技能",
      badge: "本地",
      description: "从本地技能库匹配当前任务，按需载入执行指令。",
      metric: "静态检索",
    },
    voice: {
      title: "实时语音流",
      badge: "实时",
      description: "边说边转写，自动识别停顿并标注说话人。",
      metric: "首段延迟",
    },
    radiusLabel: "光斑半径",
    radii: ["聚光", "标准", "柔光"],
  },
  en: {
    skill: {
      title: "Agent Skills",
      badge: "Local",
      description: "Matches the task against your local skill library and loads instructions on demand.",
      metric: "Static lookup",
    },
    voice: {
      title: "Voice Stream",
      badge: "Realtime",
      description: "Transcribes as you speak, detects pauses, and labels each speaker.",
      metric: "First-token latency",
    },
    radiusLabel: "Spotlight radius",
    radii: ["Focused", "Standard", "Diffuse"],
  },
} as const;

const RADII = [140, 240, 360] as const;

function Metric({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-1.5">
      {icon}
      <span className="truncate">{label}</span>
      <span className="ml-auto font-mono tabular-nums text-foreground">{value}</span>
    </div>
  );
}

export default function Demo({ compact = false, locale = "zh" }: { compact?: boolean; locale?: "zh" | "en" }) {
  const t = COPY[locale];
  const [size, setSize] = useState(240);

  const skill = (
    <SpotlightFeatureCard
      className={compact ? "w-full max-w-[316px]" : ""}
      title={t.skill.title}
      badge={t.skill.badge}
      icon={<Layers3 size={20} strokeWidth={1.6} />}
      description={t.skill.description}
      spotlightSize={size}
      footer={<Metric icon={<ScanSearch size={14} />} label={t.skill.metric} value="0 ms" />}
    />
  );
  if (compact) return skill;

  return (
    <div className="flex w-full max-w-[640px] flex-col items-center gap-6">
      <div className="grid w-full grid-cols-[repeat(auto-fit,minmax(min(100%,230px),1fr))] gap-3">
        {skill}
        <SpotlightFeatureCard
          title={t.voice.title}
          badge={t.voice.badge}
          icon={<AudioLines size={20} strokeWidth={1.6} />}
          description={t.voice.description}
          spotlightSize={size}
          footer={<Metric icon={<Timer size={14} />} label={t.voice.metric} value="180 ms" />}
        />
      </div>
      <div className="flex flex-wrap justify-center gap-2" role="group" aria-label={t.radiusLabel}>
        {RADII.map((value, i) => (
          <button
            key={value}
            type="button"
            aria-pressed={size === value}
            onClick={() => setSize(value)}
            className="h-8 cursor-pointer rounded-full border border-border/80 bg-card px-3.5 text-[13px] text-foreground transition-[background-color,color,border-color,transform] duration-150 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96] aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background motion-reduce:active:scale-100"
          >
            {t.radii[i]}
          </button>
        ))}
      </div>
    </div>
  );
}
