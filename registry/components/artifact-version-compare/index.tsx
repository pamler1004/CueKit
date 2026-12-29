import * as React from "react";
import { Check, FileText } from "lucide-react";

export type VersionCompareLabels = { left: string; right: string; adopt: string; adopted: string; empty: string };

export interface ArtifactVersion {
  id: string;
  name: string;
  description?: string;
  content: string;
}
export interface VersionPair {
  left: string;
  right: string;
}
export interface ArtifactVersionCompareProps {
  title: string;
  versions: readonly ArtifactVersion[];
  value?: VersionPair;
  defaultValue?: VersionPair;
  onValueChange?: (pair: VersionPair) => void;
  adoptedId?: string;
  onAdopt?: (version: ArtifactVersion) => void;
  labels?: Partial<VersionCompareLabels>;
}

export function ArtifactVersionCompare({
  title, versions, value, defaultValue, onValueChange, adoptedId, onAdopt, labels,
}: ArtifactVersionCompareProps) {
  const id = React.useId();
  const [internal, setInternal] = React.useState(defaultValue);
  const pair = value ?? internal;
  const left = versions.find((version) => version.id === pair?.left) ?? versions[0];
  const right = versions.find((version) => version.id === pair?.right && version.id !== left?.id)
    ?? versions.find((version) => version.id !== left?.id);
  const text = { left: "Left version", right: "Right version", adopt: "Use", adopted: "In use", empty: "No versions available.", ...labels };

  function select(side: keyof VersionPair, versionId: string) {
    if (!left || !right) return;
    const next = { left: left.id, right: right.id, [side]: versionId };
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
  }

  return (
    <section aria-labelledby={id} className="w-full max-w-[620px] min-w-0 rounded-2xl bg-card p-3.5 text-card-foreground shadow-xs sm:p-4">
      <h3 id={id} className="flex min-w-0 items-center gap-2 break-words text-sm font-semibold">
        <FileText aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" /> {title}
      </h3>
      {!left ? <p className="mt-3 rounded-xl bg-muted/45 px-3 py-4 text-xs text-muted-foreground">{text.empty}</p> : (
        <div className={`mt-2.5 grid min-w-0 gap-2 ${right ? "grid-cols-2" : "grid-cols-1"}`}>
          {(["left", "right"] as const).map((side) => {
            const version = side === "left" ? left : right;
            const other = side === "left" ? right : left;
            if (!version) return null;
            const adopted = version.id === adoptedId;
            return (
              <div key={side} className="flex min-w-0 flex-col items-start rounded-xl bg-muted/55 p-2 sm:p-3">
                {right ? (
                  <select
                    aria-label={text[side]}
                    value={version.id}
                    onChange={(event) => select(side, event.target.value)}
                    className="min-h-8 w-full min-w-0 rounded-lg bg-card px-1.5 text-xs font-medium focus-visible:ring-2 focus-visible:ring-ring sm:px-2"
                  >
                    {versions.map((item) => <option key={item.id} value={item.id} disabled={item.id === other?.id}>{item.name}</option>)}
                  </select>
                ) : <p className="break-words text-xs font-medium">{version.name}</p>}
                {version.description && <p className="mt-1.5 break-words text-[11px] text-muted-foreground">{version.description}</p>}
                <p className="my-2 w-full flex-1 whitespace-pre-wrap break-words text-[13px] leading-relaxed">{version.content}</p>
                {onAdopt && (
                  <button
                    type="button"
                    aria-label={`${adopted ? text.adopted : text.adopt} ${version.name}`}
                    aria-pressed={adopted}
                    onClick={() => { if (!adopted) onAdopt(version); }}
                    className="inline-flex min-h-8 max-w-full items-center justify-center gap-1 rounded-full bg-card px-2.5 text-center text-[13px] font-medium leading-tight transition-colors hover:bg-background focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-foreground/12 motion-reduce:transition-none sm:px-3.5"
                  >
                    {adopted && <Check aria-hidden="true" className="size-3.5 shrink-0" />}
                    {adopted ? text.adopted : text.adopt}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
