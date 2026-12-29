import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, Search, Sparkles } from "lucide-react";
import { REGISTERED_COMPONENTS } from "@/generated/registry";
import { useApp } from "@/context/app-context";
import { MENU_POPUP_MOTION } from "@/lib/motion-config";

export function CommandSearch() {
  const { searchOpen, setSearchOpen, locale, t, navigate } = useApp();
  const [query, setQuery] = React.useState("");
  const [selectedIndex, setSelectedIndex] = React.useState(0);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const reduced = Boolean(useReducedMotion());

  const results = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return REGISTERED_COMPONENTS;
    return REGISTERED_COMPONENTS.filter(({ meta }) => {
      const haystack = [
        meta.slug,
        meta.name.zh,
        meta.name.en,
        meta.description.zh,
        meta.description.en,
        ...meta.discovery.searchTerms,
        ...meta.discovery.useCases,
      ]
        .join(" ")
        .toLowerCase();
      return q.split(/\s+/).every((word) => haystack.includes(word));
    });
  }, [query]);

  React.useEffect(() => {
    setSelectedIndex(0);
  }, [query, searchOpen]);

  React.useEffect(() => {
    if (!searchOpen) {
      setQuery("");
      return;
    }
    const id = window.setTimeout(() => inputRef.current?.focus(), 20);
    return () => window.clearTimeout(id);
  }, [searchOpen]);

  const choose = (slug: string) => {
    setSearchOpen(false);
    navigate(`/components/${slug}`);
  };

  return (
    <AnimatePresence>
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[14vh]"
          role="dialog"
          aria-modal="true"
          aria-label={t("搜索组件", "Search components")}
        >
          <motion.div
            initial={reduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduced ? undefined : { opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => setSearchOpen(false)}
            className="fixed inset-0 bg-background/60 backdrop-blur-xs"
          />

          <motion.div
            initial={reduced ? false : MENU_POPUP_MOTION.closed}
            animate={{ ...MENU_POPUP_MOTION.open, transition: reduced ? { duration: 0 } : MENU_POPUP_MOTION.enter }}
            exit={{ ...MENU_POPUP_MOTION.closed, transition: reduced ? { duration: 0 } : MENU_POPUP_MOTION.exit }}
            className="relative z-10 w-full max-w-lg overflow-hidden rounded-2xl bg-card shadow-[0_24px_64px_rgba(0,0,0,0.16)] ring-1 ring-foreground/[0.08] dark:shadow-[0_24px_64px_rgba(0,0,0,0.55)]"
          >
            <div className="flex items-center gap-2.5 border-b border-border/40 px-4 py-3">
              <Search className="size-4 text-muted-foreground" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") setSearchOpen(false);
                  if (e.key === "ArrowDown") {
                    e.preventDefault();
                    setSelectedIndex((i) => (results.length ? (i + 1) % results.length : 0));
                  }
                  if (e.key === "ArrowUp") {
                    e.preventDefault();
                    setSelectedIndex((i) => (results.length ? (i - 1 + results.length) % results.length : 0));
                  }
                  if (e.key === "Enter" && results[selectedIndex]) {
                    choose(results[selectedIndex].meta.slug);
                  }
                }}
                placeholder={t("按用途或名称搜索（如：思考、推理、工具、输入框）", "Search by intent or name...")}
                className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground/70 focus:outline-none"
              />
              <kbd className="rounded-md bg-muted/70 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                ESC
              </kbd>
            </div>

            <div className="max-h-80 overflow-y-auto p-1.5">
              {results.length === 0 ? (
                <div className="px-4 py-10 text-center text-sm text-muted-foreground">
                  {t("没有找到匹配组件，试试更短的关键词。", "No matching components found.")}
                </div>
              ) : (
                results.map(({ meta }, index) => {
                  const selected = index === selectedIndex;
                  return (
                    <button
                      key={meta.slug}
                      type="button"
                      onMouseEnter={() => setSelectedIndex(index)}
                      onClick={() => choose(meta.slug)}
                      className={[
                        "flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors",
                        selected ? "bg-muted text-foreground" : "text-muted-foreground hover:bg-muted/60",
                      ].join(" ")}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <Sparkles className="size-3.5 shrink-0 text-foreground/70" />
                          <span className="truncate text-sm font-medium text-foreground">
                            {meta.name[locale]}
                          </span>
                          <span className="font-mono text-[11px] text-muted-foreground">
                            {meta.slug}
                          </span>
                        </div>
                        <p className="mt-0.5 truncate pl-5.5 text-xs text-muted-foreground">
                          {meta.description[locale]}
                        </p>
                      </div>
                      <ArrowRight className="size-3.5 shrink-0 opacity-60" />
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
