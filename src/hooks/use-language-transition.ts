import { gsap } from "gsap";
import { useCallback, useLayoutEffect, useRef } from "react";
import { flushSync } from "react-dom";

export type TransitionLocale = "zh" | "en";

export type LangMotionMode = "slot" | "wipe";

type Rect = { x: number; y: number; width: number; height: number };
type TextSnapshot = { node: HTMLElement; text: string; rect: Rect; copy: HTMLElement };

const SKIP_SELECTOR =
  "pre,code,script,style,textarea,input,select,svg,[inert],[aria-hidden='true'],[data-language-ghosts]";
const PANEL_SELECTOR =
  "main section,main > article,[data-component-card] > :first-child,[data-component-demo-panel]";
const GHOST_STYLES = [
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
  "backgroundColor",
  "border",
  "borderRadius",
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

const readText = (node: HTMLElement) => node.textContent?.trim().replace(/\s+/g, " ") ?? "";

const readRect = (node: HTMLElement): Rect => {
  const box = node.getBoundingClientRect();
  return { x: box.x, y: box.y, width: box.width, height: box.height };
};

function isVisible(node: HTMLElement) {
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
      for (const prop of GHOST_STYLES) {
        copy.style[prop] = css[prop];
      }
      copy.removeAttribute("id");
      copy.removeAttribute("data-language-toggle");
      copy.querySelectorAll("[data-language-toggle]").forEach((child) => child.removeAttribute("data-language-toggle"));
      copy.querySelectorAll("[id]").forEach((child) => child.removeAttribute("id"));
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
      return { node, text: readText(node), rect: box, copy };
    });
}

export function useLanguageTransition(
  locale: TransitionLocale,
  route: string,
  commit: (next: TransitionLocale) => void,
  defaultMode: LangMotionMode,
) {
  const activeCleanup = useRef<(() => void) | null>(null);

  useLayoutEffect(() => () => activeCleanup.current?.(), [route]);

  return useCallback(
    (next: TransitionLocale, mode = defaultMode) => {
      activeCleanup.current?.();
      if (next === locale) return;

      const root = document.documentElement;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
      if (reduced.matches || document.hidden || root.matches("[data-sweep], [data-cuekit-theme-iris]")) {
        commit(next);
        return;
      }

      const snapshots = captureText();
      const focused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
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
        .map((snapshot) => ({ ...snapshot, after: readRect(snapshot.node) }))
        .sort((a, b) => a.rect.y - b.rect.y);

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
      root.dataset.languageTransition = mode;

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
        const pageScroll = event.target === document || event.target === root || event.target === window;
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
        const timeline = gsap.timeline({ paused: true, onComplete: finish });
        const ease = gsap.parseEase("power3.inOut");

        const layoutMotion = (node: HTMLElement, frame: (progress: number) => Keyframe) => {
          const keyframes = Array.from({ length: 33 }, (_, i) => ({
            offset: i / 32,
            ...frame(ease(i / 32)),
          }));
          const animation = node.animate(keyframes, { duration: 550, fill: "both" });
          animation.pause();
          animation.currentTime = 0;
          layoutAnimations.push(animation);
        };

        for (const panel of layoutRoots) {
          const dy = panel.before.y - panel.after.y;
          const original = panel.transform === "none" ? "" : ` ${panel.transform}`;
          layoutMotion(panel.node, (progress) => ({
            transform: `translate3d(0, ${dy * (1 - progress)}px, 0)${original}`,
          }));
        }

        pairs.forEach((pair, index) => {
          const delay = (index / Math.max(1, pairs.length - 1)) * (mode === "slot" ? 0.10 : 0.12);
          if (layoutRoots.some((panel) => panel.node.contains(pair.node))) {
            const dx = pair.after.x - pair.rect.x;
            const dy = pair.after.y - pair.rect.y;
            // Keep FLIP independent of the slot's own translateY transform.
            layoutMotion(pair.copy, (progress) => ({
              translate: `${dx * progress}px ${dy * progress}px`,
            }));
          }

          if (mode === "slot") {
            timeline.to(pair.copy, { y: -8, autoAlpha: 0, duration: 0.22, ease: "power2.in" }, delay);
            timeline.fromTo(pair.node, { y: 8, autoAlpha: 0 },
              { y: 0, autoAlpha: 1, duration: 0.30, ease: "power3.out" }, delay + 0.10);
          } else {
            const full = "inset(0 0% 0 0%)";
            timeline.fromTo(pair.copy, { clipPath: full },
              { clipPath: "inset(0 0% 0 100%)", duration: 0.30, ease: "power2.inOut" }, delay);
            timeline.fromTo(pair.node, { clipPath: "inset(0 100% 0 0%)" },
              { clipPath: full, duration: 0.36, ease: "power2.out" }, delay);
          }
        });
        if (layoutRoots.length) timeline.to({}, { duration: 0.55 }, 0);

        startFrame = requestAnimationFrame(() => {
          layoutAnimations.forEach((anim) => anim.play());
          timeline.play(0);
        });
      }, document.body);
    },
    [locale, commit, defaultMode],
  );
}
