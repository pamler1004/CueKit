import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "orbital-card-carousel",
  componentName: "OrbitalCardCarousel",
  category: "surfaces",
  name: {
    zh: "3D 轨道环形卡片阵",
    en: "Orbital Card Carousel",
  },
  description: {
    zh: "3D 透视椭圆轨道展品阵：卡片围绕中心主视觉缓慢巡航并随深度自然缩放与层叠，悬停、聚焦或横向拖拽时平滑暂停并抬升高亮，视口外自动休眠，减少动态偏好下自动降级为静态可选网格。",
    en: "An interactive 3D-perspective elliptical orbital ring of exhibit cards cruising around a crisp central focal slot. Hover, focus, or horizontal drag pauses and elevates cards, IntersectionObserver pauses off-screen, and reduced-motion renders a clean static selectable fan.",
  },
  dependencies: ["lucide-react"],
  usage: `import { OrbitalCardCarousel } from "@/components/cuekit/orbital-card-carousel";

export function Example() {
  return (
    <OrbitalCardCarousel
      eyebrow="ERROR 404"
      title="Page not found"
      description="Explore an exhibit from the ring"
      items={[
        { id: "01", title: "Colonnade", image: "/demo-art/gallery-colonnade.webp" },
        { id: "02", title: "Ceramics", image: "/demo-art/gallery-ceramics.webp" },
        { id: "03", title: "Cedar", image: "/demo-art/gallery-cedar.webp" },
      ]}
      onSelect={(item) => console.log("Open:", item.id)}
      className="h-[360px]"
    />
  );
}`,
  recreationPrompt: `Create a standalone React + Tailwind CSS v4 + Lucide component named OrbitalCardCarousel strictly following CueKit's Design Constitution.
Requirements:
- A neutral rounded-2xl stage container (bg-card, border-border) hosting a central focal slot (eyebrow, title, description, optional action or custom center node) surrounded by an elliptical 3D ring of cards.
- Drive continuous orbital motion in a single requestAnimationFrame loop that writes transform/opacity/zIndex directly to card DOM refs (zero per-frame React re-renders). Compute responsive rx, ry, and card size via ResizeObserver so the orbit fits with zero overflow even at 320px width.
- Layer depth strictly: back cards pass smoothly behind the central focal slot (zIndex 10..21) and front cards pass in front (zIndex 23..32), with subtle tangent rotateY (<=14deg) and depth-based scale/opacity.
- Hovering (non-touch) or focusing a card pauses the orbit and elevates the card (zIndex 45). Horizontal pointer drag spins the ring with smooth inertial decay. Prev/Next and Play/Pause icon buttons (size-8) plus ArrowLeft/ArrowRight keys step cleanly through cards.
- Pause automatically off-screen via IntersectionObserver and on document.hidden. Under prefers-reduced-motion: reduce, render a clean static selectable grid/fan below the focal message.`,
  props: [
    {
      name: "items",
      type: "OrbitalCardItem[]",
      description: { zh: "沿椭圆轨道巡航的卡片数组", en: "Exhibit cards orbiting the center focal slot" },
    },
    {
      name: "onSelect",
      type: "(item: OrbitalCardItem) => void",
      description: { zh: "点击或按回车选中卡片时触发", en: "Fired when a card is clicked or activated via keyboard" },
    },
    {
      name: "eyebrow / title / description",
      type: "string",
      description: { zh: "中心主视觉槽位的眉标、标题与说明", en: "Central focal eyebrow, heading, and caption" },
    },
    {
      name: "action / center",
      type: "React.ReactNode",
      description: { zh: "中心操作按钮或完全自定义的中心插槽", en: "Central CTA slot or fully custom focal content" },
    },
    {
      name: "speedDegPerSec",
      type: "number",
      defaultValue: "11",
      description: { zh: "轨道巡航角速度（度/秒）", en: "Orbital cruising angular speed in degrees per second" },
    },
    {
      name: "defaultPaused",
      type: "boolean",
      defaultValue: "false",
      description: { zh: "是否默认暂停自动旋转", en: "Start with automatic orbiting paused" },
    },
    {
      name: "showControls",
      type: "boolean",
      defaultValue: "true",
      description: { zh: "是否显示右下角上一张/暂停/下一张控制胶囊", en: "Show compact Prev/Pause/Next control capsule" },
    },
    {
      name: "labels",
      type: "Partial<OrbitalCardCarouselLabels>",
      description: { zh: "自定义无障碍区域与控制按钮文案", en: "Override accessible region and control labels" },
    },
  ],
  discovery: {
    category: "cards",
    useCases: [
      "404 迷失页或空状态页的环形精选作品入口",
      "首页或展厅精选集的 3D 椭圆轨道交互画廊",
      "Interactive 3D elliptical orbital card ring for 404 pages or empty states",
      "Draggable exhibit carousel orbiting a central headline with pause-on-hover",
    ],
    searchTerms: [
      "orbital carousel",
      "orbit 404",
      "3d ring",
      "elliptical carousel",
      "empty state orbit",
      "floating cards",
      "showcase ring",
      "环形轨道",
      "组件环游",
      "404 卡片",
      "椭圆轮播",
      "3D 画廊",
    ],
    visualTags: ["3d-perspective", "orbital", "gallery", "neutral", "interactive", "dark-light"],
    interactions: ["orbit", "hover-pause", "drag-inertia", "keyboard", "click", "intersection-pause", "reduced-motion"],
    caveat:
      "建议传入 4–8 张卡片以保持轨道间距均衡；请通过 className 为舞台指定明确高度（如 h-[360px]），并在图片资源可能缺失时依赖内置回退样式。",
  },
  stageHeight: 430,
};
