import * as React from "react";
import { Eye, EyeOff } from "lucide-react";
import type { CueDemoProps } from "../../schema";
import {
  AgentExpressionAvatar,
  type AgentExpression,
  type AvatarShell,
} from "./index";

const EXPRESSIONS: AgentExpression[] = [
  "idle",
  "curious",
  "thinking",
  "listening",
  "sleeping",
];

const SHELLS: AvatarShell[] = ["aperture", "monolith", "visor"];

const COPY = {
  zh: {
    expressions: {
      idle: "待机",
      curious: "好奇",
      thinking: "思考",
      listening: "聆听",
      sleeping: "休眠",
    },
    shells: {
      aperture: "光圈",
      monolith: "方碑",
      visor: "目镜",
    },
    hint: "在画面内移动指针观察视线跟随，点击头像可切换表情。",
    trackingOn: "视线跟随：开",
    trackingOff: "视线跟随：关",
    avatarLabel: "智能体光学头像",
  },
  en: {
    expressions: {
      idle: "Idle",
      curious: "Curious",
      thinking: "Thinking",
      listening: "Listening",
      sleeping: "Sleeping",
    },
    shells: {
      aperture: "Aperture",
      monolith: "Monolith",
      visor: "Visor",
    },
    hint: "Move your pointer across the stage to guide its gaze, or click the avatar to cycle expressions.",
    trackingOn: "Gaze tracking: On",
    trackingOff: "Gaze tracking: Off",
    avatarLabel: "Optical agent avatar",
  },
} as const;

export default function AgentExpressionAvatarDemo({
  compact = false,
  locale = "zh",
}: CueDemoProps) {
  const t = COPY[locale];
  const [expression, setExpression] = React.useState<AgentExpression>("curious");
  const [shell, setShell] = React.useState<AvatarShell>("aperture");
  const [trackPointer, setTrackPointer] = React.useState(true);

  const statusText = `${t.avatarLabel} · ${t.shells[shell]} · ${t.expressions[expression]}`;

  if (compact) {
    return (
      <div className="flex flex-col items-center gap-2.5">
        <AgentExpressionAvatar
          expression={expression}
          onExpressionChange={setExpression}
          shell="aperture"
          size={140}
          trackPointer
          ariaLabel={statusText}
        />
        <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
          {t.expressions[expression]}
        </span>
      </div>
    );
  }

  return (
    <div className="flex w-full max-w-md min-w-0 flex-col items-center gap-4">
      <div className="flex w-full flex-col items-center justify-center gap-2 rounded-2xl border border-border/70 bg-card/65 px-4 py-5 shadow-xs">
        <AgentExpressionAvatar
          expression={expression}
          onExpressionChange={setExpression}
          shell={shell}
          size={144}
          trackPointer={trackPointer}
          ariaLabel={statusText}
        />
        <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
          {t.shells[shell]} · {t.expressions[expression]}
        </span>
      </div>

      <span className="sr-only" role="status">
        {statusText}
      </span>

      <p className="text-center text-[13px] text-muted-foreground motion-reduce:hidden">
        {t.hint}
      </p>

      <div className="flex flex-wrap items-center justify-center gap-2">
        {EXPRESSIONS.map((item) => {
          const active = expression === item;
          return (
            <button
              key={item}
              type="button"
              aria-pressed={active}
              onClick={() => setExpression(item)}
              className={`h-8 cursor-pointer rounded-full border px-3.5 text-[13px] transition-colors focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.96] ${
                active
                  ? "border-foreground bg-foreground font-medium text-background"
                  : "border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              {t.expressions[item]}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        {SHELLS.map((item) => {
          const active = shell === item;
          return (
            <button
              key={item}
              type="button"
              aria-pressed={active}
              onClick={() => setShell(item)}
              className={`h-8 cursor-pointer rounded-full border px-3.5 text-[13px] transition-colors focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.96] ${
                active
                  ? "border-border bg-muted font-medium text-foreground ring-1 ring-inset ring-foreground/15"
                  : "border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              {t.shells[item]}
            </button>
          );
        })}

        <button
          type="button"
          aria-pressed={trackPointer}
          onClick={() => setTrackPointer((prev) => !prev)}
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-[13px] text-foreground transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.96]"
        >
          {trackPointer ? (
            <Eye aria-hidden="true" className="size-3.5" />
          ) : (
            <EyeOff aria-hidden="true" className="size-3.5" />
          )}
          <span>{trackPointer ? t.trackingOn : t.trackingOff}</span>
        </button>
      </div>
    </div>
  );
}
