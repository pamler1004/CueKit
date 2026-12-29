"use client";

import { Check, LoaderCircle, Mic, Send, X } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";

export type VoiceWaveformState = "idle" | "listening" | "processing" | "sent";

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function subscribeToMotionPreference(notify: () => void) {
  const media = window.matchMedia(REDUCED_MOTION);
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
}

const motionIsReduced = () => window.matchMedia(REDUCED_MOTION).matches;
const serverMotionIsReduced = () => true;

const DEFAULT_LABELS = {
  start: "Record voice",
  listening: "Recording",
  processing: "Processing voice",
  sent: "Voice sent",
  recordAgain: "Record again",
  elapsed: "Recording time",
  cancel: "Cancel recording",
  send: "Send recording",
};

export type VoiceWaveformLabels = typeof DEFAULT_LABELS;

export interface VoiceWaveformPillProps {
  value?: VoiceWaveformState;
  defaultValue?: VoiceWaveformState;
  onValueChange?: (value: VoiceWaveformState) => void;
  amplitudes?: readonly number[];
  elapsedMs?: number;
  defaultElapsedMs?: number;
  onStart?: () => void;
  onCancel?: () => void;
  onSend?: (durationMs: number) => void | Promise<void>;
  onSendError?: (error: unknown) => void;
  labels?: Partial<VoiceWaveformLabels>;
}

const BAR_COUNT = 15;
const BARS = Array.from({ length: BAR_COUNT }, (_, index) => index);
const FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring";
const PRESS = "motion-safe:transition-transform motion-safe:duration-150 motion-safe:active:scale-[0.96]";
const clampUnit = (value: number) => Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 0;

function clockText(timeMs: number) {
  const seconds = Math.floor((Number.isFinite(timeMs) ? Math.max(0, timeMs) : 0) / 1000);
  return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}

function sample(amplitudes: readonly number[], bar: number) {
  const index = bar * (amplitudes.length - 1) / (BAR_COUNT - 1);
  const lower = Math.floor(index);
  const weight = index - lower;
  return clampUnit(amplitudes[lower]) * (1 - weight) + clampUnit(amplitudes[Math.ceil(index)]) * weight;
}

