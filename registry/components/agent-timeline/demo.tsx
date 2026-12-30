import { useEffect, useState } from "react";
import { AgentTimeline, type AgentStep, type AgentStepStatus } from "./index";

const COPY = {
  zh: {
    label: "Agent 执行轨迹", plan: "拆解问题", fetch: "检索参考资料", handbook: "检索产品手册",
    notes: "检索发布说明", draft: "整理回答", review: "核对引用",
    statuses: { pending: "待执行", running: "进行中", completed: "已完成", failed: "失败" },
    replay: "重播执行", pause: "暂停", resume: "继续", branches: (count: number) => `${count} 项并行任务`,
  },
  en: {
    label: "Agent execution", plan: "Plan the request", fetch: "Retrieve references", handbook: "Search the handbook",
    notes: "Find release notes", draft: "Draft the response", review: "Verify citations",
    statuses: { pending: "Pending", running: "Running", completed: "Completed", failed: "Failed" },
    replay: "Replay execution", pause: "Pause", resume: "Resume", branches: (count: number) => `${count} parallel tasks`,
  },
};
const PHASE_DURATIONS = [550, 750, 650, 700, 540, 800];
const LAST_PHASE = PHASE_DURATIONS.length;

function statusAt(phase: number, start: number, end: number): AgentStepStatus {
  if (phase < start) return "pending";
  return phase >= end ? "completed" : "running";
}

function makeSteps(copy: (typeof COPY)["zh" | "en"], phase: number): AgentStep[] {
  return [
    { id: "plan", title: copy.plan, status: statusAt(phase, 0, 1), latencyMs: phase >= 1 ? 184 : undefined },
    {
      id: "fetch", title: copy.fetch, status: statusAt(phase, 1, 4), latencyMs: phase >= 4 ? 932 : undefined,
      branches: [
        { id: "handbook", title: copy.handbook, status: statusAt(phase, 1, 2), latencyMs: phase >= 2 ? 478 : undefined },
        { id: "notes", title: copy.notes, status: statusAt(phase, 1, 4), latencyMs: phase >= 4 ? 932 : undefined },
      ],
    },
    { id: "draft", title: copy.draft, status: statusAt(phase, 4, 5), latencyMs: phase >= 5 ? 621 : undefined },
    { id: "review", title: copy.review, status: statusAt(phase, 5, 6), latencyMs: phase >= 6 ? 206 : undefined },
  ];
}

export default function AgentTimelineDemo({
  compact = false,
  locale = "zh",
}: { compact?: boolean; locale?: "zh" | "en" }) {
  const copy = COPY[locale];
  const [phase, setPhase] = useState(2);
  const [playing, setPlaying] = useState(false);
  const [expanded, setExpanded] = useState<readonly string[]>(["fetch"]);
  const done = phase >= LAST_PHASE;

  useEffect(() => {
    if (compact || !playing || done) return;
    const timeout = window.setTimeout(() => setPhase((previous) => previous + 1), PHASE_DURATIONS[phase]);
    return () => window.clearTimeout(timeout);
  }, [compact, done, phase, playing]);

  const props = { label: copy.label, statusLabels: copy.statuses, formatBranchCount: copy.branches };
  if (compact) {
    return (
      <div key="compact" inert className="w-full max-w-[360px]">
        <AgentTimeline {...props} steps={makeSteps(copy, 2).slice(0, 3)} defaultValue={["fetch"]} />
      </div>
    );
  }

  return (
    <div className="flex w-full max-w-[400px] flex-col gap-3 px-3">
      <AgentTimeline {...props} steps={makeSteps(copy, phase)} value={expanded} onValueChange={setExpanded} />
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => { setExpanded(["fetch"]); setPhase(0); setPlaying(true); }} className="h-8 rounded-lg bg-foreground px-3.5 text-[13px] text-background outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card">
          {copy.replay}
        </button>
        <button type="button" disabled={done} onClick={() => setPlaying(!playing)} className="h-8 rounded-lg border border-border bg-card px-3.5 text-[13px] text-foreground outline-none enabled:hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-45">
          {playing && !done ? copy.pause : copy.resume}
        </button>
      </div>
    </div>
  );
}
