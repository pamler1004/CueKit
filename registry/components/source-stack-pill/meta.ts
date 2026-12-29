import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "source-stack-pill",
  componentName: "SourceStackPill",
  category: "ai-feedback",
  name: {
    zh: "来源堆叠胶囊",
    en: "Source Stack Pill",
  },
  description: {
    zh: "用 3–4 枚叠放的中性字母徽章加数量汇总 AI 回答的引用来源，悬停时快阻尼扇形展开；点击弹出毛玻璃来源面板，列出域名、标题、引文、相关度与核实标记。",
    en: "Summarizes the sources behind an AI answer as three or four stacked neutral monogram badges plus a count. They fan out on hover with a fast-damped spring; clicking opens a frosted panel with domain, title, excerpt, relevance score and a verified mark.",
  },
  dependencies: ["motion", "lucide-react"],
  usage: `import { SourceStackPill } from "@/components/cuekit/source-stack-pill";

export function Example() {
  return (
    <SourceStackPill
      sources={[
        { id: "a", domain: "react.dev", title: "React reference", url: "https://react.dev/reference/react", relevance: 0.98, verified: true },
        { id: "b", domain: "tailwindcss.com", title: "Utility classes", relevance: 0.95 },
        { id: "c", domain: "motion.dev", title: "Spring animations", relevance: 0.93 },
      ]}
      onOpenChange={(open) => console.log(open)}
    />
  );
}`,
  recreationPrompt: `Create a standalone React + Tailwind CSS v4 + Motion component named SourceStackPill.
Requirements:
- A compact pill (h-8, rounded-full, bg-card, whisper hairline ring) holding 3–4 overlapping neutral monogram badges (bg-muted, ring in the card color), a font-mono tabular count ("5 处来源") and a chevron.
- On hover or while open the badges fan out: each badge only translates and the track animates its measured pixel width. Open on a spring of stiffness 440 / damping 33; close about a third faster with a short ease-in. Never scale text.
- Clicking toggles a frosted source panel rendered through a manual native popover so it escapes overflow clipping. Position it centered under the pill with fixed coordinates, clamp it to the viewport and flip above when short on space; reposition on scroll and resize.
- The panel lists source cards: monogram, domain, title, quoted excerpt, tabular relevance percentage and a tiny verified indicator. Absolute http(s) URLs become links in a new tab.
- Close on outside pointerdown or Escape, return focus to the trigger, ArrowDown moves focus into the first card. Controlled/uncontrolled open, labels override, prefers-reduced-motion, full listener cleanup.`,
  props: [
    {
      name: "sources",
      type: "readonly SourceItem[]",
      description: { zh: "来源列表：id、域名、标题，可选 URL、引文、0–1 相关度、核实标记与自定义字母", en: "Source records with domain and title, plus optional URL, excerpt, relevance, verified flag and monogram" },
    },
    {
      name: "maxMonograms",
      type: "number",
      defaultValue: "3",
      description: { zh: "加号溢出徽章前最多显示的字母徽章数", en: "Monogram badges shown before the \"+n\" overflow badge" },
    },
    {
      name: "open",
      type: "boolean",
      description: { zh: "受控的打开状态；省略则组件自管", en: "Controlled open state; omit for uncontrolled use" },
    },
    {
      name: "defaultOpen",
      type: "boolean",
      defaultValue: "false",
      description: { zh: "非受控模式的初始打开状态", en: "Initial open state in uncontrolled mode" },
    },
    {
      name: "onOpenChange",
      type: "(open: boolean) => void",
      description: { zh: "点击、外部点击或 Esc 请求切换时触发", en: "Fires when a click, outside press or Escape requests a change" },
    },
    {
      name: "labels",
      type: "Partial<SourceStackPillLabels>",
      description: { zh: "覆盖数量单位、面板标题、匹配与核实文案（内置为中文）", en: "Overrides count unit, panel title, match and verified copy (built-in copy is Chinese)" },
    },
    {
      name: "className",
      type: "string",
      description: { zh: "根容器附加类名", en: "Extra class on the root" },
    },
  ],
  discovery: {
    category: "feedback",
    useCases: [
      "在 AI 回答底部汇总并展开查看引用来源",
      "RAG 结果旁展示相关度评分与核实状态",
      "回答正文里的紧凑来源入口，悬停先预览有哪些站点",
      "Summarize and inspect the citations behind an AI answer",
      "Show retrieval relevance scores next to generated text",
    ],
    searchTerms: [
      "sources",
      "citations",
      "references",
      "stacked avatars",
      "avatar stack",
      "monogram",
      "pill",
      "popover",
      "relevance score",
      "verified",
      "RAG",
      "provenance",
      "来源",
      "引用",
      "出处",
      "堆叠头像",
      "胶囊",
      "相关度",
      "核实",
    ],
    visualTags: ["neutral", "pill", "stacked", "frosted", "popover", "compact", "dark-light"],
    interactions: ["hover", "click", "fan-out", "popover", "outside-click", "escape", "arrow-keys", "external-link", "reduced-motion"],
    caveat: "面板依赖原生 Popover API 进入顶层以避开祖先 overflow 裁剪；不支持的浏览器会退回普通 fixed 定位，此时带 transform 或 overflow 的祖先可能裁切面板。来源元数据需由调用方提供并自行核实，组件不做抓取。",
  },
  stageHeight: 320,
};
