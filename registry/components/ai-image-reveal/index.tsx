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
          <linearGradient id="ck-cy-sky" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f3ede3" />
            <stop offset="52%" stopColor="#e5dac9" />
            <stop offset="100%" stopColor="#cfc0ab" />
          </linearGradient>
          <radialGradient id="ck-cy-sun" cx="74%" cy="28%" r="28%">
            <stop offset="0%" stopColor="#fff7eb" stopOpacity="0.95" />
            <stop offset="45%" stopColor="#e89a68" stopOpacity="0.58" />
            <stop offset="100%" stopColor="#e89a68" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="ck-cy-wall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#faf6f0" />
            <stop offset="100%" stopColor="#e7dfd3" />
          </linearGradient>
        </defs>
        <rect width="640" height="400" fill="url(#ck-cy-sky)" />
        <rect width="640" height="400" fill="url(#ck-cy-sun)" />
        <path d="M0 286 L640 236 L640 400 L0 400 Z" fill="#c3b29d" />
        <rect x="68" y="88" width="212" height="252" rx="2" fill="url(#ck-cy-wall)" />
        <path d="M132 340 V204 A42 42 0 0 1 216 204 V340 Z" fill="#2a2520" />
        <path d="M132 340 V204 A42 42 0 0 1 216 204 V340 Z" fill="none" stroke="#d8ccbc" strokeWidth="2" />
        <path d="M280 132 L416 174 L416 340 L280 340 Z" fill="#d9cbb9" />
        <polygon points="132,340 280,340 402,400 202,400" fill="#25201b" opacity="0.16" />
      </svg>
    );
  }

  if (preset === "observatory") {
    return (
      <svg viewBox="0 0 640 400" className="size-full object-cover" aria-hidden="true">
        <defs>
          <linearGradient id="ck-ob-sky" x1="0.2" y1="0" x2="0.6" y2="1">
            <stop offset="0%" stopColor="#090c14" />
            <stop offset="55%" stopColor="#141a2b" />
            <stop offset="100%" stopColor="#252e45" />
          </linearGradient>
          <radialGradient id="ck-ob-glow" cx="50%" cy="66%" r="52%">
            <stop offset="0%" stopColor="#94a3b8" stopOpacity="0.28" />
            <stop offset="55%" stopColor="#6366f1" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="640" height="400" fill="url(#ck-ob-sky)" />
        <rect width="640" height="400" fill="url(#ck-ob-glow)" />
        <g fill="none" stroke="#e2e8f0" strokeOpacity="0.18">
          <circle cx="320" cy="24" r="148" strokeWidth="1" />
          <circle cx="320" cy="24" r="222" strokeWidth="1" strokeDasharray="3 7" />
          <circle cx="320" cy="24" r="302" strokeWidth="0.9" />
        </g>
        <circle cx="484" cy="92" r="2" fill="#f8fafc" />
        <circle cx="152" cy="82" r="1.6" fill="#cbd5e1" />
        <circle cx="242" cy="142" r="1.4" fill="#94a3b8" />
        <circle cx="426" cy="158" r="1.2" fill="#94a3b8" />
        <path d="M0 326 Q170 282 320 304 T640 294 L640 400 L0 400 Z" fill="#0d111a" />
        <path d="M262 310 A58 58 0 0 1 378 310 Z" fill="#e5e9f0" fillOpacity="0.92" />
        <rect x="316" y="254" width="8" height="56" fill="#182034" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 640 400" className="size-full object-cover" aria-hidden="true">
      <defs>
        <linearGradient id="ck-ms-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#d9e2ec" />
          <stop offset="50%" stopColor="#ebeef2" />
          <stop offset="100%" stopColor="#d2dae2" />
        </linearGradient>
        <radialGradient id="ck-ms-sun" cx="76%" cy="24%" r="24%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.96" />
          <stop offset="55%" stopColor="#ffffff" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="ck-ms-m1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#90a2b4" />
          <stop offset="100%" stopColor="#bcc8d4" />
        </linearGradient>
        <linearGradient id="ck-ms-m2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#526476" />
          <stop offset="100%" stopColor="#7a8c9e" />
        </linearGradient>
        <linearGradient id="ck-ms-m3" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#26313c" />
          <stop offset="100%" stopColor="#141a21" />
        </linearGradient>
      </defs>
      <rect width="640" height="400" fill="url(#ck-ms-sky)" />
      <rect width="640" height="400" fill="url(#ck-ms-sun)" />
      <path d="M0 242 Q145 162 290 212 T640 194 L640 400 L0 400 Z" fill="url(#ck-ms-m1)" />
      <path d="M0 286 Q195 216 365 268 T640 248 L640 400 L0 400 Z" fill="url(#ck-ms-m2)" />
      <path d="M0 338 Q165 294 345 330 T640 316 L640 400 L0 400 Z" fill="url(#ck-ms-m3)" />
    </svg>
  );
}

