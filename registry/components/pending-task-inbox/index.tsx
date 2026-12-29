import * as React from "react";
import { ArrowUpRight, CircleAlert, MessageCircleQuestion, ShieldCheck } from "lucide-react";

export type PendingTaskKind = "question" | "approval" | "retry";
export interface PendingTask {
  id: string;
  kind: PendingTaskKind;
  title: string;
  description?: string;
}
export type InboxLabels = Record<PendingTaskKind | "all" | "filter" | "empty", string>;

export interface PendingTaskInboxProps {
  title: string;
  items: readonly PendingTask[];
  value?: PendingTaskKind | "all";
  defaultValue?: PendingTaskKind | "all";
  onValueChange?: (kind: PendingTaskKind | "all") => void;
  onOpen: (item: PendingTask) => void;
  showFilter?: boolean;
  labels?: Partial<InboxLabels>;
}
const icons = { question: MessageCircleQuestion, approval: ShieldCheck, retry: CircleAlert };

export function PendingTaskInbox({
  title, items, value, defaultValue = "all", onValueChange, onOpen, showFilter = true, labels,
}: PendingTaskInboxProps) {
  const id = React.useId();
  const [internal, setInternal] = React.useState(defaultValue);
  const filter = showFilter ? value ?? internal : "all";
  const visible = filter === "all" ? items : items.filter((item) => item.kind === filter);
  const text = {
    all: "All tasks", question: "Needs input", approval: "Needs approval", retry: "Can retry",
    filter: "Filter by task status", empty: "Nothing waiting here.", ...labels,
  };
  const types = ["all", "question", "approval", "retry"] as const;

  return (
    <section aria-labelledby={id} className="w-full max-w-[400px] min-w-0 rounded-2xl bg-card p-4 text-card-foreground shadow-xs">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h3 id={id} className="min-w-0 break-words text-sm font-semibold">{title}</h3>
        {showFilter && (
          <select value={filter} aria-label={text.filter} onChange={(event) => {
            const next = types.find((type) => type === event.target.value) ?? "all";
            if (value === undefined) setInternal(next);
            onValueChange?.(next);
          }} className="min-h-8 max-w-full rounded-full bg-muted/60 py-1 pl-3 pr-2 text-[13px] focus-visible:ring-2 focus-visible:ring-ring">
            {types.map((type) => <option key={type} value={type}>{text[type]}</option>)}
          </select>
        )}
      </header>
      {visible.length ? (
        <ul className="mt-2.5 space-y-1">
          {visible.map((item) => {
            const Icon = icons[item.kind];
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => onOpen(item)}
                  className="group flex min-h-12 w-full items-center gap-2.5 rounded-xl bg-muted/45 px-2.5 py-2 text-left transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
                >
                  <Icon aria-hidden="true" className={item.kind === "retry" ? "size-4 shrink-0 text-amber-700 dark:text-amber-400" : "size-4 shrink-0 text-muted-foreground"} />
                  <span className="min-w-0 flex-1">
                    <span className="block break-words text-[13px] font-medium">{item.title}</span>
                    <span className="mt-0.5 block break-words text-[11px] leading-snug text-muted-foreground">
                      {text[item.kind]}{item.description && <> · {item.description}</>}
                    </span>
                  </span>
                  <ArrowUpRight aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none" />
                </button>
              </li>
            );
          })}
        </ul>
      ) : <p role="status" className="mt-3 rounded-xl bg-muted/45 px-3 py-4 text-xs text-muted-foreground">{text.empty}</p>}
    </section>
  );
}
