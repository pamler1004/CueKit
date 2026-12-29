import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "card-deck-swipe",
  componentName: "CardDeckSwipe",
  category: "surfaces",
  name: { zh: "叠牌拖拽栈", en: "Card Deck Swipe" },
  description: {
    zh: "带纵深层叠缩放的触感卡片栈。横向拖拽时随位移旋转并显露左右动作徽标，超过距离或速度阈值后利落飞出，支持弹簧撤销重入与键盘方向键操作。",
    en: "A tactile draggable card stack with depth scaling, proportional tilt, directional action hints, velocity-aware flinging, spring undo re-entry, and keyboard navigation.",
  },
  dependencies: ["motion", "lucide-react"],
  usage: `import { CardDeckSwipe } from "@/components/cuekit/card-deck-swipe";

const cards = [
  { id: "1", tag: "Study", title: "Iris Transition", subtitle: "520ms monochrome ring." },
  { id: "2", tag: "Surface", title: "Tonal Planes", subtitle: "1px hairline borders." },
];

export function Example() {
  return (
    <CardDeckSwipe
      items={cards}
      leftLabel="Skip"
      rightLabel="Keep"
      onSwipe={(item, dir) => console.log(item.id, dir)}
    />
  );
}`,
  recreationPrompt: `用中性语义令牌构建可拖拽叠牌栈，支持受控/非受控已处理队列、纵深缩放层叠、左右徽标、撤销弹簧重入与方向键控制。
Build a standalone React + Motion swipeable card deck with 3-4 visible depth-stacked cards. Map horizontal drag offset to subtle rotation (±10deg) and left/right action badge opacity. Commit swipes when exceeding distance or velocity thresholds with fast-damped exit, support directional spring re-entry on undo, expose controlled dismissed history, support ArrowLeft/ArrowRight/Backspace keyboard controls, and respect prefers-reduced-motion.`,
  props: [
    { name: "items", type: "readonly CardDeckItem[]", description: { zh: "卡片队列数据（id、标题、副标题、标签、图示与元信息）。", en: "Ordered list of cards (id, title, subtitle, tag, artwork, meta)." } },
    { name: "dismissed", type: "readonly CardDeckDecision[]", description: { zh: "受控模式的已滑出记录列表。", en: "Controlled history of swiped card decisions." } },
    { name: "defaultDismissed", type: "readonly CardDeckDecision[]", defaultValue: "[]", description: { zh: "非受控模式的初始已滑出记录。", en: "Initial dismissed decisions in uncontrolled mode." } },
    { name: "onDismissedChange", type: "(next: CardDeckDecision[]) => void", description: { zh: "滑出、撤销或重置时触发的状态变更回调。", en: "Fired whenever the dismissed stack updates." } },
    { name: "onSwipe", type: "(item: CardDeckItem, direction: 'left' | 'right') => void", description: { zh: "顶卡向左或向右滑出时触发。", en: "Called when the top card is swiped left or right." } },
    { name: "onUndo", type: "(item: CardDeckItem) => void", description: { zh: "撤销并弹回上一张卡时触发。", en: "Called when the last swiped card is restored." } },
    { name: "onReset", type: "() => void", description: { zh: "重置牌堆时触发。", en: "Called when the deck is reset." } },
    { name: "swipeThreshold", type: "number", defaultValue: "96", description: { zh: "触发飞出的横向位移阈值（px）。", en: "Horizontal drag threshold in pixels to commit a swipe." } },
    { name: "velocityThreshold", type: "number", defaultValue: "460", description: { zh: "快速轻甩触发飞出的速度阈值（px/s）。", en: "Horizontal fling velocity threshold in px/s." } },
    { name: "visibleCount", type: "number", defaultValue: "4", description: { zh: "同时可见的层叠卡片数量。", en: "Maximum number of depth-stacked cards visible at once." } },
    { name: "leftLabel", type: "string", defaultValue: "\"Skip\"", description: { zh: "左滑时显示的徽标文案。", en: "Badge label shown when dragging left." } },
    { name: "rightLabel", type: "string", defaultValue: "\"Keep\"", description: { zh: "右滑时显示的徽标文案。", en: "Badge label shown when dragging right." } },
    { name: "className", type: "string", description: { zh: "外层牌堆容器的尺寸与样式类。", en: "Sizing and layout classes for the deck wrapper." } },
  ],
  discovery: {
    category: "cards",
    useCases: ["AI 生成候选方案筛选", "快速审阅与打标队列", "Triage stack for proposals or prompts", "Tactile card review deck with undo"],
    searchTerms: ["card deck", "swipe", "stack", "tinder", "fling", "undo", "drag", "cards", "triage", "叠牌", "卡片栈", "拖拽", "左滑右滑", "撤销", "筛选", "审阅"],
    visualTags: ["neutral", "depth-stack", "tactile", "dark-light"],
    interactions: ["drag", "fling-velocity", "spring-undo", "keyboard-arrows", "reduced-motion"],
    caveat: "牌堆采用固定尺寸容器以维持纵深层叠，请通过 className 指定宽高并保留底部 20px 左右的堆叠呼吸空间。 Uses a fixed-size stack container for depth alignment; set explicit width/height via className and leave ~20px bottom breathing room.",
  },
  stageHeight: 440,
  featured: true,
};
