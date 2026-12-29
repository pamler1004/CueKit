import { gsap } from "gsap";
import { useCallback, useLayoutEffect, useRef } from "react";
import { flushSync } from "react-dom";

export type TransitionLocale = "zh" | "en";

type Rect = { x: number; y: number; width: number; height: number };
type TextSnapshot = {
  node: HTMLElement;
  text: string;
  rect: Rect;
  copy: HTMLElement;
  isSurface: boolean;
};

type PillSnapshot = {
  node: HTMLElement;
  before: Rect;
};

const SKIP_SELECTOR =
  "pre,code,script,style,textarea,input,select,svg,[inert],[aria-hidden='true'],[data-language-ghosts],[data-language-toggle]";
const PANEL_SELECTOR =
  "main section,main > article,[data-component-card] > :first-child,[data-component-demo-panel],footer";
const PILL_SELECTOR = "header nav button, main button, main a, [role='tab']";

const TEXT_GHOST_STYLES = [
  "fontFamily",
  "fontSize",
  "fontWeight",
  "fontStyle",
  "lineHeight",
  "letterSpacing",
  "textAlign",
  "textTransform",
  "textWrap",
  "whiteSpace",
  "color",
  "padding",
  "boxSizing",
  "display",
  "listStyle",
  "alignItems",
  "justifyContent",
  "gap",
  "overflow",
  "textOverflow",
] as const;

const readText = (node: HTMLElement) =>
  node.textContent?.trim().replace(/\s+/g, " ") ?? "";

const readRect = (node: Element): Rect => {
  const box = node.getBoundingClientRect();
  return { x: box.x, y: box.y, width: box.width, height: box.height };
};

function isVisible(node: Element) {
  const box = node.getBoundingClientRect();
  if (
    box.width <= 1 ||
    box.height <= 1 ||
    box.bottom <= 0 ||
    box.top >= window.innerHeight ||
    box.right <= 0 ||
    box.left >= window.innerWidth
  ) {
    return false;
  }
  const css = getComputedStyle(node);
  return css.visibility === "visible" && css.opacity !== "0";
}

function hasVisibleChrome(node: HTMLElement, css: CSSStyleDeclaration): boolean {
  const tag = node.tagName;
  if (tag === "BUTTON" || tag === "A" || node.getAttribute("role") === "tab") {
    return true;
  }
  const bg = css.backgroundColor;
  const hasBg = bg !== "" && bg !== "transparent" && bg !== "rgba(0, 0, 0, 0)";
  const hasBorder =
    parseFloat(css.borderTopWidth) > 0 ||
    parseFloat(css.borderBottomWidth) > 0 ||
    parseFloat(css.borderLeftWidth) > 0 ||
    parseFloat(css.borderRightWidth) > 0;
  return hasBg || hasBorder;
}

