import * as React from "react";
import { Dialog } from "@base-ui/react/dialog";
import { ArrowRight, Search, X } from "lucide-react";
import { REGISTERED_COMPONENTS } from "@/generated/registry";
import { useApp } from "@/context/app-context";
import { cn } from "@/lib/utils";

const SEARCH_ENTRIES = REGISTERED_COMPONENTS.map((entry) => {
  const { meta } = entry;
  const names = [meta.slug, meta.name.zh, meta.name.en].map((part) => part.toLowerCase());
  const searchable = [...names, meta.description.zh, meta.description.en, ...meta.discovery.searchTerms, ...meta.discovery.useCases]
    .join(" ")
    .toLowerCase();
  return { entry, names, searchable };
});

export function CommandSearch() {
  const { searchOpen, setSearchOpen, locale, t, navigate } = useApp();
  const [query, setQuery] = React.useState("");
  const [selectedIndex, setSelectedIndex] = React.useState(0);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const selectedRef = React.useRef<HTMLDivElement>(null);
  const keyboardSelection = React.useRef(false);
  const listId = React.useId();

  const results = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return REGISTERED_COMPONENTS;
    const words = q.split(/\s+/);
    return SEARCH_ENTRIES.filter(({ searchable }) => words.every((word) => searchable.includes(word)))
      .map(({ entry, names }) => ({
        entry,
        rank: names.includes(q) ? 0 : names.some((name) => name.startsWith(q)) ? 1
          : names.some((name) => name.includes(q)) ? 2 : 3,
      }))
      .sort((a, b) => a.rank - b.rank)
      .map(({ entry }) => entry);
  }, [query]);

  React.useEffect(() => {
    if (!searchOpen) {
      setQuery("");
      setSelectedIndex(0);
      keyboardSelection.current = false;
    }
  }, [searchOpen]);

  React.useLayoutEffect(() => {
    if (searchOpen && keyboardSelection.current) {
      selectedRef.current?.scrollIntoView({ block: "nearest" });
    }
  }, [searchOpen, selectedIndex, results]);

  function choose(slug: string) {
    setSearchOpen(false);
    navigate(`/components/${slug}`);
  }

  const selected = results[selectedIndex];
  const optionId = (slug: string) => `${listId}-${slug}`;
  const searchLabel = t("搜索组件", "Search components");

  return (
    <Dialog.Root open={searchOpen} onOpenChange={setSearchOpen}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-40 bg-background/60 backdrop-blur-xs transition-opacity duration-150 data-starting-style:opacity-0 data-ending-style:opacity-0 motion-reduce:transition-none" />
        <Dialog.Popup
          initialFocus={inputRef}
          className="fixed top-[min(12dvh,7rem)] left-1/2 z-50 flex max-h-[calc(100dvh-min(12dvh,7rem)-1rem)] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 flex-col overflow-hidden rounded-2xl bg-card text-card-foreground shadow-[0_24px_64px_rgba(0,0,0,0.2)] ring-1 ring-foreground/10 transition-[opacity,transform,translate] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] data-starting-style:-translate-y-1 data-starting-style:opacity-0 data-ending-style:-translate-y-1 data-ending-style:opacity-0 motion-reduce:transition-none"
        >
          <Dialog.Title className="sr-only">{searchLabel}</Dialog.Title>
          <div className="flex shrink-0 items-center gap-2 border-b border-border/40 px-3 py-2 sm:px-4">
            <Search aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
            <input
              ref={inputRef}
              role="combobox"
              aria-label={searchLabel}
              aria-autocomplete="list"
              aria-expanded="true"
              aria-controls={listId}
              aria-activedescendant={selected ? optionId(selected.meta.slug) : undefined}
              autoComplete="off"
              value={query}
              onChange={(event) => {
                keyboardSelection.current = true;
                setQuery(event.target.value);
                setSelectedIndex(0);
              }}
              onKeyDown={(event) => {
                if (event.nativeEvent.isComposing || event.keyCode === 229) return;
                if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                  event.preventDefault();
                  if (!results.length) return;
                  const delta = event.key === "ArrowDown" ? 1 : -1;
                  keyboardSelection.current = true;
                  setSelectedIndex((index) => (index + delta + results.length) % results.length);
                } else if (event.key === "Enter" && selected) {
                  event.preventDefault();
                  choose(selected.meta.slug);
                }
              }}
              placeholder={t("按用途或名称搜索…", "Search by intent or name…")}
              className="h-9 min-w-0 flex-1 bg-transparent text-base text-foreground placeholder:text-muted-foreground/75 focus:outline-none sm:text-sm"
            />
            <Dialog.Close
              aria-label={t("关闭搜索", "Close search")}
              title={t("关闭搜索（Esc）", "Close search (Esc)")}
              className="grid size-8 shrink-0 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
            >
              <X aria-hidden="true" className="size-4" />
            </Dialog.Close>
          </div>
          <div id={listId} role="listbox" aria-label={t("匹配的组件", "Matching components")} className="min-h-0 max-h-[23rem] overflow-y-auto overscroll-contain p-1.5">
            {results.map(({ meta }, index) => {
              const active = index === selectedIndex;
              return (
                <div
                  key={meta.slug}
                  id={optionId(meta.slug)}
                  ref={active ? selectedRef : undefined}
                  role="option"
                  aria-selected={active}
                  onPointerMove={(event) => {
                    if (event.pointerType !== "mouse") return;
                    keyboardSelection.current = false;
                    setSelectedIndex(index);
                  }}
                  onClick={() => choose(meta.slug)}
                  className={cn(
                    "flex cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left",
                    active ? "bg-muted text-foreground" : "text-muted-foreground hover:bg-muted/60",
                  )}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex min-w-0 items-baseline gap-2">
                      <span className="min-w-0 truncate text-sm font-medium text-foreground">{meta.name[locale]}</span>
                      <span className="hidden min-w-0 truncate font-mono text-[11px] text-muted-foreground sm:inline">{meta.slug}</span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">{meta.description[locale]}</p>
                  </div>
                  <ArrowRight aria-hidden="true" className="size-3.5 shrink-0 opacity-60" />
                </div>
              );
            })}
          </div>
          {!results.length && (
            <p role="status" className="px-4 py-8 text-center text-sm text-muted-foreground">
              {t("没有找到匹配组件，试试更短的关键词。", "No matching components found.")}
            </p>
          )}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
