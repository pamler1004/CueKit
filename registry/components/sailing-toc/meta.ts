import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "sailing-toc",
  componentName: "SailingToc",
  category: "navigation",
  name: {
    zh: "航迹目录",
    en: "Sailing Table of Contents",
  },
  description: {
    zh: "左侧带连续 SVG 阶梯航线的高质感多级目录：航线随二级 / 三级标题逐级折入，当前章节的高亮线段沿路径平滑滑行。可跟随滚动容器自动定位，点击条目平滑跳转，支持方向键与 Home / End。",
    en: "A nested table of contents with a continuous stepped SVG rail that folds inward for level-2 and level-3 headings. The active stroke glides along the path as you scroll or pick an entry. Keyboard and reduced-motion friendly.",
  },
  dependencies: ["motion", "lucide-react"],
  usage: `import { SailingToc } from "@/components/cuekit/sailing-toc";

export function Example() {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  return (
    <div className="flex gap-6">
      <SailingToc
        ariaLabel="文档目录"
        scrollRef={scrollRef}
        items={[
          { id: "intro", label: "简介" },
          { id: "install", label: "安装", level: 2 },
          { id: "tokens", label: "设计令牌", level: 3 },
          { id: "publish", label: "发布" },
        ]}
      />
      <div ref={scrollRef} className="overflow-y-auto">
        <h2 data-toc-id="intro">简介</h2>
        <h3 data-toc-id="install">安装</h3>
        <h4 data-toc-id="tokens">设计令牌</h4>
        <h2 data-toc-id="publish">发布</h2>
      </div>
    </div>
  );
}`,
  recreationPrompt: `Create a standalone React 19 + Tailwind CSS v4 + Motion component named SailingToc, strictly following CueKit's Design Constitution.
Requirements:
- Items carry id, label, and an optional level (1–3). Measure every entry with offsetTop / offsetHeight and build ONE continuous SVG polyline that runs down the left edge at x = 6 / 15 / 24 px per level, turning with sampled rounded corners (radius up to 4px). Dashed base stroke plus two small end dots.
- Draw the active stroke as a second path animated with strokeDasharray / strokeDashoffset MotionValues (a 10–20px segment centred on the active item's cumulative path length), driven by a spring (stiffness 380, damping 36) so it glides along the path instead of jumping.
- A ResizeObserver re-measures the rail when headings wrap or the container resizes and snaps the stroke without animating.
- Optional scrollRef: follow a scroll container whose headings carry data-toc-id. The last heading above the anchor offset is active; lock on the clicked target during the smooth jump, release when reached or when the user wheels, touches, or presses a key.
- Roving tabindex with ArrowUp, ArrowDown, Home, End; aria-current="location" on the active entry. Reduced motion jumps directly. Clean up every observer, frame, timer, and listener.`,
  props: [
    {
      name: "items",
      type: "SailingTocItem[]",
      description: { zh: "目录条目：id、label、level（1–3）", en: "Outline entries: id, label, level (1–3)" },
    },
    {
      name: "activeId",
      type: "string",
      description: { zh: "受控当前章节 id", en: "Controlled active heading id" },
    },
    {
      name: "defaultActiveId",
      type: "string",
      description: { zh: "非受控初始章节 id", en: "Initial active id when uncontrolled" },
    },
    {
      name: "onActiveChange",
      type: "(id: string, index: number) => void",
      description: { zh: "当前章节变化（滚动跟随或点击）时触发", en: "Fired when the active heading changes by scroll or click" },
    },
    {
      name: "scrollRef",
      type: "React.RefObject<HTMLElement | null>",
      description: {
        zh: "要跟随的滚动容器；内部标题需带 data-toc-id。缺省时仅由点击驱动",
        en: "Scroll container to follow; its headings need data-toc-id. Click-driven when omitted",
      },
    },
    {
      name: "offset",
      type: "number",
      defaultValue: "16",
      description: { zh: "标题距容器顶部多少像素时视为当前章节", en: "Anchor distance from the container top" },
    },
    {
      name: "ariaLabel",
      type: "string",
      defaultValue: '"目录"',
      description: { zh: "nav 的无障碍名称", en: "Accessible name of the nav landmark" },
    },
    {
      name: "className",
      type: "string",
      description: { zh: "根容器附加类名", en: "Extra class on the root" },
    },
  ],
  discovery: {
    category: "navigation",
    useCases: [
      "长文文档、 changelog、设计规范页的侧边目录",
      "随滚动自动定位当前章节的多级标题导航",
      "Nested docs outline with a stepped rail that tracks the active heading",
      "In-page anchor navigation for a scrollable article pane",
    ],
    searchTerms: [
      "table of contents",
      "toc",
      "outline",
      "sidebar",
      "scrollspy",
      "nested headings",
      "anchor nav",
      "svg rail",
      "stepped polyline",
      "目录",
      "侧边栏",
      "多级标题",
      "章节导航",
      "滚动跟随",
      "锚点",
      "航线",
      "文档",
    ],
    visualTags: ["minimal", "neutral", "linear", "docs", "dark-light"],
    interactions: ["click", "scroll", "keyboard", "arrow-keys", "path-dash", "reduced-motion"],
    caveat:
      "标题需要稳定且唯一的 id，并与滚动容器中的 data-toc-id 一一对应；滚动跟随只针对传入的容器（不支持 window）。级别固定为三层。目录高度由内容决定，超长文档请在外层自行限制高度并滚动。",
  },
  stageHeight: 440,
};
