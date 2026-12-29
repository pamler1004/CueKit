import * as React from "react";
import { Check, Cloud, Download, FileCode2, FileText, Film, Image, ListChecks, Table2, Trash2, X } from "lucide-react";
import { ScrollEdgeDock, type ScrollEdgeDockState } from "./index";

const FILES = {
  zh: [
    { id: "pdf", name: "brand-guide-v3.pdf", size: "2.4 MB", kind: "pdf" },
    { id: "png", name: "hero-final.png", size: "864 KB", kind: "png" },
    { id: "mp4", name: "launch-cut.mp4", size: "18.2 MB", kind: "mp4" },
    { id: "svg", name: "icons.sprite.svg", size: "12 KB", kind: "svg" },
    { id: "xlsx", name: "pricing.xlsx", size: "96 KB", kind: "xlsx" },
  ],
  en: [
    { id: "pdf", name: "brand-guide-v3.pdf", size: "2.4 MB", kind: "pdf" },
    { id: "png", name: "hero-final.png", size: "864 KB", kind: "png" },
    { id: "mp4", name: "launch-cut.mp4", size: "18.2 MB", kind: "mp4" },
    { id: "svg", name: "icons.sprite.svg", size: "12 KB", kind: "svg" },
    { id: "xlsx", name: "pricing.xlsx", size: "96 KB", kind: "xlsx" },
  ],
} as const;

const COPY = {
  zh: {
    labels: {
      dock: "批量操作坞",
      idle: "就绪",
      selected: (count: number) => `${count} 项已选中`,
      saving: "正在导出",
      saved: "已保存到云端",
      savingLive: (percent: number) => `正在导出 ${percent}%`,
      dismiss: "取消选择",
      cancel: "取消导出",
    },
    idle: "12 个文件",
    export: "批量导出",
    delete: "删除",
    list: "文件列表",
    controls: { seed: "选择 3 项", all: "全选", clear: "清空" },
    hint: "点击文件切换选择，再从操作坞执行导出或删除",
  },
  en: {
    labels: {
      dock: "Batch action dock",
      idle: "Ready",
      selected: (count: number) => `${count} selected`,
      saving: "Exporting",
      saved: "Saved to cloud",
      savingLive: (percent: number) => `Exporting ${percent}%`,
      dismiss: "Clear selection",
      cancel: "Cancel export",
    },
    idle: "12 files",
    export: "Batch export",
    delete: "Delete",
    list: "File list",
    controls: { seed: "Select 3", all: "Select all", clear: "Clear" },
    hint: "Click files to toggle them, then run export or delete from the dock",
  },
} as const;

const KIND_ICON = { pdf: FileText, png: Image, mp4: Film, svg: FileCode2, xlsx: Table2 } as const;

/** Autoplay timeline (ms) */
const IDLE_MS = 1200;
const SELECTION_MS = 1700;
const SAVING_MS = 1800;
const SAVED_MS = 1400;
const CYCLE_MS = IDLE_MS + SELECTION_MS + SAVING_MS + SAVED_MS + 600;
/** Playground export duration (ms) */
const PLAYGROUND_SAVING_MS = 2400;
const PLAYGROUND_SAVED_MS = 2000;

type Phase = "none" | "saving" | "saved";

