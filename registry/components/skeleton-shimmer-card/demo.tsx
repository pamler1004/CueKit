import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { Sparkles } from "lucide-react";
import { SkeletonShimmerCard } from "./index";

const COPY = {
  zh: {
    eyebrow: "评测摘要",
    badge: "v2.4",
    title: "推理路由质量报告",
    description:
      "在 1,280 条多轮工具调用基准样本上完成回归验证，零布局偏移平滑显影至最终指标。",
    metrics: [
      { label: "通过率", value: "98.4%" },
      { label: "首字延迟", value: "82 ms" },
      { label: "单次成本", value: "$0.004" },
    ],
    loadingLabel: "正在加载评测报告",
    loadedLabel: "评测报告已加载完成",
    reload: "模拟加载",
    showSkeleton: "锁定骨架态",
    showContent: "展示内容态",
    autoCycleOn: "暂停轮播",
    autoCycleOff: "自动轮播",
    statusLoading: "骨架加载中…",
    statusReady: "已零偏移显影",
    controlsLabel: "骨架屏状态控制",
  },
  en: {
    eyebrow: "Eval Digest",
    badge: "v2.4",
    title: "Routing Quality Report",
    description:
      "Verified across 1,280 multi-turn tool-call benchmarks with zero-layout-shift skeleton dissolution.",
    metrics: [
      { label: "Pass rate", value: "98.4%" },
      { label: "P95 TTFT", value: "82 ms" },
      { label: "Avg cost", value: "$0.004" },
    ],
    loadingLabel: "Loading evaluation report",
    loadedLabel: "Evaluation report loaded",
    reload: "Reload",
    showSkeleton: "Freeze skeleton",
    showContent: "Show content",
    autoCycleOn: "Pause cycle",
    autoCycleOff: "Auto cycle",
    statusLoading: "Loading skeleton…",
    statusReady: "Revealed with zero shift",
    controlsLabel: "Skeleton state controls",
  },
} as const;

const controlBtn =
  "h-8 cursor-pointer rounded-full border border-border/80 bg-card px-3.5 text-[13px] text-foreground transition-[background-color,color,transform] duration-150 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.96]";

export default function Demo({
  compact = false,
  locale = "zh",
}: {
  compact?: boolean;
  locale?: "zh" | "en";
}) {
  const t = COPY[locale];
  const prefersReducedMotion = useReducedMotion();

  const [loading, setLoading] = useState(!prefersReducedMotion);
  const [autoCycle, setAutoCycle] = useState(compact);
  const [inView, setInView] = useState(true);

  const stageRef = useRef<HTMLDivElement>(null);
  const reloadTimerRef = useRef<number | null>(null);

  const clearReloadTimer = useCallback(() => {
    if (reloadTimerRef.current !== null) {
      window.clearTimeout(reloadTimerRef.current);
      reloadTimerRef.current = null;
    }
  }, []);

  // Pause compact auto-cycling when scrolled out of viewport
  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        setInView(entries[0]?.isIntersecting ?? true);
      },
      { threshold: 0.15 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Smooth auto-cycle in compact mode (or when explicitly toggled on)
  useEffect(() => {
    const shouldCycle = (compact || autoCycle) && inView && !prefersReducedMotion;
    if (!shouldCycle) return;

    let timer: number | null = null;
    const schedule = (currentlyLoading: boolean) => {
      const delay = currentlyLoading ? 1700 : 2500;
      timer = window.setTimeout(() => {
        if (document.visibilityState === "hidden") {
          schedule(currentlyLoading);
          return;
        }
        setLoading((prev) => !prev);
      }, delay);
    };

    schedule(loading);
    return () => {
      if (timer !== null) window.clearTimeout(timer);
    };
  }, [compact, autoCycle, inView, prefersReducedMotion, loading]);

  // Initial gentle reveal in full detail mode so user sees the dissolution immediately
  useEffect(() => {
    if (compact || prefersReducedMotion) return;
    clearReloadTimer();
    reloadTimerRef.current = window.setTimeout(() => {
      reloadTimerRef.current = null;
      setLoading(false);
    }, 1250);
    return clearReloadTimer;
  }, [compact, prefersReducedMotion, clearReloadTimer]);

  const handleReload = () => {
    setAutoCycle(false);
    clearReloadTimer();
    setLoading(true);
    reloadTimerRef.current = window.setTimeout(() => {
      reloadTimerRef.current = null;
      setLoading(false);
    }, 1400);
  };

  const handleToggle = () => {
    setAutoCycle(false);
    clearReloadTimer();
    setLoading((prev) => !prev);
  };

  const card = (
    <SkeletonShimmerCard
      loading={loading}
      eyebrow={t.eyebrow}
      badge={t.badge}
      title={t.title}
      description={t.description}
      avatar={<Sparkles className="size-4" strokeWidth={1.75} />}
      metrics={t.metrics}
      loadingLabel={t.loadingLabel}
      loadedLabel={t.loadedLabel}
      className="max-w-[348px]"
    />
  );

  if (compact) {
    return (
      <div
        ref={stageRef}
        className="flex w-full items-center justify-center px-4"
      >
        {card}
      </div>
    );
  }

  return (
    <div
      ref={stageRef}
      className="flex w-full max-w-md flex-col items-center gap-5 text-foreground"
    >
      {card}

      <div className="font-mono text-[12px] text-muted-foreground tabular-nums">
        {loading ? t.statusLoading : t.statusReady}
      </div>

      <div
        role="group"
        aria-label={t.controlsLabel}
        className="flex flex-wrap items-center justify-center gap-2"
      >
        <button
          type="button"
          onClick={handleReload}
          className="h-8 cursor-pointer rounded-full bg-foreground px-3.5 text-[13px] font-medium text-background transition-[opacity,transform] duration-150 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.96]"
        >
          {t.reload}
        </button>
        <button
          type="button"
          aria-pressed={loading}
          onClick={handleToggle}
          className={controlBtn}
        >
          {loading ? t.showContent : t.showSkeleton}
        </button>
        <button
          type="button"
          aria-pressed={autoCycle}
          onClick={() => {
            clearReloadTimer();
            setAutoCycle((prev) => !prev);
          }}
          className={controlBtn}
        >
          {autoCycle ? t.autoCycleOn : t.autoCycleOff}
        </button>
      </div>
    </div>
  );
}
