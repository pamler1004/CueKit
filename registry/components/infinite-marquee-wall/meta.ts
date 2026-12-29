import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "infinite-marquee-wall",
  componentName: "InfiniteMarqueeWall",
  category: "surfaces",
  name: { zh: "双排滚动画廊", en: "Infinite Marquee Wall" },
  description: {
    zh: "两排小型展品卡以相反方向无缝滚动，边缘柔和淡出。支持悬停暂停和静态浏览。",
    en: "Two rows of gallery cards travel in opposite directions with seamless repetition, soft edge fades, and pause controls.",
  },
  dependencies: [],
  usage: `import { InfiniteMarqueeWall } from "@/components/cuekit/infinite-marquee-wall";

<InfiniteMarqueeWall
  label="Form studies"
  items={[{ id: "orbit", title: "Orbit", badge: "01" }]}
  secondRow={[{ id: "fold", title: "Fold", badge: "02" }]}
  speed={30}
/>`,
  recreationPrompt: "用等宽内容副本做两条反向连续滚动轨道。 Build two CSS-transform marquee rows with equal repeated halves and exact seam spacing. Measure coverage, fade physical edges with a mask, pause outside the viewport, and allow static scroll for reduced motion and keyboard browsing.",
  props: [
    { name: "items", type: "readonly MarqueeWallItem[]", description: { zh: "首行展品，含 ID、标题及可选副标题、编号与装饰图。", en: "First-row cards with IDs, titles, and optional secondary text, badges, and decorative graphics." } },
    { name: "secondRow", type: "readonly MarqueeWallItem[]", defaultValue: "items", description: { zh: "第二行展品。", en: "Items for the opposing row." } },
    { name: "speed", type: "number", defaultValue: "32", description: { zh: "每秒滚动的 CSS 像素数。", en: "Travel speed in CSS pixels per second." } },
    { name: "direction", type: '"left" | "right"', defaultValue: '"left"', description: { zh: "首行的方向，第二行自动反向。", en: "First-row direction. The second row travels in the opposite direction." } },
    { name: "pauseOnHover", type: "boolean", defaultValue: "true", description: { zh: "鼠标悬停时暂停两个滚动行。", en: "Pauses both rows while the pointer hovers over the wall." } },
    { name: "paused", type: "boolean", defaultValue: "false", description: { zh: "在当前位置暂停滚动。", en: "Freezes both rows at their current positions." } },
    { name: "label", type: "string", description: { zh: "画廊分组的无障碍名称。", en: "Accessible name for the gallery group." } },
    { name: "className", type: "string", description: { zh: "外层画廊布局类。", en: "Additional gallery layout classes." } },
  ],
  discovery: {
    category: "cards",
    useCases: ["展品与品牌陈列", "作品集首页", "Form study gallery", "Portfolio showcase"],
    searchTerms: ["无限滚动", "无缝走马灯", "双排滚动", "跑马灯画廊", "滚动展品卡", "marquee", "infinite carousel", "opposing rows", "hover pause", "seamless horizontal scroll", "portfolio wall"],
    visualTags: ["neutral", "gallery", "edge-fade", "dark-light"],
    interactions: ["continuous-scroll", "hover-pause", "keyboard-browse", "reduced-motion"],
    caveat: "卡片面向浏览，装饰图会被复制以覆盖视口，请传入纯展示内容。 Cards are for browsing. Supply decorative graphics that can safely be duplicated across the looping rows.",
  },
  stageHeight: 390,
};
