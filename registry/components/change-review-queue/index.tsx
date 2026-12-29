import * as React from "react";
import { Check, ChevronLeft, ChevronRight, Minus } from "lucide-react";

export interface ReviewChange {
  id: string;
  title: string;
  path: string;
  summary: string;
}

export type ReviewDecisions = Readonly<Partial<Record<string, "accepted" | "dismissed">>>;

export interface ChangeReviewQueueProps {
  title: string;
  changes: readonly ReviewChange[];
  value?: ReviewDecisions;
  defaultValue?: ReviewDecisions;
  onValueChange?: (decisions: ReviewDecisions) => void;
  onApply?: (acceptedIds: string[]) => void;
  labels?: Partial<ReviewQueueLabels>;
}

const defaultLabels = {
  empty: "No changes to review",
  previous: "Previous change",
  next: "Next change",
  accept: "Accept",
  dismiss: "Skip",
  apply: "Apply accepted",
  reviewed: "Reviewed",
};

export type ReviewQueueLabels = typeof defaultLabels;
const buttonClass = "inline-flex min-h-8 items-center justify-center gap-1.5 rounded-full text-[13px] font-medium transition-[transform,background-color] active:scale-[0.96] focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none motion-reduce:active:scale-100 disabled:opacity-45";

export function ChangeReviewQueue({
  title, changes, value, defaultValue = {}, onValueChange, onApply, labels,
}: ChangeReviewQueueProps) {
  const headingId = React.useId();
  const [internal, setInternal] = React.useState(defaultValue);
  const [activeId, setActiveId] = React.useState<string>();
  const decisions = value ?? internal;
  const index = Math.max(0, changes.findIndex(({ id }) => id === activeId));
  const current = changes[index];
  const text = { ...defaultLabels, ...labels };
  const reviewed = changes.filter(({ id }) => decisions[id]).length;
  const accepted = changes.filter(({ id }) => decisions[id] === "accepted").map(({ id }) => id);

  function decide(decision: "accepted" | "dismissed") {
    if (!current) return;
    const next = { ...decisions, [current.id]: decisions[current.id] === decision ? undefined : decision };
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
  }

  return (
    <section aria-labelledby={headingId} className="w-full max-w-[390px] min-w-0 rounded-2xl bg-card p-4 text-card-foreground shadow-xs">
      <header className="flex items-center justify-between gap-2">
        <h3 id={headingId} className="min-w-0 break-words text-sm font-semibold">{title}</h3>
        <p aria-live="polite" className="shrink-0 text-[11px] text-muted-foreground">
          {text.reviewed} <span className="font-mono tabular-nums">{reviewed}/{changes.length}</span>
        </p>
      </header>
      {current ? (
        <>
          <div className="mt-3 rounded-xl bg-muted/60 px-3 py-2.5" aria-live="polite">
            <p className="break-all font-mono text-[11px] text-muted-foreground">{current.path}</p>
            <p className="mt-1 break-words text-[13px] font-medium">{current.title}</p>
            <p className="mt-1 break-words text-xs leading-relaxed text-muted-foreground">{current.summary}</p>
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              <button type="button" aria-label={text.previous} disabled={index === 0} onClick={() => setActiveId(changes[index - 1]?.id)} className={`${buttonClass} size-8 shrink-0 bg-muted/50 hover:bg-muted`}>
                <ChevronLeft aria-hidden="true" className="size-4" />
              </button>
              <span className="px-1 font-mono text-xs tabular-nums text-muted-foreground">{index + 1}/{changes.length}</span>
              <button type="button" aria-label={text.next} disabled={index >= changes.length - 1} onClick={() => setActiveId(changes[index + 1]?.id)} className={`${buttonClass} size-8 shrink-0 bg-muted/50 hover:bg-muted`}>
                <ChevronRight aria-hidden="true" className="size-4" />
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button type="button" aria-pressed={decisions[current.id] === "dismissed"} onClick={() => decide("dismissed")} className={`${buttonClass} bg-muted/55 px-3.5 hover:bg-muted aria-pressed:bg-foreground/12`}>
                <Minus aria-hidden="true" className="size-3.5" /> {text.dismiss}
              </button>
              <button type="button" aria-pressed={decisions[current.id] === "accepted"} onClick={() => decide("accepted")} className={`${buttonClass} bg-muted/55 px-3.5 hover:bg-muted aria-pressed:bg-foreground aria-pressed:text-background`}>
                <Check aria-hidden="true" className="size-3.5" /> {text.accept}
              </button>
            </div>
          </div>
          {onApply && (
            <div className="mt-3 flex justify-end">
              <button type="button" disabled={accepted.length === 0} onClick={() => onApply(accepted)} className={`${buttonClass} bg-foreground px-3.5 text-background`}>
                {text.apply} <span className="font-mono text-xs tabular-nums">{accepted.length}</span>
              </button>
            </div>
          )}
        </>
      ) : <p className="mt-3 rounded-xl bg-muted/50 px-3 py-4 text-sm text-muted-foreground">{text.empty}</p>}
    </section>
  );
}
