import * as React from "react";
import { RotateCw } from "lucide-react";
import type { CueDemoProps } from "../../schema";
import { FocalDotField, type FocalFieldState } from "./index";

const STATES: FocalFieldState[] = ["generating", "refining", "complete"];

const COPY = {
  zh: {
    states: {
      generating: "采样生成",
      refining: "细节精修",
      complete: "显影完成",
    },
    meta: {
      generating: "18×18 · 步 14/28",
      refining: "18×18 · 步 25/28",
      complete: "18×18 · 1.8s",
    },
    hint: "在点阵上方悬停或拖拽，可实时牵引双焦点引力场。",
    replay: "模拟完整显影",
    ariaLabel: "双焦点点阵生成场",
  },
  en: {
    states: {
      generating: "Generating",
      refining: "Refining",
      complete: "Complete",
    },
    meta: {
      generating: "18×18 · 14/28",
      refining: "18×18 · 25/28",
      complete: "18×18 · 1.8s",
    },
    hint: "Hover or drag across the matrix to bend the dual gravitational field.",
    replay: "Simulate run",
    ariaLabel: "Dual focal dot matrix field",
  },
} as const;

export default function FocalDotFieldDemo({
  compact = false,
  locale = "zh",
}: CueDemoProps) {
  const t = COPY[locale];
  const [state, setState] = React.useState<FocalFieldState>("generating");
  const [progress, setProgress] = React.useState<number>(62);
  const timersRef = React.useRef<number[]>([]);

  const clearTimers = React.useCallback(() => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
  }, []);

  React.useEffect(() => clearTimers, [clearTimers]);

  const handleSelectState = (next: FocalFieldState) => {
    clearTimers();
    setState(next);
    setProgress(next === "generating" ? 58 : next === "refining" ? 88 : 100);
  };

  const handleSimulate = () => {
    clearTimers();
    setState("generating");
    setProgress(24);
    timersRef.current.push(
      window.setTimeout(() => setProgress(56), 550),
      window.setTimeout(() => {
        setState("refining");
        setProgress(84);
      }, 1250),
      window.setTimeout(() => {
        setState("complete");
        setProgress(100);
      }, 2350),
    );
  };

  if (compact) {
    return (
      <FocalDotField
        state="generating"
        label={t.states.generating}
        meta={t.meta.generating}
        progress={62}
        ariaLabel={t.ariaLabel}
        className="max-w-[236px]"
      />
    );
  }

  return (
    <div className="flex w-full max-w-md min-w-0 flex-col items-center gap-4">
      <FocalDotField
        state={state}
        label={t.states[state]}
        meta={t.meta[state]}
        progress={progress}
        ariaLabel={t.ariaLabel}
      />

      <p className="text-center text-[13px] text-muted-foreground motion-reduce:hidden">
        {t.hint}
      </p>

      <div className="flex flex-wrap items-center justify-center gap-2">
        {STATES.map((item) => {
          const active = state === item;
          return (
            <button
              key={item}
              type="button"
              aria-pressed={active}
              onClick={() => handleSelectState(item)}
              className={`h-8 cursor-pointer rounded-full border px-3.5 text-[13px] transition-colors focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.96] ${
                active
                  ? "border-foreground bg-foreground font-medium text-background"
                  : "border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              {t.states[item]}
            </button>
          );
        })}

        <button
          type="button"
          onClick={handleSimulate}
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-[13px] text-foreground transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.96]"
        >
          <RotateCw aria-hidden="true" className="size-3.5" />
          <span>{t.replay}</span>
        </button>
      </div>
    </div>
  );
}
