import * as React from "react";
import { ArrowUpRight, Check, ChevronLeft, ChevronRight, Flag, X } from "lucide-react";

export interface CitationClaim {
  id: string;
  claim: string;
  source?: { title: string; quote: string };
}
export type CitationDecision = "supported" | "review" | "invalid";
export type CitationDecisions = Readonly<Partial<Record<string, CitationDecision>>>;
export type CitationReviewLabels = Record<CitationDecision | "previous" | "next" | "source" | "noSource" | "empty" | "reviewed", string>;

export interface CitationReviewStripProps {
  title: string;
  claims: readonly CitationClaim[];
  value?: CitationDecisions;
  defaultValue?: CitationDecisions;
  onValueChange?: (value: CitationDecisions) => void;
  onOpenSource?: (claim: CitationClaim) => void;
  labels?: Partial<CitationReviewLabels>;
}
const actions = [
  { id: "supported", Icon: Check },
  { id: "review", Icon: Flag },
  { id: "invalid", Icon: X },
] as const;
const arrow = "grid size-8 shrink-0 place-items-center rounded-full bg-muted/55 text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-disabled:opacity-35";

export function CitationReviewStrip({
  title, claims, value, defaultValue = {}, onValueChange, onOpenSource, labels,
}: CitationReviewStripProps) {
  const id = React.useId();
  const [internal, setInternal] = React.useState(defaultValue);
  const [active, setActive] = React.useState<string>();
  const decisions = value ?? internal;
  const index = Math.max(0, claims.findIndex((claim) => claim.id === active));
  const current = claims[index];
  const reviewed = claims.reduce((count, claim) => count + Number(Boolean(decisions[claim.id])), 0);
  const text = {
    supported: "Supported", review: "Check later", invalid: "Invalid", previous: "Previous claim", next: "Next claim",
    source: "Open source", noSource: "No source excerpt available.", empty: "No claims to review.", reviewed: "Reviewed", ...labels,
  };
  const position = `${index + 1}/${claims.length}`;

  function decide(decision: CitationDecision) {
    if (!current) return;
    const next = { ...decisions, [current.id]: decisions[current.id] === decision ? undefined : decision };
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
  }

  return (
    <section aria-labelledby={id} className="w-full max-w-[480px] min-w-0 rounded-2xl bg-card p-4 text-card-foreground shadow-xs">
      <header className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 id={id} className="break-words text-sm font-semibold">{title}</h3>
        <p role="status" className="text-[11px] text-muted-foreground">
          {text.reviewed} <span className="font-mono tabular-nums">{reviewed}/{claims.length}</span>
        </p>
      </header>
      {current ? (
        <>
          <div aria-live="polite" className="mt-2.5 rounded-xl bg-muted/55 px-3 py-2.5">
            <p className="break-words text-[13px] font-medium leading-relaxed">{current.claim}</p>
            {current.source ? (
              <figure className="mt-2">
                <blockquote className="break-words text-xs leading-relaxed text-muted-foreground">“{current.source.quote}”</blockquote>
                <figcaption className="mt-1 flex flex-wrap items-center gap-1 break-words font-mono text-[11px] text-muted-foreground">
                  {current.source.title}
                  {onOpenSource && <button type="button" aria-label={text.source} onClick={() => onOpenSource(current)} className="grid size-7 place-items-center rounded-md hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"><ArrowUpRight className="size-3.5" /></button>}
                </figcaption>
              </figure>
            ) : <p className="mt-1 text-xs text-muted-foreground">{text.noSource}</p>}
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button type="button" aria-label={text.previous} aria-disabled={index === 0} onClick={() => index > 0 && setActive(claims[index - 1].id)} className={arrow}><ChevronLeft aria-hidden="true" className="size-4" /></button>
              <span className="font-mono text-xs tabular-nums text-muted-foreground">{position}</span>
              <button type="button" aria-label={text.next} aria-disabled={index === claims.length - 1} onClick={() => index < claims.length - 1 && setActive(claims[index + 1].id)} className={arrow}><ChevronRight aria-hidden="true" className="size-4" /></button>
            </div>
            <div className="flex flex-wrap gap-1">
              {actions.map(({ id: decision, Icon }) => (
                <button
                  key={decision}
                  type="button"
                  aria-pressed={decisions[current.id] === decision}
                  disabled={decision === "supported" && !current.source}
                  onClick={() => decide(decision)}
                  className="inline-flex min-h-8 items-center gap-1.5 rounded-full bg-muted/50 px-3.5 text-[13px] transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-foreground/12 aria-pressed:font-semibold disabled:opacity-35 motion-reduce:transition-none"
                >
                  <Icon aria-hidden="true" className="size-3.5 shrink-0" /> {text[decision]}
                </button>
              ))}
            </div>
          </div>
        </>
      ) : <p className="mt-3 rounded-xl bg-muted/45 px-3 py-4 text-xs text-muted-foreground">{text.empty}</p>}
    </section>
  );
}
