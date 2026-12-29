import * as React from "react";
import {
  FolderCode,
  ListChecks,
  MessageSquarePlus,
  Pause,
  PenLine,
  Play,
  RotateCcw,
  type LucideIcon,
} from "lucide-react";
import { LiveCursorsStage, type StageAgent, type StageNode } from "./index";

const NODES: StageNode[] = [
  { id: "plan", x: 6, y: 12, width: 38, height: 32 },
  { id: "draft", x: 55, y: 9, width: 39, height: 42 },
  { id: "review", x: 18, y: 58, width: 42, height: 32 },
  { id: "ship", x: 67, y: 60, width: 27, height: 30 },
];

const ICONS: Record<string, LucideIcon> = {
  plan: ListChecks,
  draft: PenLine,
  review: MessageSquarePlus,
  ship: FolderCode,
};

const AGENTS: Array<Omit<StageAgent, "name">> = [
  {
    id: "planner",
    tone: "sky",
    path: [
      { x: 28, y: 36, dwell: 2200, focus: "plan" },
      { x: 70, y: 38, travel: 2400, dwell: 2000, focus: "draft" },
      { x: 84, y: 78, travel: 2000, dwell: 1800, focus: "ship" },
    ],
  },
  {
    id: "reviewer",
    tone: "amber",
    path: [
      { x: 40, y: 80, dwell: 2400, focus: "review" },
      { x: 60, y: 26, travel: 2600, dwell: 1800, focus: "draft" },
      { x: 24, y: 32, travel: 2300, dwell: 2000, focus: "plan" },
    ],
  },
];

const COPY = {
  zh: {
    you: "你",
    agents: ["规划", "审阅"],
    nodes: {
      plan: { title: "任务规划", meta: "3 步" },
      draft: { title: "起草方案", meta: "编辑中" },
      review: { title: "代码审阅", meta: "2 条意见" },
      ship: { title: "发布", meta: "待定" },
    },
    ariaLabel: "多 Agent 协作画布：显示规划与审阅两个 Agent 的实时指针",
    pause: "暂停",
    resume: "继续",
    restart: "重跑",
    speed: "速度",
    hint: "把指针移进画布即可加入协作；键盘聚焦后可用方向键移动（Shift 加速，Esc 隐藏）",
  },
  en: {
    you: "You",
    agents: ["Planner", "Reviewer"],
    nodes: {
      plan: { title: "Task plan", meta: "3 steps" },
      draft: { title: "Draft", meta: "Editing" },
      review: { title: "Code review", meta: "2 notes" },
      ship: { title: "Ship", meta: "Queued" },
    },
    ariaLabel: "Multi-agent collaboration canvas showing live Planner and Reviewer cursors",
    pause: "Pause",
    resume: "Resume",
    restart: "Restart",
    speed: "Speed",
    hint: "Move your pointer into the canvas to join. Focus it and steer with arrow keys (Shift is faster, Esc hides)",
  },
} as const;

const BUTTON =
  "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-[13px] transition-[background-color,border-color,color,transform] duration-150 motion-safe:active:scale-[0.96] focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none";
const BUTTON_IDLE = "border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground";
const BUTTON_ACTIVE = "border-foreground bg-foreground font-medium text-background";

export default function LiveCursorsStageDemo({
  compact = false,
  locale = "zh",
}: {
  compact?: boolean;
  locale?: "zh" | "en";
}) {
  const t = COPY[locale];
  const [paused, setPaused] = React.useState(false);
  const [speed, setSpeed] = React.useState<1 | 1.6>(1);
  const [runId, setRunId] = React.useState(0);

  const agents = React.useMemo<StageAgent[]>(
    () => AGENTS.map((agent, index) => ({ ...agent, name: t.agents[index] })),
    [t],
  );

  const renderNode = (node: StageNode) => {
    const Icon = ICONS[node.id];
    const copy = t.nodes[node.id as keyof typeof t.nodes];
    return (
      <div className="flex h-full flex-col gap-1.5 p-2">
        <div className="flex items-center gap-1.5 text-[11px] font-medium leading-4 text-foreground">
          {Icon && <Icon className="size-3 shrink-0 text-muted-foreground" aria-hidden="true" />}
          <span className="truncate">{copy.title}</span>
          <span className="ml-auto shrink-0 rounded-md bg-muted px-1.5 font-mono text-[10px] leading-4 tabular-nums text-muted-foreground">
            {copy.meta}
          </span>
        </div>
        <div className="space-y-1.5">
          <span className="block h-1 w-[78%] rounded-full bg-muted" />
          <span className="block h-1 w-[52%] rounded-full bg-muted" />
        </div>
      </div>
    );
  };

  const stage = (
    <div className="w-full max-w-[460px]">
      <LiveCursorsStage
        key={runId}
        nodes={NODES}
        agents={agents}
        renderNode={renderNode}
        youName={t.you}
        speed={speed}
        paused={paused}
        ariaLabel={t.ariaLabel}
      />
    </div>
  );

  if (compact) return stage;

  return (
    <div className="flex w-full flex-col items-center gap-5 text-foreground">
      {stage}

      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          aria-pressed={paused}
          onClick={() => setPaused((value) => !value)}
          className={[BUTTON, paused ? BUTTON_ACTIVE : BUTTON_IDLE].join(" ")}
        >
          {paused ? <Play className="size-3.5" aria-hidden="true" /> : <Pause className="size-3.5" aria-hidden="true" />}
          {paused ? t.resume : t.pause}
        </button>
        <button type="button" onClick={() => setRunId((value) => value + 1)} className={[BUTTON, BUTTON_IDLE].join(" ")}>
          <RotateCcw className="size-3.5" aria-hidden="true" />
          {t.restart}
        </button>
        <div
          role="group"
          aria-label={t.speed}
          className="inline-flex rounded-full border border-border bg-card p-0.5"
        >
          {([1, 1.6] as const).map((item) => {
            const active = speed === item;
            return (
              <button
                key={item}
                type="button"
                aria-pressed={active}
                onClick={() => setSpeed(item)}
                className={[
                  "h-8 cursor-pointer rounded-full px-3.5 font-mono text-[13px] tabular-nums transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                  active ? "bg-muted font-medium text-foreground ring-1 ring-inset ring-border/70" : "text-muted-foreground hover:text-foreground",
                ].join(" ")}
              >
                {item}×
              </button>
            );
          })}
        </div>
      </div>

      <p className="max-w-md text-center text-[13px] leading-relaxed text-muted-foreground">{t.hint}</p>
    </div>
  );
}
