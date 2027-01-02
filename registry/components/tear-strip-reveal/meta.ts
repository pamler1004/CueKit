import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "tear-strip-reveal",
  componentName: "TearStripReveal",
  category: "creative-motion",
  name: {
    zh: "封条撕开揭晓卡",
    en: "Tear Strip Reveal",
  },
  description: {
    zh: "带顶部齿孔封条的触感凭证卡片：横向拖动即可渐进卷曲撕开封条，中途松手弹簧平滑回弹，越过 88% 阈值清脆启封并伴随克制的单色纸屑粒子逸散，支持键盘撕开、一键复制与重新密封。",
    en: "A tactile sealed voucher card with a perforated top tear-strip: drag horizontally to curl and peel progressively, spring back cleanly on early release, and snap open past 88% with a restrained monochrome paper-fleck burst, copy action, and keyboard fallback.",
  },
  dependencies: ["motion", "lucide-react"],
  usage: `import { TearStripReveal } from "@/components/cuekit/tear-strip-reveal";

export function Example() {
  return (
    <TearStripReveal
      title="Preview Access Token"
      subtitle="Single-reveal credential"
      payload="ck_live_94f2_88e1_a03c"
      onReveal={() => console.log("Unsealed")}
    />
  );
}`,
  recreationPrompt: `Create a standalone React + Tailwind CSS v4 + Motion + Lucide component named TearStripReveal strictly following CueKit's Design Constitution.
Requirements:
- A neutral sealed voucher/envelope card (rounded-2xl, bg-card, border-border) topped with a h-12 perforated tear-strip track with semicircular side notches and dashed seam.
- Horizontal pointer drag with pointer capture tracks progress (0 -> 1), progressively clipping the intact strip, curling a subtle folded paper flap backward, and springing smoothly back to 0 (stiffness 420, damping 32) if released before threshold (default 0.88).
- Crossing the threshold snaps the strip open, triggers a restrained Canvas 2D burst of neutral monochrome paper flecks along the seam (adapting to light/dark themes and stopping its rAF loop once settled), and reveals the hidden payload with copy & reseal actions.
- Support controlled/uncontrolled revealed state, full keyboard fallback on the strip (role="slider", ArrowLeft/ArrowRight stepping, Enter/Space smooth tear open), prefers-reduced-motion (disable particles & curl), and complete rAF/timer cleanup on unmount.`,
  props: [
    {
      name: "title",
      type: "string",
      description: { zh: "卡片主标题", en: "Primary heading displayed on the card" },
    },
    {
      name: "subtitle",
      type: "string",
      description: { zh: "可选副标题或凭证说明", en: "Optional secondary metadata line" },
    },
    {
      name: "payload",
      type: "string",
      description: { zh: "撕开封条后展示的敏感文本（令牌/邀请码）", en: "Secret string unveiled after tearing (token or invite code)" },
    },
    {
      name: "revealed / defaultRevealed",
      type: "boolean",
      defaultValue: "false",
      description: { zh: "受控或非受控启封状态", en: "Controlled or initial revealed state" },
    },
    {
      name: "onRevealedChange",
      type: "(revealed: boolean) => void",
      description: { zh: "启封/重封状态变化回调", en: "Fired whenever revealed state toggles" },
    },
    {
      name: "onReveal",
      type: "() => void",
      description: { zh: "封条越过阈值成功撕开时触发", en: "Fired once when the tear completes" },
    },
    {
      name: "threshold",
      type: "number",
      defaultValue: "0.88",
      description: { zh: "触发完全启封的拖动进度阈值（0.5–0.98）", en: "Progress ratio required to snap open (0.5–0.98)" },
    },
    {
      name: "resealable",
      type: "boolean",
      defaultValue: "true",
      description: { zh: "启封后是否显示重新密封按钮", en: "Show reseal action after opening" },
    },
    {
      name: "copyable",
      type: "boolean",
      defaultValue: "true",
      description: { zh: "启封后是否提供一键复制按钮", en: "Show copy button for payload text" },
    },
    {
      name: "labels",
      type: "Partial<TearStripRevealLabels>",
      description: { zh: "自定义提示与按钮文案", en: "Override UI and accessibility labels" },
    },
  ],
  discovery: {
    category: "motion",
    useCases: [
      "API 密钥、邀请码或内测通行证的防窥撕开揭晓体验",
      "数字礼品卡、兑换码与单次密文凭证的仪式感拆封交互",
      "Tactile tear-strip reveal card for API tokens, invite codes, or voucher redemptions",
      "Perforated peel-to-unlock secret card with spring rollback and paper particle burst",
    ],
    searchTerms: [
      "tear strip",
      "peel reveal",
      "voucher reveal",
      "envelope tear",
      "secret reveal",
      "invite code",
      "api key reveal",
      "paper confetti",
      "撕开封条",
      "拆封揭晓",
      "齿孔撕拉",
      "兑换码",
      "密钥揭晓",
      "粒子消散",
    ],
    visualTags: ["tactile", "skeuomorphic-light", "neutral", "particles", "spring", "dark-light"],
    interactions: ["drag", "peel", "spring-rollback", "particles", "copy", "keyboard", "reduced-motion"],
    caveat:
      "组件仅负责前端遮罩与揭晓交互，真正的敏感密钥应在服务端鉴权并通过 onReveal 按需拉取，切勿将高危秘钥硬编码在静态前端包中。",
  },
  stageHeight: 330,
};
