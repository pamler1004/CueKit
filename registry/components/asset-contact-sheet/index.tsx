"use client";

import * as React from "react";
import { Check } from "lucide-react";

export interface ContactSheetAsset {
  id: string;
  title: string;
  image: string;
  detail?: string;
}

export function AssetContactSheet({ assets, value, defaultValue, onValueChange, label = "Contact sheet" }: {
  assets: readonly ContactSheetAsset[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (asset: ContactSheetAsset) => void;
  label?: string;
}) {
  const [local, setLocal] = React.useState(defaultValue);
  const name = React.useId();
  const active = assets.find(asset => asset.id === (value ?? local)) ?? (value === undefined ? assets[0] : undefined);
  return (
    <fieldset className="w-full min-w-0 rounded-2xl bg-card px-2.5 pb-2.5 ring-1 ring-inset ring-foreground/[0.06]">
      <legend className="max-w-full break-words px-1.5 text-xs font-medium text-muted-foreground">{label}</legend>
      <div className="mt-1.5 grid grid-cols-[repeat(auto-fit,minmax(min(100%,5rem),1fr))] gap-1.5">
        {assets.map((asset, index) => (
          <label key={asset.id} className="group relative min-w-0 cursor-pointer">
            <input type="radio" name={name} checked={active?.id === asset.id} onChange={() => {
              if (value === undefined) setLocal(asset.id);
              onValueChange?.(asset);
            }} className="peer sr-only" />
            <span className="block rounded-xl bg-muted/45 p-1.5 peer-checked:ring-1 peer-checked:ring-inset peer-checked:ring-foreground/45 peer-focus-visible:outline-2 peer-focus-visible:outline-ring">
              <span className="relative block aspect-[5/4] overflow-hidden rounded-lg bg-muted">
                <img src={asset.image} alt="" decoding="async" draggable={false} className="absolute inset-0 size-full object-cover transition-transform duration-300 ease-out motion-safe:group-hover:scale-105 motion-reduce:transition-none" />
                {active?.id === asset.id && <span className="absolute right-1 top-1 grid size-5 place-items-center rounded-full bg-card text-foreground"><Check aria-hidden="true" className="size-3" /></span>}
              </span>
              <span className="mt-1.5 block break-words text-xs font-medium"><span aria-hidden="true" className="mr-1 font-mono text-[10px] text-muted-foreground tabular-nums">{String(index + 1).padStart(2, "0")}</span>{asset.title}</span>
            </span>
          </label>
        ))}
      </div>
      {active?.detail && <p className="mt-2 break-words px-1 text-xs text-muted-foreground">{active.detail}</p>}
    </fieldset>
  );
}
