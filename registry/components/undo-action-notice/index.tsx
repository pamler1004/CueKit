import * as React from "react";
import { Check, Undo2 } from "lucide-react";

export type UndoNoticeLabels = { undo: string; secondsLeft: (seconds: number) => string };

export interface UndoActionNoticeProps {
  message: string;
  deadline: number;
  onUndo: () => void;
  onExpire?: () => void;
  showCountdown?: boolean;
  labels?: Partial<UndoNoticeLabels>;
}

export function UndoActionNotice({ message, deadline, onUndo, onExpire, showCountdown = true, labels }: UndoActionNoticeProps) {
  const [now, setNow] = React.useState(Date.now);
  const [undone, setUndone] = React.useState<number>();
  const settled = React.useRef<number | undefined>(undefined);
  const text = { undo: "Undo", secondsLeft: (seconds: number) => `${seconds}s`, ...labels };

  React.useEffect(() => {
    if (!Number.isFinite(deadline) || undone === deadline) return;

    let timer: ReturnType<typeof setTimeout> | undefined;
    function tick() {
      const current = Date.now();
      setNow(current);
      if (current >= deadline) {
        if (settled.current !== deadline) {
          settled.current = deadline;
          onExpire?.();
        }
        return;
      }
      const remaining = deadline - current;
      timer = setTimeout(tick, (showCountdown ? remaining % 1000 || 1000 : remaining) + 5);
    }

    tick();
    return () => clearTimeout(timer);
  }, [deadline, onExpire, showCountdown, undone]);

  function undo() {
    if (Date.now() >= deadline || settled.current === deadline) return;
    settled.current = deadline;
    setUndone(deadline);
    onUndo();
  }

  if (!Number.isFinite(deadline) || deadline <= now || undone === deadline) return null;

  return (
    <div className="flex w-full max-w-[420px] min-w-0 flex-wrap items-center justify-between gap-2 rounded-2xl bg-card p-3 text-card-foreground shadow-xs">
      <p role="status" className="flex min-w-0 flex-1 items-center gap-2 break-words text-[13px] leading-relaxed">
        <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-muted">
          <Check aria-hidden="true" className="size-4 text-emerald-700 dark:text-emerald-400" />
        </span>
        <span className="min-w-0">{message}</span>
      </p>
      <div className="flex shrink-0 items-center gap-2">
        {showCountdown && (
          <span aria-hidden="true" className="min-w-6 text-center font-mono text-[11px] tabular-nums text-muted-foreground">
            {text.secondsLeft(Math.ceil((deadline - now) / 1000))}
          </span>
        )}
        <button
          type="button"
          onClick={undo}
          className="inline-flex min-h-8 items-center gap-1.5 rounded-full bg-muted px-3.5 text-[13px] font-medium transition-transform active:scale-[0.96] focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none motion-reduce:active:scale-100"
        >
          <Undo2 aria-hidden="true" className="size-3.5" /> {text.undo}
        </button>
      </div>
    </div>
  );
}
