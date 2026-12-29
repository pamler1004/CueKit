import * as React from "react";
import { ArrowUpRight, Download, FileCode2, FileText, Image } from "lucide-react";

export interface Artifact {
  id: string;
  name: string;
  kind: "document" | "image" | "code";
  detail?: string;
}

export interface ArtifactTrayProps {
  title: string;
  items: readonly Artifact[];
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (id: string) => void;
  onOpen?: (item: Artifact) => void;
  onDownload?: (item: Artifact) => void;
  labels?: Partial<ArtifactTrayLabels>;
}

const defaultLabels = {
  empty: "No artifacts yet",
  open: "Open",
  download: "Download",
};

export type ArtifactTrayLabels = typeof defaultLabels;
const icons = { document: FileText, image: Image, code: FileCode2 };

export function ArtifactTray({
  title, items, value, defaultValue, onValueChange, onOpen, onDownload, labels,
}: ArtifactTrayProps) {
  const name = React.useId();
  const [internal, setInternal] = React.useState(defaultValue);
  const selectedId = value === undefined ? internal : value;
  const selected = items.find((item) => item.id === selectedId) ??
    (value === undefined && selectedId !== null ? items[0] : undefined);
  const text = { ...defaultLabels, ...labels };
  const actionClass = "inline-flex min-h-8 items-center justify-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium transition-transform active:scale-[0.96] focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none motion-reduce:active:scale-100";

  return (
    <section aria-labelledby={`${name}-title`} className="w-full max-w-[390px] min-w-0 rounded-2xl bg-card p-4 text-card-foreground shadow-xs">
      <div className="flex items-center justify-between gap-3">
        <h3 id={`${name}-title`} className="min-w-0 break-words text-sm font-semibold">{title}</h3>
        <span className="font-mono text-xs tabular-nums text-muted-foreground">{items.length}</span>
      </div>
      {items.length ? (
        <fieldset className="mt-3 min-w-0 space-y-1">
          <legend className="sr-only">{title}</legend>
          {items.map((item) => {
            const active = selected?.id === item.id;
            const Icon = icons[item.kind];
            return (
              <label key={item.id} className={`flex min-h-9 cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-1.5 text-sm transition-colors focus-within:ring-2 focus-within:ring-ring motion-reduce:transition-none ${active ? "bg-muted" : "hover:bg-muted/55"}`}>
                <input
                  type="radio"
                  name={name}
                  checked={active}
                  onChange={() => {
                    if (value === undefined) setInternal(item.id);
                    onValueChange?.(item.id);
                  }}
                  className="sr-only"
                />
                <Icon aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
                <span className="min-w-0 flex-1 break-all text-[13px]">{item.name}</span>
                {item.detail && <span className="shrink-0 font-mono text-[11px] tabular-nums text-muted-foreground">{item.detail}</span>}
              </label>
            );
          })}
        </fieldset>
      ) : <p className="mt-3 rounded-xl bg-muted/50 px-3 py-4 text-sm text-muted-foreground">{text.empty}</p>}
      {selected && (onOpen || onDownload) && (
        <div className="mt-3 flex flex-wrap justify-end gap-2">
          {onDownload && (
            <button type="button" onClick={() => onDownload(selected)} className={`${actionClass} bg-muted/60 hover:bg-muted`}>
              <Download aria-hidden="true" className="size-3.5" /> {text.download}
            </button>
          )}
          {onOpen && (
            <button type="button" onClick={() => onOpen(selected)} className={`${actionClass} bg-foreground text-background`}>
              {text.open} <ArrowUpRight aria-hidden="true" className="size-3.5" />
            </button>
          )}
        </div>
      )}
    </section>
  );
}
