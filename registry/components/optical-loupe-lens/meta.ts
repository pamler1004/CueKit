import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "optical-loupe-lens",
  componentName: "OpticalLoupeLens",
  category: "surfaces",
  name: {
    zh: "光学放大检视镜",
    en: "Optical Loupe Lens",
  },
  description: {
    zh: "精密光学放大镜面：阻尼跟随指针或键盘方向键，对摄影作品或排版样张进行 1.6×–3.0× 无损放大，配有十字准星、克制的消色差边缘光泽与实时倍率徽章。",
    en: "A precision optical magnifier loupe that tracks the pointer or keyboard arrows over photography or live typographic specimens, rendering 1.6x–3.0x GPU-composited magnification with hairline crosshairs, subtle apochromatic rim sheen, and a monospace zoom readout.",
  },
  dependencies: [],
  usage: `import { OpticalLoupeLens } from "@/components/cuekit/optical-loupe-lens";

export function Example() {
  return (
    <OpticalLoupeLens
      src="/demo-art/gallery-cedar.webp"
      zoom={2.2}
      lensSize={136}
      className="h-[300px] w-full max-w-[540px]"
    />
  );
}`,
  recreationPrompt: `Create a standalone React + Tailwind CSS v4 component named OpticalLoupeLens strictly following CueKit's Design Constitution with zero extra dependencies.
Requirements:
- Accepts either an image \`src\` or arbitrary React \`children\` (falling back to a crisp editorial typographic specimen if both are omitted) inside a rounded-2xl semantic surface.
- Immediately paints a resting circular loupe at \`initialPosition\` on mount so gallery cards and previews showcase the magnification before hover.
- Tracks pointer hover, touch drag, and keyboard arrow navigation with framerate-independent exponential smoothing in requestAnimationFrame, updating GPU-composited translate3d + scale transforms via refs (zero per-frame React re-renders; instant snap under dynamic prefers-reduced-motion).
- Computes exact optical centering (\`tx = radius - cx * zoom\`, \`ty = radius - cy * zoom\`) so the point beneath the crosshair remains locked dead-center at any \`zoom\` (1.4x–3.5x).
- Renders a restrained apochromatic bezel SVG with subtle convex peripheral shading, top-left spherical glass sheen, faint cool/warm edge caustic glint, optional hairline crosshairs with open center gap, and a floating monospace magnification readout (\`2.2×\`).`,
  props: [
    {
      name: "src",
      type: "string",
      description: {
        zh: "待放大的图片地址；未传时可由 children 提供排版或组件样张",
        en: "Image source to magnify; omit to inspect custom React children instead",
      },
    },
    {
      name: "alt",
      type: "string",
      defaultValue: '"Framed photograph under optical loupe"',
      description: {
        zh: "被放大图片的无障碍替代文本",
        en: "Accessible alt text for the framed image",
      },
    },
    {
      name: "children",
      type: "React.ReactNode",
      description: {
        zh: "任意 React 节点（如字体样张、设计细节卡片），将自动同步放大投影",
        en: "Arbitrary React content (such as a typographic specimen) projected inside the loupe",
      },
    },
    {
      name: "zoom",
      type: "number",
      defaultValue: "2.2",
      description: {
        zh: "光学放大倍率（范围 1.4–3.5）",
        en: "Optical magnification factor between 1.4 and 3.5",
      },
    },
    {
      name: "lensSize",
      type: "number",
      defaultValue: "136",
      description: {
        zh: "圆形放大镜直径（CSS 像素）",
        en: "Circular loupe diameter in CSS pixels",
      },
    },
    {
      name: "showCrosshair",
      type: "boolean",
      defaultValue: "true",
      description: {
        zh: "是否显示镜内细十字准星与四向刻度",
        en: "Displays interior hairline crosshairs and cardinal bezel ticks",
      },
    },
    {
      name: "showReadout",
      type: "boolean",
      defaultValue: "true",
      description: {
        zh: "是否在镜框下缘显示等宽倍率读数（如 2.2×）",
        en: "Shows the floating monospace magnification readout badge",
      },
    },
    {
      name: "initialPosition",
      type: "{ x: number; y: number }",
      defaultValue: "{ x: 0.56, y: 0.44 }",
      description: {
        zh: "首次渲染时放大镜默认停泊的归一化坐标（0–1）",
        en: "Default resting focal coordinates in normalized 0..1 space",
      },
    },
    {
      name: "ariaLabel",
      type: "string",
      defaultValue: '"Optical magnifier loupe"',
      description: {
        zh: "可聚焦容器的无障碍交互名称",
        en: "Accessible label for keyboard-driven loupe movement",
      },
    },
    {
      name: "className",
      type: "string",
      description: {
        zh: "外层容器尺寸类（需显式高度）",
        en: "Outer container sizing classes (explicit height required)",
      },
    },
  ],
  discovery: {
    category: "cards",
    useCases: [
      "商品材质细节、建筑摄影纹理或设计稿像素级放大检视",
      "字体排印样张展示与 AI 超分辨率细节查验卡片",
      "Precision pointer-following optical magnifier loupe over images or typographic cards",
      "Gallery card surface with live magnification readout and keyboard reticle navigation",
    ],
    searchTerms: [
      "loupe",
      "magnifier",
      "zoom",
      "glass lens",
      "optical",
      "crosshair",
      "inspect",
      "detail viewer",
      "typography specimen",
      "放大镜",
      "光学透镜",
      "玻璃透镜",
      "细节放大",
      "微距检视",
      "倍率镜",
    ],
    visualTags: ["optical", "magnifier", "glass", "minimal", "card", "dark-light"],
    interactions: ["pointer-follow", "drag", "keyboard", "reduced-motion"],
    caveat:
      "外层容器需显式设置高度（如 h-[300px]）；当传入 children 而非 src 时，组件会在镜内克隆一份只读放大投影，请避免在 children 中放置带副作用或需要独立 ID 的表单控件。",
  },
  stageHeight: 370,
};
