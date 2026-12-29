"use client";

import * as React from "react";

export interface TokenStreamProgress {
  revealed: number;
  total: number;
}

export interface TokenStreamTextProps {
  /** Full text or incrementally appended text to stream token by token */
  text: string;
  /** Whether streaming is currently active (set false to pause) */
  streaming?: boolean;
  /** Reveal rate in tokens per second */
  speed?: number;
  /** Number of tokens revealed per cadence step */
  chunkSize?: number;
  /** Soft GPU fade-in duration per token in milliseconds */
  fadeDuration?: number;
  /** Display the restrained breathing caret while streaming */
  showCaret?: boolean;
  /** Reserve final height up front to prevent any vertical layout shift */
  reserveSpace?: boolean;
  /** Change this key to reset and replay the stream from token 0 */
  replayKey?: string | number;
  /** Fired once when all tokens have finished revealing */
  onComplete?: () => void;
  /** Optional progress telemetry callback */
  onProgress?: (progress: TokenStreamProgress) => void;
  /** Optional wrapper classes */
  className?: string;
}

interface TextToken {
  text: string;
  isBreakOrSpace: boolean;
}

const TOKEN_PATTERN =
  /(\r?\n|[ \t]+|[\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af]{1,2}|[^\s\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af]+)/g;

function tokenizeText(input: string): TextToken[] {
  if (!input) return [];
  const matches = input.match(TOKEN_PATTERN);
  if (!matches) return [];
  return matches.map((part) => ({
    text: part,
    isBreakOrSpace: /^(\r?\n|[ \t]+)$/.test(part),
  }));
}

const KEYFRAMES_CSS = `
@keyframes cuekit-token-reveal {
  0% {
    opacity: 0;
    transform: translate3d(0, 3px, 0);
  }
  100% {
    opacity: 1;
    transform: translate3d(0, 0, 0);
  }
}
@keyframes cuekit-caret-breathe {
  0%, 100% {
    opacity: 0.22;
  }
  50% {
    opacity: 0.92;
  }
}
`;