function captureText(): TextSnapshot[] {
  const nodes = new Set<HTMLElement>();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    if (!walker.currentNode.textContent?.trim()) continue;
    let node = walker.currentNode.parentElement;
    if (!node || node.closest(SKIP_SELECTOR)) continue;
    while (getComputedStyle(node).display === "inline" && node.parentElement) {
      node = node.parentElement;
    }
    if (
      node === document.body ||
      node.closest(SKIP_SELECTOR) ||
      node.querySelector("input,textarea,pre,code,canvas,video,iframe") ||
      !isVisible(node)
    ) {
      continue;
    }
    nodes.add(node);
  }

  return [...nodes]
    .filter((node) => {
      for (let parent = node.parentElement; parent; parent = parent.parentElement) {
        if (nodes.has(parent)) return false;
      }
      return true;
    })
    .map((node) => {
      const copy = node.cloneNode(true) as HTMLElement;
      const css = getComputedStyle(node);
      const isSurface = hasVisibleChrome(node, css);

      for (const prop of TEXT_GHOST_STYLES) {
        copy.style[prop] = css[prop];
      }

      // Never clone button/pill chrome (backgrounds, borders, shadows, or SVG icons)
      // into a flying ghost box — only the pure typography dissolves cleanly.
      copy.style.backgroundColor = "transparent";
      copy.style.backgroundImage = "none";
      copy.style.border = "none";
      copy.style.boxShadow = "none";
      copy.style.outline = "none";

      copy.removeAttribute("id");
      copy.removeAttribute("data-language-toggle");
      copy.querySelectorAll("[data-language-toggle]").forEach((child) => {
        child.removeAttribute("data-language-toggle");
      });
      copy.querySelectorAll("[id]").forEach((child) => child.removeAttribute("id"));
      if (isSurface) {
        copy.querySelectorAll<SVGElement>("svg").forEach((svg) => {
          svg.style.visibility = "hidden";
        });
      }

      const box = readRect(node);
      Object.assign(copy.style, {
        position: "absolute",
        left: `${box.x}px`,
        top: `${box.y}px`,
        width: `${box.width}px`,
        height: `${box.height}px`,
        margin: "0",
        transform: "none",
        animation: "none",
        transition: "none",
        pointerEvents: "none",
      });
      return { node, text: readText(node), rect: box, copy, isSurface };
    });
}

function capturePills(): PillSnapshot[] {
  const pills = [...document.querySelectorAll<HTMLElement>(PILL_SELECTOR)].filter(
    (node) =>
      !node.closest(SKIP_SELECTOR) &&
      !node.closest("[data-component-demo-panel]") &&
      isVisible(node),
  );

  return pills.map((node) => ({
    node,
    before: readRect(node),
  }));
}

/**
 * Cue Optical Focus — CueKit's signature language transition.
 * Radiates a soft optical rack-focus wave from the language trigger button,
 * smoothly FLIP-morphing button/pill widths and section heights while typography
 * dissolves along its natural geometric vector with a refined 1.4px lens defocus.
 */