export default function ScrollEdgeDockDemo({
  compact = false,
  locale = "zh",
}: {
  compact?: boolean;
  locale?: "zh" | "en";
}) {
  const t = COPY[locale];
  const files = FILES[locale];
  const [rows, setRows] = React.useState(() => files.map((file) => file.id));
  const [selected, setSelected] = React.useState<string[]>([]);
  const [phase, setPhase] = React.useState<Phase>("none");
  const [progress, setProgress] = React.useState(0);
  const [paused, setPaused] = React.useState(false);

  const timers = React.useRef<number[]>([]);
  const frame = React.useRef(0);

  const clearTimers = React.useCallback(() => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
    if (frame.current) {
      cancelAnimationFrame(frame.current);
      frame.current = 0;
    }
  }, []);

  React.useEffect(() => clearTimers, [clearTimers]);

  const later = React.useCallback((ms: number, fn: () => void) => {
    timers.current.push(window.setTimeout(fn, ms));
  }, []);

  /** requestAnimationFrame-driven progress; resolves once through. */
  const runProgress = React.useCallback(
    (duration: number, done: () => void) => {
      const start = performance.now();
      const tick = (now: number) => {
        const ratio = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - ratio, 3);
        setProgress(Number(eased.toFixed(4)));
        if (ratio < 1) frame.current = requestAnimationFrame(tick);
        else done();
      };
      frame.current = requestAnimationFrame(tick);
    },
    [],
  );

  const reset = React.useCallback(() => {
    clearTimers();
    setPhase("none");
    setProgress(0);
    setSelected([]);
  }, [clearTimers]);

  const startExport = React.useCallback(
    (duration: number) => {
      clearTimers();
      setPhase("saving");
      setProgress(0);
      runProgress(duration, () => setPhase("saved"));
    },
    [clearTimers, runProgress],
  );

  // Compact showcase: idle → selection → saving → saved → idle, on a loop.
  React.useEffect(() => {
    if (!compact || paused) return;
    const cycle = () => {
      clearTimers();
      setPhase("none");
      setProgress(0);
      setSelected([]);
      later(IDLE_MS, () => {
        setSelected(files.slice(0, 3).map((file) => file.id));
        later(SELECTION_MS, () => startExport(SAVING_MS));
      });
    };
    cycle();
    const loop = window.setInterval(() => {
      if (!document.hidden) cycle();
    }, CYCLE_MS);
    return () => {
      window.clearInterval(loop);
      clearTimers();
    };
  }, [compact, paused, files, clearTimers, later, startExport]);

  const dockState: ScrollEdgeDockState =
    phase === "saving" ? "saving" : phase === "saved" ? "saved" : selected.length ? "selection" : "idle";

  const handleDockStateChange = React.useCallback(
    (next: ScrollEdgeDockState) => {
      if (next === "idle") {
        setPhase("none");
        setSelected([]);
      }
    },
    [],
  );

  const toggle = (id: string) => {
    if (phase !== "none") return;
    setSelected((previous) => (previous.includes(id) ? previous.filter((item) => item !== id) : [...previous, id]));
  };

  const removeSelected = () => {
    setRows((previous) => previous.filter((id) => !selected.includes(id)));
    reset();
  };

  const pause = () => {
    if (!paused) {
      setPaused(true);
      reset();
    }
  };

  const visibleFiles = files.filter((file) => rows.includes(file.id));
  const highlighted = selected;

  const renderList = (interactive: boolean) => (
    <div
      role="group"
      aria-label={t.list}
      className="flex flex-col gap-0.5 rounded-xl border border-border/80 bg-card p-1.5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
    >
      {visibleFiles.map((file) => {
        const on = highlighted.includes(file.id);
        const Icon = KIND_ICON[file.kind];
        const RowTag = interactive ? "button" : "div";
        return (
          <RowTag
            key={file.id}
            {...(interactive
              ? {
                  type: "button",
                  "aria-pressed": on,
                  onClick: () => toggle(file.id),
                }
              : { "aria-hidden": true })}
            className={[
              "flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-left text-[13px] transition-colors duration-150",
              interactive
                ? "cursor-pointer text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                : "",
              on ? "bg-muted text-foreground ring-1 ring-inset ring-border/70" : "",
            ]
              .filter(Boolean)
              .join(" ")}
          >
            <span
              className={[
                "inline-flex size-4 shrink-0 items-center justify-center rounded-[5px] border-[1.5px] transition-colors",
                on ? "border-foreground bg-foreground text-background" : "border-border bg-background",
              ].join(" ")}
            >
              {on && <Check className="size-3" strokeWidth={2.75} />}
            </span>
            <Icon className="size-4 shrink-0 text-muted-foreground" />
            <span className="min-w-0 flex-1 truncate">{file.name}</span>
            <span className="shrink-0 font-mono text-xs tabular-nums text-muted-foreground">{file.size}</span>
          </RowTag>
        );
      })}
    </div>
  );

  if (compact) {
    return (
      <div
        onPointerDownCapture={pause}
        onTouchStartCapture={pause}
        onKeyDownCapture={pause}
        className="flex w-full max-w-[380px] flex-col gap-4"
      >
        <div className="pointer-events-none">{renderList(false)}</div>
        <div className="flex justify-center">
          <ScrollEdgeDock
            state={dockState}
            onStateChange={handleDockStateChange}
            idle={{ icon: <Cloud />, label: t.idle }}
            selection={{ count: selected.length, actions: [
              { id: "export", label: t.export, icon: <Download />, onClick: () => undefined },
              { id: "delete", label: t.delete, icon: <Trash2 />, variant: "danger", onClick: () => undefined },
            ] }}
            saving={{ progress }}
            saved={{ label: t.labels.saved, autoDismissMs: SAVED_MS }}
            labels={t.labels}
          />
        </div>
      </div>
    );
  }

  const buttonClass =
    "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-[13px] text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-card";

  return (
    <div className="flex w-full max-w-[420px] flex-col gap-4">
      {renderList(true)}
      <div className="flex justify-center">
        <ScrollEdgeDock
          state={dockState}
          onStateChange={handleDockStateChange}
          idle={{ icon: <Cloud />, label: t.idle }}
          selection={{
            count: selected.length,
            actions: [
              { id: "export", label: t.export, icon: <Download />, onClick: () => startExport(PLAYGROUND_SAVING_MS) },
              { id: "delete", label: t.delete, icon: <Trash2 />, variant: "danger", onClick: removeSelected },
            ],
          }}
          saving={{ progress, onCancel: reset }}
          saved={{ label: t.labels.saved, autoDismissMs: PLAYGROUND_SAVED_MS }}
          labels={t.labels}
        />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={phase !== "none"}
            onClick={() => setSelected(visibleFiles.slice(0, 3).map((file) => file.id))}
            className={buttonClass}
          >
            <ListChecks className="size-3.5" />
            {t.controls.seed}
          </button>
          <button
            type="button"
            disabled={phase !== "none"}
            onClick={() => setSelected(visibleFiles.map((file) => file.id))}
            className={buttonClass}
          >
            {t.controls.all}
          </button>
          <button type="button" onClick={reset} className={buttonClass}>
            <X className="size-3.5" />
            {t.controls.clear}
          </button>
        </div>
        <span className="inline-flex h-8 items-center rounded-full bg-muted px-3.5 font-mono text-xs text-muted-foreground">
          state:
          <span className="ml-1.5 text-foreground">{dockState}</span>
        </span>
      </div>
      <p className="text-xs text-muted-foreground/80">{t.hint}</p>
    </div>
  );
}
