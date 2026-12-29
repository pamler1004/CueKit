import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "text-scramble-morph",
  componentName: "TextScrambleMorph",
  category: "creative-motion",
  name: {
    zh: "字符解码形变",
    en: "Text Scramble Morph",
  },
  description: {
    zh: "基于 requestAnimationFrame 的字形解码过渡引擎，拉丁数字与中日韩全角字符按等宽字池分区翻滚，辅以最小宽度锁定与 tabular-nums 杜绝横向抖动。",
    en: "A requestAnimationFrame-driven glyph scramble transition between strings that keeps Latin, numerals, and CJK rock-steady via matched-width glyph pools, reserved width locking, and tabular-nums.",
  },
  dependencies: [],
  usage: `import { useState } from "react";
import { TextScrambleMorph } from "@/components/cuekit/text-scramble-morph";

export function Example() {
  const [status, setStatus] = useState("Synthesizing plan");

  return (
    <button onClick={() => setStatus((s) => (s === "Synthesizing plan" ? "Ready to deploy" : "Synthesizing plan"))}>
      <TextScrambleMorph text={status} duration={520} />
    </button>
  );
}`,
  recreationPrompt: `Create a standalone zero-dependency React + Tailwind CSS v4 component named TextScrambleMorph strictly following CueKit's Design Constitution.
Requirements:
- Smooth requestAnimationFrame-driven glyph scramble transition between previous and next text strings, interpolating string length and sweeping a left-to-right cubic ease-out resolve frontier.
- Supports both Latin/digits and CJK characters without horizontal layout jitter: use separate width-matched ASCII and CJK glyph pools, apply tabular-nums, and lock min-width during active transitions.
- Supports trigger modes: "change" (default, runs whenever text changes), "hover" (also scrambles on pointer enter / focus), and "click" (also scrambles on click / Enter / Space with proper button role and focus-visible ring).
- Configurable duration (ms), charset, cjkCharset, scrambleOnMount, playKey, onComplete, and semantic HTML tag via as ("span" | "p" | "h1" | "h2" | "h3" | "div").
- Renders the real text in an sr-only span while visual glyphs are aria-hidden="true". Respects prefers-reduced-motion by settling immediately without rAF and cleans up animation frames and media listeners on unmount.`,
  props: [
    {
      name: "text",
      type: "string",
      description: {
        zh: "目标展示文本，变更时自动触发平滑字形解码",
        en: "Target text to display; changing it triggers a scramble morph",
      },
    },
    {
      name: "trigger",
      type: '"change" | "hover" | "click"',
      defaultValue: '"change"',
      description: {
        zh: "交互触发方式：文本变更、悬停重播或点击重播",
        en: "Interaction trigger mode: prop change, pointer hover, or click/keyboard",
      },
    },
    {
      name: "duration",
      type: "number",
      defaultValue: "520",
      description: {
        zh: "解码过渡时长（毫秒）",
        en: "Total scramble morph duration in milliseconds",
      },
    },
    {
      name: "charset",
      type: "string",
      defaultValue: '"ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/+-_"',
      description: {
        zh: "拉丁字母与数字槽位使用的混淆字符集",
        en: "Scramble glyph pool used for Latin and numeric characters",
      },
    },
    {
      name: "cjkCharset",
      type: "string",
      defaultValue: '"甲乙丙丁戊己庚辛壬癸子丑寅卯辰巳午未申酉戌亥一二三四五六七八九十"',
      description: {
        zh: "中日韩全角字符槽位使用的等宽混淆字符集",
        en: "Full-width glyph pool used for CJK characters to avoid horizontal jitter",
      },
    },
    {
      name: "as",
      type: '"span" | "p" | "h1" | "h2" | "h3" | "div"',
      defaultValue: '"span"',
      description: {
        zh: "外层渲染的语义化 HTML 标签",
        en: "Semantic wrapper element tag",
      },
    },
    {
      name: "scrambleOnMount",
      type: "boolean",
      defaultValue: "false",
      description: {
        zh: "是否在首次挂载时立即执行一次解码入场",
        en: "Whether to run an initial scramble animation on mount",
      },
    },
    {
      name: "playKey",
      type: "number | string",
      description: {
        zh: "外部重播键，值变化时强制重放解码动画",
        en: "Imperative replay key; changing it restarts the scramble animation",
      },
    },
    {
      name: "onComplete",
      type: "() => void",
      description: {
        zh: "解码完全落位后的回调函数",
        en: "Callback invoked once all glyphs have settled",
      },
    },
    {
      name: "className",
      type: "string",
      description: {
        zh: "附加自定义样式类",
        en: "Additional utility classes",
      },
    },
  ],
  discovery: {
    category: "motion",
    useCases: [
      "AI 状态标题、模型名称与指标数字切换时的精密解码过渡",
      "导航链接与作品集标题的悬停字符翻滚微交互",
      "Zero-jitter text morph transition for Latin, numeric telemetry, and CJK strings",
      "Scramble-on-hover or scramble-on-click kinetic typography headline",
    ],
    searchTerms: [
      "text",
      "scramble",
      "morph",
      "decode",
      "cipher",
      "kinetic",
      "typography",
      "glyph",
      "cjk",
      "字符",
      "解码",
      "翻滚",
      "形变",
      "文字动效",
      "乱码",
    ],
    visualTags: ["minimal", "monospace", "typography", "neutral", "dark-light"],
    interactions: ["prop-change", "hover", "click", "keyboard", "reduced-motion"],
    caveat:
      "比例字体下不同拉丁字符宽度仍有细微差异，数字指标或高频切换标题建议配合 font-mono 或预留稳定容器宽度以获得完全零抖动效果。",
  },
  stageHeight: 320,
  featured: true,
};