export function useLanguageTransition(
  locale: TransitionLocale,
  route: string,
  commit: (next: TransitionLocale) => void,
) {
  const activeCleanup = useRef<(() => void) | null>(null);

  useLayoutEffect(() => () => activeCleanup.current?.(), [route]);

  return useCallback(
    (next: TransitionLocale) => {
      activeCleanup.current?.();
      if (next === locale) return;

      const root = document.documentElement;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
      if (reduced.matches || document.hidden || root.hasAttribute("data-cuekit-theme-iris")) {
        commit(next);
        return;
      }

      const trigger = document.querySelector<HTMLElement>("[data-language-toggle]");
      const triggerBox = trigger ? readRect(trigger) : null;
      const originX = triggerBox ? triggerBox.x + triggerBox.width / 2 : window.innerWidth - 96;
      const originY = triggerBox ? triggerBox.y + triggerBox.height / 2 : 28;
      const maxDist = Math.max(
        1,
        Math.hypot(
          Math.max(originX, window.innerWidth - originX),
          Math.max(originY, window.innerHeight - originY),
        ),
      );

      const snapshots = captureText();
      const pills = capturePills();
      const focused =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;
      const panels = [...document.querySelectorAll<HTMLElement>(PANEL_SELECTOR)]
        .filter((node) => !node.closest(SKIP_SELECTOR) && isVisible(node))
        .map((node) => ({ node, before: readRect(node) }));

      const previousAnchor = root.style.overflowAnchor;
      root.style.overflowAnchor = "none";

      flushSync(() => commit(next));

      const pairs = snapshots
        .filter(
          (snapshot) =>
            snapshot.node.isConnected &&
            readText(snapshot.node) !== snapshot.text &&
            snapshot.node.getClientRects().length > 0 &&
            getComputedStyle(snapshot.node).visibility === "visible",
        )
        .map((snapshot) => {
          const after = readRect(snapshot.node);
          const cx = snapshot.rect.x + snapshot.rect.width / 2;
          const cy = snapshot.rect.y + snapshot.rect.height / 2;
          const dist = Math.hypot(cx - originX, cy - originY);
          return { ...snapshot, after, dist };
        });

      const movingPanels = panels
        .filter((panel) => panel.node.isConnected)
        .map((panel) => ({
          ...panel,
          after: readRect(panel.node),
          transform: getComputedStyle(panel.node).transform,
        }))
        .filter((panel) => Math.abs(panel.before.y - panel.after.y) > 1);

      const movingNodes = new Set(movingPanels.map((p) => p.node));
      const layoutRoots = movingPanels.filter((panel) => {
        for (let parent = panel.node.parentElement; parent; parent = parent.parentElement) {
          if (movingNodes.has(parent)) return false;
        }
        return true;
      });

      const morphingPills = pills
        .filter((pill) => pill.node.isConnected && isVisible(pill.node))
        .map((pill) => ({
          ...pill,
          after: readRect(pill.node),
        }))
        .filter(
          (pill) =>
            Math.abs(pill.after.width - pill.before.width) > 1.5 &&
            Math.abs(pill.after.height - pill.before.height) < 6 &&
            Math.abs(pill.after.y - pill.before.y) < 6,
        );

      if (!pairs.length) {
        root.style.overflowAnchor = previousAnchor;
        return;
      }

      const committedScroll = { x: window.scrollX, y: window.scrollY };
      const layer = document.createElement("div");
      layer.dataset.languageGhosts = "";
      layer.setAttribute("aria-hidden", "true");
      layer.inert = true;
      Object.assign(layer.style, {
        position: "fixed",
        inset: "0",
        zIndex: "40",
        pointerEvents: "none",
        overflow: "visible",
      });

      const headerLayer = layer.cloneNode(false) as HTMLDivElement;
      headerLayer.dataset.languageGhosts = "header";
      headerLayer.style.zIndex = "10000";

      for (const pair of pairs) {
        (pair.node.closest("header") ? headerLayer : layer).append(pair.copy);
      }
      document.body.append(layer, headerLayer);
      root.dataset.languageTransition = "optical-focus";

      let context: gsap.Context | null = null;
      let startFrame = 0;
      const layoutAnimations: Animation[] = [];

      const finish = () => {
        cancelAnimationFrame(startFrame);
        layoutAnimations.forEach((anim) => anim.cancel());
        context?.revert();
        context = null;
        layer.remove();
        headerLayer.remove();
        delete root.dataset.languageTransition;
        activeCleanup.current = null;
        window.removeEventListener("resize", finish);
        window.removeEventListener("scroll", onScroll, true);
        document.removeEventListener("pointerdown", finish, true);
        document.removeEventListener("keydown", finish, true);
        document.removeEventListener("visibilitychange", finish);
        reduced.removeEventListener("change", finish);
        root.style.overflowAnchor = previousAnchor;
        if (focused?.isConnected && isVisible(focused)) {
          focused.focus({ preventScroll: true });
        }
      };

      const onScroll = (event: Event) => {
        const pageScroll =
          event.target === document || event.target === root || event.target === window;
        if (
          !pageScroll ||
          Math.abs(window.scrollY - committedScroll.y) > 1 ||
          Math.abs(window.scrollX - committedScroll.x) > 1
        ) {
          finish();
        }
      };

      activeCleanup.current = finish;
      window.addEventListener("resize", finish);
      window.addEventListener("scroll", onScroll, { capture: true, passive: true });
      document.addEventListener("pointerdown", finish, true);
      document.addEventListener("keydown", finish, true);
      document.addEventListener("visibilitychange", finish);
      reduced.addEventListener("change", finish);

      context = gsap.context(() => {
        gsap.set(
          pairs.map((pair) => pair.copy),
          { filter: "blur(0px)" },
        );

        const timeline = gsap.timeline({ paused: true, onComplete: finish });
        const ease = gsap.parseEase("power3.inOut");

        const layoutMotion = (
          node: Element,
          frame: (progress: number) => Keyframe,
          duration = 480,
        ) => {
          const keyframes = Array.from({ length: 33 }, (_, i) => ({
            offset: i / 32,
            ...frame(ease(i / 32)),
          }));
          const animation = node.animate(keyframes, { duration, fill: "both" });
          animation.pause();
          animation.currentTime = 0;
          layoutAnimations.push(animation);
        };

        // 1. Smooth section / card vertical FLIP when line wraps differ across languages
        for (const panel of layoutRoots) {
          const dy = panel.before.y - panel.after.y;
          const original = panel.transform === "none" ? "" : ` ${panel.transform}`;
          layoutMotion(panel.node, (progress) => ({
            transform: `translate3d(0, ${dy * (1 - progress)}px, 0)${original}`,
          }));
        }

        // 2. Smooth interactive pill / button width FLIP (flexbox carries icons cleanly)
        for (const pill of morphingPills) {
          const dw = pill.after.width - pill.before.width;
          layoutMotion(
            pill.node,
            (progress) => ({
              width: `${pill.before.width + dw * progress}px`,
              minWidth: "0px",
              flexShrink: "0",
              overflow: "hidden",
            }),
            440,
          );
        }

        // 3. Spatial optical rack-focus wave radiating from the language toggle
        pairs.forEach((pair) => {
          const delay = Math.min(0.13, (pair.dist / maxDist) * 0.13);
          const dx = pair.after.x - pair.rect.x;
          const dy = pair.after.y - pair.rect.y;
          const dist = Math.hypot(dx, dy);

          // Follow the natural layout displacement vector (clamped to 10px),
          // or settle gently by 3px when the element stays anchored in place.
          let tx = 0;
          let ty = -3;
          if (dist > 1.5) {
            const travel = Math.min(dist, 10);
            tx = (dx / dist) * travel;
            ty = (dy / dist) * travel;
          }

          const insideMovedPanel = layoutRoots.some((panel) => panel.node.contains(pair.node));
          if (insideMovedPanel) {
            layoutMotion(pair.copy, (progress) => ({
              transform: `translate3d(${dx * progress}px, ${dy * progress}px, 0)`,
            }));
            timeline.to(
              pair.copy,
              { autoAlpha: 0, filter: "blur(1.6px)", duration: 0.24, ease: "power2.out" },
              delay,
            );
            if (!pair.isSurface) {
              timeline.fromTo(
                pair.node,
                { autoAlpha: 0, filter: "blur(1.6px)" },
                { autoAlpha: 1, filter: "blur(0px)", duration: 0.38, ease: "power3.out" },
                delay + 0.11,
              );
            }
            return;
          }

          // Outgoing transparent typography ghost dissolves smoothly with rack-focus blur
          timeline.to(
            pair.copy,
            {
              x: tx,
              y: ty,
              autoAlpha: 0,
              filter: "blur(1.6px)",
              duration: 0.24,
              ease: "power2.out",
            },
            delay,
          );

          // Keep button/pill surfaces solid (never blink their background fill);
          // pure text elements and inner label spans rack-focus in smoothly.
          if (!pair.isSurface) {
            timeline.fromTo(
              pair.node,
              { x: -tx, y: -ty, autoAlpha: 0, filter: "blur(1.6px)" },
              {
                x: 0,
                y: 0,
                autoAlpha: 1,
                filter: "blur(0px)",
                duration: 0.38,
                ease: "power3.out",
              },
              delay + 0.11,
            );
          }
        });

        if (layoutRoots.length || morphingPills.length) {
          timeline.to({}, { duration: 0.44 }, 0);
        }

        startFrame = requestAnimationFrame(() => {
          layoutAnimations.forEach((anim) => anim.play());
          timeline.play(0);
        });
      }, document.body);
    },
    [locale, commit],
  );
}