const LATENT_PALETTES: Record<RevealPreset, string> = {
  mist: "radial-gradient(circle at 74% 26%, rgba(255,255,255,0.85), transparent 46%), radial-gradient(circle at 26% 78%, rgba(44,58,74,0.72), transparent 58%), linear-gradient(180deg, #cfd8e2 0%, #8e9fae 56%, #293440 100%)",
  courtyard: "radial-gradient(circle at 74% 28%, rgba(236,158,108,0.7), transparent 48%), radial-gradient(circle at 28% 72%, rgba(48,41,34,0.58), transparent 54%), linear-gradient(135deg, #efe7da 0%, #d4c4ae 60%, #9b8974 100%)",
  observatory: "radial-gradient(circle at 50% 62%, rgba(129,140,248,0.36), transparent 54%), linear-gradient(180deg, #0b0e17 0%, #1d253c 55%, #111520 100%)",
};

function phaseLabel(p: number): string {
  if (p >= 99.5) return "生成完成";
  if (p >= 74) return "细节定影";
  if (p >= 36) return "去噪细化";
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
  const done = clamped >= 99.5;

  // 100% GPU-composited reveal: zero per-frame CSS filter or backdrop-filter recalculation.
  // Crossfade a pre-blurred static soft layer + latent color mist into the sharp image along a smooth frontier.
  const softOpacity = reduced ? (done ? 0 : 0.4) : Math.pow(1 - ratio, 1.35);
  const mistOpacity = reduced ? 0 : Math.pow(1 - ratio, 2.2) * 0.85;
  const imageScale = reduced ? 1 : 1 + (1 - ratio) * 0.035;

  const artwork = children ? (
    children
  ) : src ? (
    <img src={src} alt={alt} className="size-full object-cover" />
  ) : (
    <ProceduralArt preset={preset} />
  );

  return (
    <div
      className={[
        "relative w-full max-w-[400px] overflow-hidden rounded-2xl border border-border bg-card shadow-[0_1px_2px_rgba(0,0,0,0.04)]",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div className="relative aspect-16/10 w-full overflow-hidden bg-muted">
        {/* Layer 1: Crisp final artwork (GPU transform only) */}
        <div
          className="size-full will-change-transform"
          style={{ transform: `scale(${imageScale.toFixed(4)})` }}
        >
          {artwork}
        </div>

        {/* Layer 2: Pre-blurred static soft layer (fixed blur, GPU opacity fade only -> silky 60/120fps) */}
        {!done && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-[-20px] will-change-[opacity]"
            style={{
              opacity: softOpacity,
              filter: reduced ? undefined : "blur(18px) saturate(1.08)",
            }}
          >
            {artwork}
          </div>
        )}

        {/* Layer 3: Latent atmospheric mist dissolving early */}
        {!done && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 will-change-[opacity]"
            style={{
              opacity: mistOpacity,
              backgroundImage: LATENT_PALETTES[preset],
            }}
          />
        )}

        {/* Layer 4: Smooth GPU translateY denoising scan frontier */}
        {!done && !reduced && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-full will-change-transform"
            style={{ transform: `translate3d(0, ${clamped.toFixed(2)}%, 0)` }}
          >
            <div className="relative -translate-y-1/2">
              <div className="h-14 w-full bg-gradient-to-b from-transparent via-white/25 to-transparent" />
              <div className="absolute inset-x-0 top-1/2 h-px bg-white/75 shadow-[0_0_12px_rgba(255,255,255,0.85)]" />
            </div>
          </div>
        )}

        {/* Top-left floating status pill — optically aligned baseline */}
        <div className="pointer-events-none absolute left-3 top-3">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={done ? "done" : "gen"}
              initial={reduced ? false : { opacity: 0, y: -3 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? undefined : { opacity: 0, y: -3 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="inline-flex h-7 items-center gap-2 rounded-full border border-white/20 bg-black/55 px-3 text-white backdrop-blur-md"
            >
              {done ? (
                <Check className="size-3.5 shrink-0 text-emerald-400" />
              ) : (
                <Sparkles className="size-3 shrink-0 text-white/90" />
              )}
              <span className="text-xs font-medium leading-none">{phaseLabel(clamped)}</span>
              {!done && (
                <>
                  <span className="h-3 w-px bg-white/25" aria-hidden="true" />
                  <span className="font-mono text-xs leading-none tabular-nums text-white/85">
                    {Math.round(clamped)}%
                  </span>
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Bottom hairline progress bar (GPU scaleX) */}
        {!done && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[2.5px] bg-black/25">
            <div
              className="h-full origin-left bg-white/90 will-change-transform"
              style={{ transform: `scaleX(${ratio.toFixed(4)})` }}
            />
          </div>
        )}
      </div>

      {prompt && (
        <div className="flex h-10 items-center justify-between gap-3 border-t border-border/70 px-3.5">
          <p className="truncate text-xs leading-none text-muted-foreground">{prompt}</p>
          <span className="shrink-0 font-mono text-xs leading-none tabular-nums text-muted-foreground">
            {done ? "1024×640" : `${Math.round(clamped)}%`}
          </span>
        </div>
      )}
    </div>
  );
}