export function VoiceWaveformPill({
  value,
  defaultValue = "idle",
  onValueChange,
  amplitudes,
  elapsedMs,
  defaultElapsedMs = 0,
  onStart,
  onCancel,
  onSend,
  onSendError,
  labels: customLabels,
}: VoiceWaveformPillProps) {
  const labels = { ...DEFAULT_LABELS, ...customLabels };
  const [localValue, setLocalValue] = useState(defaultValue);
  const state = value ?? localValue;
  const reduced = useSyncExternalStore(subscribeToMotionPreference, motionIsReduced, serverMotionIsReduced);
  const root = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const bars = useRef<HTMLDivElement>(null);
  const amplitudesRef = useRef(amplitudes);
  const startedAt = useRef<number | null>(null);
  const offset = useRef(state === "listening" && Number.isFinite(defaultElapsedMs) ? Math.max(0, defaultElapsedMs) : 0);
  const focusAfterChange = useRef(false);
  const sendInFlight = useRef(false);
  const mounted = useRef(false);
  const [width, setWidth] = useState<number>();
  const [displayMs, setDisplayMs] = useState(offset.current);
  const [inView, setInView] = useState(false);

  useLayoutEffect(() => {
    const inner = content.current;
    if (!inner) return;
    const measure = () => setWidth(Math.ceil(inner.getBoundingClientRect().width) + 2);
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(inner);
    return () => observer.disconnect();
  }, [state]);

  useEffect(() => {
    const pill = root.current;
    if (!pill) return;
    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(pill);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    amplitudesRef.current = amplitudes;
  }, [amplitudes]);

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  useLayoutEffect(() => {
    if (state === "listening") {
      startedAt.current = performance.now();
      setDisplayMs(offset.current);
    } else {
      startedAt.current = null;
      offset.current = 0;
    }

    if (focusAfterChange.current) {
      focusAfterChange.current = state === "processing";
      const next = root.current?.querySelector<HTMLElement>("[data-voice-primary]") ?? root.current;
      next?.focus({ preventScroll: true });
    }
  }, [state]);

  useEffect(() => {
    if (state !== "listening" || !inView || elapsedMs !== undefined) return;
    let timer: number;
    function tick() {
      if (startedAt.current === null) return;
      const elapsed = offset.current + performance.now() - startedAt.current;
      setDisplayMs(elapsed);
      timer = window.setTimeout(tick, Math.max(16, 1000 - elapsed % 1000));
    }
    tick();
    return () => window.clearTimeout(timer);
  }, [state, inView, elapsedMs]);

  useEffect(() => {
    if (state !== "listening" || reduced || !inView || !bars.current) return;
    const elements = Array.from(bars.current.children) as HTMLSpanElement[];
    const scale = elements.map(() => 0.25);
    let frame = 0;
    let last = 0;
    let start = 0;

    function draw(now: number) {
      if (!start) start = now;
      const smooth = 1 - Math.exp(-Math.min(45, now - (last || now - 16)) / 48);
      last = now;
      const time = (now - start) / 1000;
      const levels = amplitudesRef.current;
      const cadence = 0.34 + 0.66 * Math.pow(0.5 + 0.5 * Math.sin(time * 4.7 + Math.sin(time * 2.1)), 2);

      elements.forEach((bar, index) => {
        const position = index / (BAR_COUNT - 1);
        const envelope = 0.34 + 0.66 * Math.sin(Math.PI * position);
        const harmonics = 0.46 * Math.sin(time * 17 - index * 0.51)
          + 0.34 * Math.sin(time * 11 + index * 1.07)
          + 0.20 * Math.sin(time * 23 - index * 1.48);
        const level = levels?.length
          ? sample(levels, index)
          : envelope * cadence * (0.45 + 0.5 * harmonics);
        const target = 0.14 + 0.86 * level;
        scale[index] += (target - scale[index]) * smooth;
        bar.style.transform = `scaleY(${scale[index]})`;
      });

      frame = window.requestAnimationFrame(draw);
    }

    frame = window.requestAnimationFrame(draw);
    return () => {
      window.cancelAnimationFrame(frame);
      elements.forEach((bar) => { bar.style.removeProperty("transform"); });
    };
  }, [inView, reduced, state]);

  function requestState(next: VoiceWaveformState) {
    if (value === undefined) setLocalValue(next);
    onValueChange?.(next);
  }

  function rememberFocus() {
    focusAfterChange.current = Boolean(root.current?.contains(document.activeElement));
  }

  function startRecording() {
    rememberFocus();
    requestState("listening");
    onStart?.();
  }

  function cancelRecording() {
    rememberFocus();
    requestState("idle");
    onCancel?.();
  }

  async function sendRecording() {
    if (sendInFlight.current) return;
    sendInFlight.current = true;
    const elapsed = elapsedMs ?? (startedAt.current === null ? displayMs : offset.current + performance.now() - startedAt.current);
    const duration = Number.isFinite(elapsed) ? Math.max(0, elapsed) : 0;
    rememberFocus();
    requestState("processing");

    try {
      await onSend?.(duration);
      if (mounted.current && value === undefined) requestState("sent");
    } catch (error) {
      if (!mounted.current) return;
      if (value === undefined) requestState("idle");
      onSendError?.(error);
    } finally {
      sendInFlight.current = false;
    }
  }

  return (
    <div
      ref={root}
      tabIndex={-1}
      style={{ width }}
      className="relative w-fit max-w-full overflow-hidden rounded-full border border-border bg-card text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)] outline-none motion-safe:transition-[width] motion-safe:duration-[240ms] motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)]"
      onBlur={(event) => { if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) focusAfterChange.current = false; }}
      onKeyDown={(event) => {
        if (state !== "listening" || event.key !== "Escape") return;
        event.preventDefault();
        event.stopPropagation();
        cancelRecording();
      }}
    >
      <div ref={content} className="flex h-11 w-max items-center">
        {state === "idle" && (
          <button data-voice-primary type="button" onClick={startRecording} className={`flex h-full items-center gap-2 rounded-full px-3.5 text-[13px] hover:bg-muted hover:ring-1 hover:ring-inset hover:ring-border/70 ${FOCUS} ${PRESS}`}>
            <Mic aria-hidden="true" className="size-4" />
            <span className="max-w-32 truncate">{labels.start}</span>
          </button>
        )}
        {state === "listening" && (
          <div className="flex items-center gap-2 px-1.5">
            <button type="button" aria-label={labels.cancel} onClick={cancelRecording} className={`grid size-7 shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground hover:ring-1 hover:ring-inset hover:ring-border/70 ${FOCUS} ${PRESS}`}>
              <X aria-hidden="true" className="size-4" />
            </button>
            <div ref={bars} aria-hidden="true" className="flex h-6 w-[74px] shrink-0 items-center justify-between">
              {BARS.map((index) => (
                <span
                  key={index}
                  className="h-5 w-[2px] origin-center rounded-full bg-foreground motion-safe:[transform:scaleY(0.25)]"
                  style={{ height: reduced ? 5 + (index * 7) % 12 : undefined }}
                />
              ))}
            </div>
            <span className="min-w-[5ch] whitespace-nowrap font-mono text-[12px] tabular-nums text-muted-foreground">
              <span className="sr-only">{labels.elapsed} </span>
              {clockText(elapsedMs ?? displayMs)}
            </span>
            <button data-voice-primary type="button" aria-label={labels.send} onClick={() => { void sendRecording(); }} className={`grid size-8 shrink-0 place-items-center rounded-full bg-foreground text-background ${FOCUS} ${PRESS}`}>
              <Send aria-hidden="true" className="size-3.5" />
            </button>
          </div>
        )}
        {state === "processing" && (
          <div aria-hidden="true" className="flex items-center gap-2 px-3.5 text-[13px]">
            <LoaderCircle className={`size-4 text-muted-foreground ${inView ? "motion-safe:animate-spin" : ""}`} />
            <span className="max-w-36 truncate">{labels.processing}</span>
          </div>
        )}
        {state === "sent" && (
          <button data-voice-primary type="button" aria-label={`${labels.sent}. ${labels.recordAgain}`} onClick={startRecording} className={`flex h-full items-center gap-2 rounded-full px-3.5 text-[13px] hover:bg-muted hover:ring-1 hover:ring-inset hover:ring-border/70 ${FOCUS} ${PRESS}`}>
            <Check aria-hidden="true" className="size-4 text-emerald-700 dark:text-emerald-400" />
            <span className="max-w-32 truncate">{labels.sent}</span>
          </button>
        )}
      </div>
      <span role="status" className="sr-only">
        {state === "listening" ? labels.listening : state === "processing" ? labels.processing : state === "sent" ? labels.sent : ""}
      </span>
    </div>
  );
}
