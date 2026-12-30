"use client";

import { useId, useLayoutEffect, useRef } from "react";
import { FileText, RotateCcw, X } from "lucide-react";

export interface IngestFile {
  id: string;
  name: string;
  progress: number;
  status: "waiting" | "uploading" | "ready" | "failed";
  detail?: string;
}

const defaults = { title: "File intake", empty: "No files in the queue", waiting: "Queued", uploading: "Uploading", ready: "Ready", failed: "Failed", retry: "Retry", remove: "Remove" };
export type FileIngestLabels = typeof defaults;

export function FileIngestQueue({ files, onRetry, onRemove, labels }: {
  files: readonly IngestFile[];
  onRetry?: (id: string) => void;
  onRemove?: (id: string) => void;
  labels?: Partial<FileIngestLabels>;
}) {
  const title = useId();
  const heading = useRef<HTMLHeadingElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const pendingFocus = useRef<{ id: string; index: number } | null>(null);

  useLayoutEffect(() => {
    const pending = pendingFocus.current;
    if (!pending || files.some(file => file.id === pending.id)) return;
    pendingFocus.current = null;
    if (document.activeElement !== document.body) return;
    const actions = list.current?.querySelectorAll<HTMLButtonElement>("[data-remove-file]");
    const next = actions?.[Math.min(pending.index, actions.length - 1)] ?? heading.current;
    next?.focus();
  }, [files]);
  const copy = { ...defaults, ...labels };
  const iconButton = "grid size-8 shrink-0 place-items-center rounded-lg hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring";
  return (
    <section aria-labelledby={title} className="w-full min-w-0 rounded-2xl bg-card p-4 text-foreground ring-1 ring-inset ring-foreground/[0.06]">
      <header className="flex items-center justify-between gap-3">
        <h3 ref={heading} tabIndex={-1} id={title} className="text-sm font-semibold">{copy.title}</h3>
        <span className="font-mono text-xs tabular-nums text-muted-foreground">{files.filter(file => file.status === "ready").length}/{files.length}</span>
      </header>
      {!files.length && <p className="mt-4 text-sm text-muted-foreground">{copy.empty}</p>}
      <ul ref={list} className="mt-3 space-y-1.5">
        {files.map((file, index) => {
          const percent = Math.min(100, Math.max(0, Number.isFinite(file.progress) ? file.progress : 0));
          return (
            <li key={file.id} className="flex items-center gap-2 rounded-xl bg-muted/45 p-2">
              <FileText aria-hidden="true" className="ml-1 size-4 shrink-0 text-muted-foreground" />
              <div className="min-w-0 flex-1">
                <p className="break-words text-[13px] font-medium">{file.name}</p>
                <p className="break-words text-xs text-muted-foreground"><span className={file.status === "failed" ? "text-rose-600 dark:text-rose-400" : undefined}>{copy[file.status]}</span>{file.detail && <> · {file.detail}</>}</p>
                {file.status === "uploading" && (
                  <div role="progressbar" aria-label={file.name} aria-valuenow={percent} className="mt-1.5 h-1 overflow-hidden rounded-full bg-muted">
                    <div className="h-full origin-left rounded-full bg-foreground/65 transition-transform duration-200 motion-reduce:transition-none" style={{ transform: `scaleX(${percent / 100})` }} />
                  </div>
                )}
              </div>
              {file.status === "failed" && onRetry && <button type="button" aria-label={`${copy.retry}: ${file.name}`} className={iconButton} onClick={() => onRetry(file.id)}><RotateCcw aria-hidden="true" className="size-4" /></button>}
              {onRemove && <button type="button" aria-label={`${copy.remove}: ${file.name}`} className={iconButton} data-remove-file onClick={event => {
                if (document.activeElement === event.currentTarget) pendingFocus.current = { id: file.id, index };
                onRemove(file.id);
              }}><X aria-hidden="true" className="size-4" /></button>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
