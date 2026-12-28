"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, Sparkles } from "lucide-react";

export type RevealPreset = "mist" | "courtyard" | "observatory";

export interface AiImageRevealProps {
  progress: number;
  prompt?: string;
  src?: string;
  alt?: string;
  preset?: RevealPreset;
  children?: React.ReactNode;
  className?: string;
}

function ProceduralArt({ preset }: { preset: RevealPreset }) {
  if (preset === "courtyard") {
    return (
      <svg viewBox="0 0 640 400" className="size-full object-cover" aria-hidden="true">
        <defs>
          <linearGradient id="ck-cy-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#efe9df" />
            <stop offset="55%" stopColor="#dfd5c6" />
            <stop offset="100%" stopColor="#c9bba8" />
          </linearGradient>
          <linearGradient id="ck-cy-sun" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#d96b38" stopOpacity="0.92" />
            <stop offset="100%" stopColor="#f0a875" stopOpacity="0.45" />
          </linearGradient>
        </defs>
        <rect width="640" height="400" fill="url(#ck-cy-bg)" />
        <circle cx="468" cy="112" r="64" fill="url(#ck-cy-sun)" />
        <path d="M0 292 L640 232 L640 400 L0 400 Z" fill="#b7a793" />
        <rect x="74" y="102" width="186" height="238" rx="4" fill="#f7f3ec" />
        <path d="M126 340 V206 A41 41 0 0 1 208 206 V340 Z" fill="#2c2824" />
        <path d="M260 144 L390 184 L390 340 L260 340 Z" fill="#d3c5b3" />
        <polygon points="126,340 260,340 370,400 180,400" fill="#24201c" opacity="0.22" />
      </svg>
    );
  }

  if (preset === "observatory") {
    return (
      <svg viewBox="0 0 640 400" className="size-full object-cover" aria-hidden="true">
        <defs>
          <linearGradient id="ck-ob-sky" x1="0" y1="0" x2="0.4" y2="1">
            <stop offset="0%" stopColor="#0e111a" />
            <stop offset="60%" stopColor="#1b2236" />
            <stop offset="100%" stopColor="#2c3348" />
          </linearGradient>
          <radialGradient id="ck-ob-glow" cx="50%" cy="62%" r="48%">
            <stop offset="0%" stopColor="#818cf8" stopOpacity="0.42" />
            <stop offset="100%" stopColor="#818cf8" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="640" height="400" fill="url(#ck-ob-sky)" />
        <rect width="640" height="400" fill="url(#ck-ob-glow)" />
        <g fill="none" stroke="#e2e8f0" strokeOpacity="0.22">
          <circle cx="320" cy="40" r="145" strokeWidth="1" />
          <circle cx="320" cy="40" r="215" strokeWidth="1" strokeDasharray="4 6" />
          <circle cx="320" cy="40" r="290" strokeWidth="1" />
        </g>
        <circle cx="480" cy="96" r="2.2" fill="#f8fafc" />
        <circle cx="156" cy="84" r="1.8" fill="#cbd5e1" />
        <circle cx="238" cy="136" r="1.5" fill="#94a3b8" />
        <path d="M0 328 Q170 278 320 306 T640 296 L640 400 L0 400 Z" fill="#10131c" />
        <path d="M262 312 A58 58 0 0 1 378 312 Z" fill="#e2e8f0" fillOpacity="0.92" />
        <rect x="315" y="256" width="10" height="56" fill="#1b2236" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 640 400" className="size-full object-cover" aria-hidden="true">
      <defs>
        <linearGradient id="ck-ms-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#dfe7ee" />
          <stop offset="55%" stopColor="#edf1f4" />
          <stop offset="100%" stopColor="#d7dee5" />
        </linearGradient>
        <linearGradient id="ck-ms-m1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8fa1b3" />
          <stop offset="100%" stopColor="#b8c5d1" />
        </linearGradient>
        <linearGradient id="ck-ms-m2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4f6072" />
          <stop offset="100%" stopColor="#77899b" />
        </linearGradient>
        <linearGradient id="ck-ms-m3" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#26313c" />
          <stop offset="100%" stopColor="#171d24" />
        </linearGradient>
      </defs>
      <rect width="640" height="400" fill="url(#ck-ms-sky)" />
      <circle cx="488" cy="96" r="40" fill="#ffffff" fillOpacity="0.88" />
      <path d="M0 245 Q130 164 275 215 T640 198 L640 400 L0 400 Z" fill="url(#ck-ms-m1)" />
      <path d="M0 288 Q190 218 360 272 T640 250 L640 400 L0 400 Z" fill="url(#ck-ms-m2)" />
      <path d="M0 338 Q160 296 340 332 T640 318 L640 400 L0 400 Z" fill="url(#ck-ms-m3)" />
    </svg>
  );
}

function phaseLabel(p: number): string {
  if (p >= 100) return "生成完成";
  if (p >= 76) return "细节定影";
  if (p >= 38) return "去噪细化";
  return "潜在空间采样";
}

export function AiImageReveal({
  progress,
  prompt,
  src,
  alt = "AI generated artwork",
  preset = "mist",
  children,
  className = "",
}: AiImageRevealProps) {
  const reduced = Boolean(useReducedMotion());
  const clamped = Math.max(0, Math.min(100, progress));
  const ratio = clamped / 100;
  const done = clamped >= 100;
  const blurPx = reduced ? 0 : (1 - ratio) * (1 - ratio) * 24;
  const scale = reduced ? 1 : 1 + (1 - ratio) * 0.06;
  const veilOpacity = done ? 0 : Math.max(0, (1 - ratio) * 0.92);

  return (
    <div
      className={[
        "relative w-full max-w-[400px] overflow-hidden rounded-2xl border border-border bg-card shadow-[0_2px_12px_rgba(0,0,0,0.05)]",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div className="relative aspect-16/10 w-full overflow-hidden bg-muted">
        {/* Underlying Artwork */}
        <div
          className="size-full transition-[filter,transform] duration-150 ease-out"
          style={{
            filter: `blur(${blurPx.toFixed(1)}px) saturate(${(0.7 + ratio * 0.3).toFixed(2)})`,
            transform: `scale(${scale.toFixed(3)})`,
          }}
        >
          {children ? (
            children
          ) : src ? (
            <img src={src} alt={alt} className="size-full object-cover" />
          ) : (
            <ProceduralArt preset={preset} />
          )}
        </div>

        {/* Diffusion pixel-dot veil dissolving with progress */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-200"
          style={{
            opacity: veilOpacity,
            backgroundImage:
              "radial-gradient(rgba(255,255,255,0.45) 1px, transparent 1px), radial-gradient(rgba(0,0,0,0.12) 1px, transparent 1px)",
            backgroundSize: "10px 10px, 14px 14px",
            backgroundPosition: "0 0, 5px 5px",
            backdropFilter: reduced ? undefined : `blur(${((1 - ratio) * 8).toFixed(1)}px)`,
          }}
        />

        {/* Denoising scan frontier beam */}
        {!done && !reduced && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 h-10 -translate-y-1/2"
            style={{
              top: `${Math.min(98, Math.max(2, clamped))}%`,
              background:
                "linear-gradient(180deg, transparent 0%, rgba(255,255,255,0.55) 50%, transparent 100%)",
            }}
          >
            <div className="absolute inset-x-0 top-1/2 h-px bg-white/85 shadow-[0_0_12px_rgba(255,255,255,0.9)]" />
          </div>
        )}

        {/* Top-left floating status pill */}
        <div className="pointer-events-none absolute left-3 top-3">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={done ? "done" : "gen"}
              initial={reduced ? false : { opacity: 0, y: -4, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduced ? undefined : { opacity: 0, y: -4, scale: 0.94 }}
              transition={{ duration: 0.22 }}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/55 px-2.5 py-1 text-[11.5px] font-medium text-white backdrop-blur-md"
            >
              {done ? (
                <Check className="size-3 text-emerald-400" />
              ) : (
                <Sparkles className="size-3 animate-pulse text-white/90" />
              )}
              <span>{phaseLabel(clamped)}</span>
              {!done && (
                <span className="font-mono text-[11px] tabular-nums text-white/75">
                  {Math.round(clamped)}%
                </span>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Bottom hairline progress bar */}
        {!done && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] bg-black/25">
            <div
              className="h-full bg-white/90 transition-[width] duration-150 ease-out"
              style={{ width: `${clamped}%` }}
            />
          </div>
        )}
      </div>

      {prompt && (
        <div className="flex items-center justify-between gap-3 border-t border-border/70 px-3.5 py-2.5">
          <p className="truncate text-xs text-muted-foreground">{prompt}</p>
          <span className="shrink-0 font-mono text-[11px] tabular-nums text-muted-foreground">
            {done ? "1024×640" : `${Math.round(clamped)}%`}
          </span>
        </div>
      )}
    </div>
  );
}
