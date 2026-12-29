import * as React from "react";
import type { CueDemoProps, DemoLocale } from "@registry/schema";
import type { RegisteredComponent } from "@/generated/registry";

const lazyDemoCache = new Map<string, React.LazyExoticComponent<React.ComponentType<CueDemoProps>>>();

function getLazyDemo(entry: RegisteredComponent) {
  let cached = lazyDemoCache.get(entry.meta.slug);
  if (!cached) {
    cached = React.lazy(entry.loadDemo);
    lazyDemoCache.set(entry.meta.slug, cached);
  }
  return cached;
}

class DemoErrorBoundary extends React.Component<
  { children: React.ReactNode; slug: string },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode; slug: string }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div className="rounded-xl border border-border/80 bg-muted/40 px-4 py-3 text-xs text-muted-foreground">
          Demo preview unavailable ({this.props.slug})
        </div>
      );
    }
    return this.props.children;
  }
}

interface LazyDemoStageProps {
  entry: RegisteredComponent;
  compact?: boolean;
  locale: DemoLocale;
  /** Render immediately without waiting for viewport intersection (default true for detail page) */
  eager?: boolean;
}

export function LazyDemoStage({
  entry,
  compact = false,
  locale,
  eager = !compact,
}: LazyDemoStageProps) {
  const hostRef = React.useRef<HTMLDivElement>(null);
  const [visible, setVisible] = React.useState(eager);

  React.useEffect(() => {
    if (eager || visible) return;
    const node = hostRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((item) => item.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "260px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [eager, visible]);

  const LazyDemo = React.useMemo(() => getLazyDemo(entry), [entry]);

  return (
    <div ref={hostRef} className="flex w-full items-center justify-center">
      {visible ? (
        <DemoErrorBoundary slug={entry.meta.slug}>
          <React.Suspense
            fallback={
              <div className="h-24 w-48 animate-pulse rounded-2xl border border-border/60 bg-muted/50" />
            }
          >
            <LazyDemo compact={compact} locale={locale} />
          </React.Suspense>
        </DemoErrorBoundary>
      ) : (
        <div className="h-24 w-48 rounded-2xl border border-border/50 bg-muted/35" />
      )}
    </div>
  );
}