export function TokenStreamText({
  text,
  streaming = true,
  speed = 28,
  chunkSize = 1,
  fadeDuration = 240,
  showCaret = true,
  reserveSpace = true,
  replayKey,
  onComplete,
  onProgress,
  className = "",
}: TokenStreamTextProps) {
  const tokens = React.useMemo(() => tokenizeText(text), [text]);
  const totalTokens = tokens.length;

  const containerRef = React.useRef<HTMLDivElement>(null);
  const [revealedCount, setRevealedCount] = React.useState<number>(0);
  const [reducedMotion, setReducedMotion] = React.useState<boolean>(false);

  const prevTextRef = React.useRef<string>(text);
  const prevReplayKeyRef = React.useRef<string | number | undefined>(replayKey);
  const completedRef = React.useRef<boolean>(false);

  const onCompleteRef = React.useRef(onComplete);
  const onProgressRef = React.useRef(onProgress);
  onCompleteRef.current = onComplete;
  onProgressRef.current = onProgress;

  // Observe prefers-reduced-motion
  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Reset when replayKey changes or when text is replaced with non-prefix content
  React.useEffect(() => {
    const replayChanged = prevReplayKeyRef.current !== replayKey;
    const isPrefixContinuation =
      text.startsWith(prevTextRef.current) && text.length >= prevTextRef.current.length;

    prevReplayKeyRef.current = replayKey;
    prevTextRef.current = text;

    if (replayChanged || !isPrefixContinuation) {
      completedRef.current = false;
      setRevealedCount(reducedMotion ? totalTokens : 0);
    } else {
      completedRef.current = false;
    }
  }, [text, replayKey, reducedMotion, totalTokens]);

  // Immediately reveal all when reduced motion is active
  React.useEffect(() => {
    if (reducedMotion && revealedCount < totalTokens) {
      setRevealedCount(totalTokens);
    }
  }, [reducedMotion, revealedCount, totalTokens]);

  // Drive token cadence on a single rAF loop, pausing offscreen and when tab is hidden
  React.useEffect(() => {
    if (reducedMotion || !streaming || totalTokens === 0) return;
    if (revealedCount >= totalTokens) return;

    const el = containerRef.current;
    let visible = true;
    let observer: IntersectionObserver | null = null;
    if (el) {
      observer = new IntersectionObserver(
        ([entry]) => {
          visible = entry.isIntersecting;
        },
        { threshold: 0.05 },
      );
      observer.observe(el);
    }

    const safeSpeed = Math.max(1, speed);
    const safeChunk = Math.max(1, Math.round(chunkSize));
    let rafId = 0;
    let lastTime = performance.now();
    let carry = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.1, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;

      if (visible && !document.hidden) {
        carry += dt * safeSpeed;
        if (carry >= safeChunk) {
          const step = Math.floor(carry / safeChunk) * safeChunk;
          carry -= step;
          setRevealedCount((prev) => {
            const next = Math.min(totalTokens, prev + step);
            return next;
          });
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    const onVisibility = () => {
      if (!document.hidden) lastTime = performance.now();
    };
    document.addEventListener("visibilitychange", onVisibility);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      observer?.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [reducedMotion, streaming, speed, chunkSize, totalTokens, revealedCount >= totalTokens]);

  // Progress & completion callbacks
  React.useEffect(() => {
    onProgressRef.current?.({ revealed: revealedCount, total: totalTokens });
    if (totalTokens > 0 && revealedCount >= totalTokens && !completedRef.current) {
      completedRef.current = true;
      onCompleteRef.current?.();
    }
  }, [revealedCount, totalTokens]);

  const isComplete = totalTokens === 0 || revealedCount >= totalTokens;
  const isActivelyStreaming = streaming && !isComplete && !reducedMotion;

  const renderTokenNode = (tok: TextToken, idx: number, animated: boolean) => {
    if (tok.isBreakOrSpace) {
      return <React.Fragment key={idx}>{tok.text}</React.Fragment>;
    }
    if (!animated || reducedMotion) {
      return (
        <span key={idx} className="inline-block">
          {tok.text}
        </span>
      );
    }
    return (
      <span
        key={idx}
        className="inline-block will-change-[opacity,transform]"
        style={{
          animation: `cuekit-token-reveal ${fadeDuration}ms cubic-bezier(0.22, 1, 0.36, 1) both`,
        }}
      >
        {tok.text}
      </span>
    );
  };

  const caretNode = showCaret && !isComplete && (
    <span
      aria-hidden="true"
      className="ml-0.5 inline-block h-[1.05em] w-[2px] translate-y-[0.14em] rounded-full bg-foreground/80 align-baseline"
      style={
        reducedMotion || !streaming
          ? { opacity: 0.55 }
          : { animation: "cuekit-caret-breathe 1.05s ease-in-out infinite" }
      }
    />
  );

  const visibleTokens = tokens.slice(0, revealedCount);

  return (
    <div
      ref={containerRef}
      aria-live="polite"
      aria-busy={isActivelyStreaming}
      className={[
        "relative text-[14px] leading-[1.68] text-foreground whitespace-pre-wrap break-words",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <style>{KEYFRAMES_CSS}</style>

      {reserveSpace ? (
        <>
          {/* Exact-geometry invisible sizer guarantees zero vertical layout shift */}
          <div aria-hidden="true" className="invisible pointer-events-none select-none">
            {tokens.map((tok, idx) => renderTokenNode(tok, idx, false))}
            {showCaret && (
              <span className="ml-0.5 inline-block h-[1.05em] w-[2px] align-baseline" />
            )}
          </div>

          {/* Live GPU-composited streaming overlay */}
          <div className="absolute inset-0 select-text">
            {visibleTokens.map((tok, idx) => renderTokenNode(tok, idx, true))}
            {caretNode}
          </div>
        </>
      ) : (
        <div className="select-text">
          {visibleTokens.map((tok, idx) => renderTokenNode(tok, idx, true))}
          {caretNode}
        </div>
      )}
    </div>
  );
}
