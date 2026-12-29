import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "image-dust-dissolve",
  componentName: "ImageDustDissolve",
  category: "creative-motion",
  name: {
    zh: "画作微尘消散",
    en: "Image Dust Dissolve",
  },
  description: {
    zh: "基于 Canvas 离屏像素采样与直写 ImageData 缓冲区的实时微尘消散动效：画作从左至右化作翻滚飘散的微粒随风远去，动画中途随时点击可无缝反向重聚，零外部依赖。",
    en: "A zero-dependency Canvas particle disintegration engine backed by direct ImageData buffer writes. Artwork fractures left-to-right into 3D-tumbling dust flakes drifting on the wind, and reverses seamlessly mid-flight on click or keyboard toggle.",
  },
  dependencies: [],
  usage: `import { ImageDustDissolve } from "@/components/cuekit/image-dust-dissolve";

export function Example() {
  return (
    <ImageDustDissolve
      grain={2}
      duration={1800}
      placeholder="Artwork dissolved · click to reassemble"
    />
  );
}`,
  recreationPrompt: `Create a standalone React + Tailwind CSS v4 component named ImageDustDissolve strictly following CueKit's Design Constitution (zero external runtime dependencies beyond React).
Requirements:
- Renders a procedural artwork (default built-in "Atrium" architectural scene, overridable via a custom paint(ctx, width, height) callback) onto an offscreen DPR-scaled canvas clipped to a 16px rounded rectangle.
- Samples pixel blocks of size \`grain\` (1–6 CSS px) into flat typed arrays (hx, hy, packed RGBA Uint32 color, wave delay, drift, lift, wobble, phase, tumble spin) using a deterministic seeded PRNG.
- Animates dissolve/reassemble (progress 0 <-> 1 over \`duration\` ms) in a 60/120fps requestAnimationFrame loop writing directly to an ImageData Uint32Array buffer: untouched particles copy exact source pixels for crispness, while active flakes drift, swirl, tumble in 3D width, and smoothly fade out into an oversized transparent bleed canvas.
- Supports mid-flight reversal at any instant, controlled (\`dissolved\` + \`onDissolvedChange\`) and uncontrolled (\`defaultDissolved\`) state, \`onSettled\` callback, custom \`placeholder\` node when settled, keyboard toggle via native button (\`Enter\`/\`Space\`), \`prefers-reduced-motion: reduce\` (instant state switch), and IntersectionObserver + visibilitychange pausing with 100% cleanup on unmount.`,
  props: [
    {
      name: "dissolved",
      type: "boolean",
      description: {
        zh: "受控状态：true 触发随风消散，false 触发粒子重聚",
        en: "Controlled dissolved state: true blows the artwork away, false reassembles it",
      },
    },
    {
      name: "defaultDissolved",
      type: "boolean",
      defaultValue: "false",
      description: {
        zh: "非受控模式下的初始消散状态",
        en: "Initial dissolved state when uncontrolled",
      },
    },
    {
      name: "onDissolvedChange",
      type: "(dissolved: boolean) => void",
      description: {
        zh: "点击画作或键盘切换时触发的状态回调",
        en: "Fired when the user clicks or presses Enter / Space on the artwork",
      },
    },
    {
      name: "onSettled",
      type: "(dissolved: boolean) => void",
      description: {
        zh: "全部粒子彻底消散或完全重聚静止后的回调",
        en: "Fired once all particles have fully settled in either direction",
      },
    },
    {
      name: "src",
      type: "string",
      description: {
        zh: "可选图片地址（同源或支持 CORS），将直接采样真实像素化作随风消散粒子；缺省时回退到内置程序画作",
        en: "Optional image URL (same-origin or CORS-enabled) sampled directly into dust particles; falls back to the procedural painter when omitted",
      },
    },
    {
      name: "paint",
      type: "(ctx: CanvasRenderingContext2D, width: number, height: number) => void",
      defaultValue: "paintAtrium",
      description: {
        zh: "自定义 Canvas 绘制函数，默认使用内置「日落中庭」建筑画作",
        en: "Custom procedural Canvas painter; defaults to the built-in Atrium architectural study",
      },
    },
    {
      name: "grain",
      type: "number",
      defaultValue: "2",
      description: {
        zh: "微尘粒子边长（1–6 CSS px），数值越小越细腻",
        en: "Particle edge size in CSS pixels (1–6); smaller values are finer and denser",
      },
    },
    {
      name: "duration",
      type: "number",
      defaultValue: "1800",
      description: {
        zh: "单程完整消散或重聚的持续时长（毫秒）",
        en: "Duration of a full dissolve or reassemble sweep in milliseconds",
      },
    },
    {
      name: "aspectRatio",
      type: "number",
      defaultValue: "1.6",
      description: {
        zh: "画幅宽高比（默认 16 / 10）",
        en: "Width-to-height aspect ratio of the artwork (default 16 / 10)",
      },
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: {
        zh: "禁用点击与键盘交互",
        en: "Disables pointer and keyboard interaction",
      },
    },
    {
      name: "label",
      type: "string",
      defaultValue: '"Dissolve artwork"',
      description: {
        zh: "按钮无障碍名称（aria-label）",
        en: "Accessible button label (aria-label)",
      },
    },
    {
      name: "placeholder",
      type: "React.ReactNode",
      description: {
        zh: "画作完全消散后在虚线画框内呈现的提示内容",
        en: "Content revealed inside the empty dashed frame once fully dissolved",
      },
    },
    {
      name: "className",
      type: "string",
      description: {
        zh: "附加到根按钮容器的自定义样式类",
        en: "Additional utility classes applied to the root button element",
      },
    },
  ],
  discovery: {
    category: "motion",
    useCases: [
      "AI 生图删除、记忆归档或画作退场时的电影感微尘消散过渡",
      "创意落地页、作品集展品卡片的可交互点击消散与重聚彩蛋",
      "Cinematic dust disintegration effect for dismissing generated imagery or media cards",
      "Interactive canvas particle artwork that reverses smoothly mid-flight",
    ],
    searchTerms: [
      "dust",
      "dissolve",
      "disintegrate",
      "particles",
      "canvas",
      "sand",
      "wind",
      "thanos",
      "image",
      "artwork",
      "reassemble",
      "微尘",
      "消散",
      "粒子",
      "化灰",
      "随风",
      "画作",
      "重聚",
    ],
    visualTags: ["canvas", "particles", "cinematic", "minimal", "tactile", "zero-dependency", "dark-light"],
    interactions: ["click", "reversible-flight", "particle-physics", "keyboard", "reduced-motion"],
    caveat:
      "若通过自定义 paint 绘制外部图片，图片资源需配置正确的 CORS 头（crossOrigin='anonymous'）以允许 Canvas getImageData 像素读取；粒子逸出依赖父容器允许一定范围的视觉溢出。",
  },
  stageHeight: 320,
  featured: true,
};
