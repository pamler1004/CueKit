import { AlertCircle, Check, LoaderCircle, RotateCcw } from "lucide-react";

export type RunRecoveryState = "failed" | "resuming" | "recovered";

export interface RunRecoveryCardProps {
  title: string;
  message: string;
  state: RunRecoveryState;
  checkpoint?: { name: string; completed: number; total: number };
  onResume?: () => void;
  onRestart?: () => void;
  labels?: Partial<RunRecoveryLabels>;
}

const defaultLabels = {
  failed: "Run interrupted",
  resuming: "Resuming",
  recovered: "Run resumed",
  checkpoint: "Last checkpoint",
  resume: "Resume from checkpoint",
  restart: "Start over",
};

export type RunRecoveryLabels = typeof defaultLabels;

export function RunRecoveryCard({
  title, message, state, checkpoint, onResume, onRestart, labels,
}: RunRecoveryCardProps) {
  const text = { ...defaultLabels, ...labels };
  const Icon = state === "failed" ? AlertCircle : state === "resuming" ? LoaderCircle : Check;
  const canResume = Boolean(checkpoint && onResume);
  const busy = state === "resuming";
  const total = Math.max(0, Math.floor(checkpoint?.total ?? 0));
  const completed = Math.max(0, Math.min(total, Math.floor(checkpoint?.completed ?? 0)));
  const actionClass = "inline-flex min-h-8 items-center justify-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium transition-transform active:scale-[0.96] focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none motion-reduce:active:scale-100 aria-disabled:opacity-60";

  return (
    <section aria-label={title} className="w-full max-w-[390px] min-w-0 rounded-2xl bg-card p-4 text-card-foreground shadow-xs">
      <div className="flex items-start gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-muted">
          <Icon aria-hidden="true" className={
            state === "failed" ? "size-4 text-amber-600 dark:text-amber-400"
              : busy ? "size-4 text-muted-foreground motion-safe:animate-spin"
              : "size-4 text-emerald-600 dark:text-emerald-400"
          } />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
            <h3 className="break-words text-sm font-semibold">{title}</h3>
            <span role="status" className="text-xs text-muted-foreground">{text[state]}</span>
          </div>
          <p className="mt-1 break-words text-xs leading-relaxed text-muted-foreground">{message}</p>
        </div>
      </div>

      {checkpoint && (
        <div className="mt-3 rounded-xl bg-muted/60 px-3 py-2.5">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] text-muted-foreground">{text.checkpoint}</p>
              <p className="break-words text-xs font-medium">{checkpoint.name}</p>
            </div>
            <span className="shrink-0 font-mono text-xs tabular-nums text-muted-foreground">{completed}/{total}</span>
          </div>
          {total > 0 && (
            <div
              role="progressbar"
              aria-label={text.checkpoint}
              aria-valuemin={0}
              aria-valuemax={total}
              aria-valuenow={completed}
              className="mt-2 h-1 overflow-hidden rounded-full bg-foreground/10"
            >
              <div
                className="h-full rounded-full bg-foreground/65 transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
                style={{ width: `${(completed / total) * 100}%` }}
              />
            </div>
          )}
        </div>
      )}

      {(onRestart || canResume) && (
        <div className="mt-3 flex min-h-8 flex-wrap items-center justify-end gap-2">
          {onRestart && (
            <button type="button" aria-disabled={state !== "failed"} onClick={() => state === "failed" && onRestart()} className={`${actionClass} bg-muted/55 text-foreground hover:bg-muted`}>
              <RotateCcw aria-hidden="true" className="size-3.5" />
              {text.restart}
            </button>
          )}
          {canResume && (
            <button type="button" aria-disabled={state !== "failed"} onClick={() => state === "failed" && onResume?.()} className={`${actionClass} bg-foreground text-background`}>
              {text.resume}
            </button>
          )}
        </div>
      )}
    </section>
  );
}
