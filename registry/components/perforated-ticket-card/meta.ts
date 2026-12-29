import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "perforated-ticket-card",
  componentName: "PerforatedTicketCard",
  category: "surfaces",
  name: { zh: "齿孔票据凭证卡", en: "Perforated Ticket Card" },
  description: {
    zh: "带真实透明半圆缺口与虚线撕裂线的编辑风票据/API 通行凭证卡。内置由序列号确定性生成的矢量条形码，点击核销时触发带阻尼冲击感与微震反馈的旋转印章。",
    en: "An editorial event or API-pass voucher card featuring true transparent semicircular cutout notches, a crisp dashed tear seam, deterministic vector barcode, and a tactile rotated stamp seal with damped impact.",
  },
  dependencies: ["motion", "lucide-react"],
  usage: `import { PerforatedTicketCard } from "@/components/cuekit/perforated-ticket-card";

export function Example() {
  return (
    <PerforatedTicketCard
      eyebrow="API PASS"
      title="Priority Inference Pass"
      serial="CK-8941-2026"
      metadata={[
        { label: "QUOTA", value: "TIER 02" },
        { label: "VALID THRU", value: "2027.06" },
      ]}
      redeemLabel="Validate"
      stampText="VERIFIED"
    />
  );
}`,
  recreationPrompt: `用 CSS 复合径向遮罩制作真实透明半圆齿孔缺口，并叠合 1px 半圆 SVG 描边圆弧、虚线撕裂线、确定性矢量条形码与阻尼冲击核销印章。
Build a standalone React + Motion perforated voucher ticket card supporting horizontal and vertical orientations. Use composite CSS radial-gradient masks for true transparent semicircular notches along the dashed tear line (never background-colored fake circles) paired with crisp 1px SVG notch rim arcs. Render a deterministic SVG barcode from the serial string, support controlled/uncontrolled redeemed state, and trigger a spring-damped rotated ink stamp with subtle card recoil while honoring prefers-reduced-motion.`,
  props: [
    { name: "title", type: "string", description: { zh: "凭证主标题。", en: "Main pass or voucher heading." } },
    { name: "subtitle", type: "string", description: { zh: "标题下方的补充描述。", en: "Supporting copy under the title." } },
    { name: "eyebrow", type: "string", description: { zh: "顶部等宽眉标文字。", en: "Small uppercase monospace eyebrow." } },
    { name: "serial", type: "string", description: { zh: "等宽序列号，同时用于确定性生成矢量条形码。", en: "Monospace serial number used to deterministically generate the SVG barcode." } },
    { name: "metadata", type: "readonly TicketMetadataField[]", defaultValue: "[]", description: { zh: "底部两列等宽键值元数据。", en: "Two-column key/value metadata displayed at the bottom." } },
    { name: "orientation", type: "\"horizontal\" | \"vertical\"", defaultValue: "\"horizontal\"", description: { zh: "撕裂线排布方向：横向或纵向。", en: "Perforation orientation: horizontal or vertical." } },
    { name: "redeemed", type: "boolean", description: { zh: "受控模式的核销/盖章状态。", en: "Controlled validated/redeemed state." } },
    { name: "defaultRedeemed", type: "boolean", defaultValue: "false", description: { zh: "非受控模式的初始核销状态。", en: "Initial redeemed state in uncontrolled mode." } },
    { name: "onRedeemedChange", type: "(redeemed: boolean) => void", description: { zh: "核销状态切换时的回调。", en: "Callback fired when validation toggles." } },
    { name: "redeemLabel", type: "string", defaultValue: "\"Validate\"", description: { zh: "未核销时的操作按钮文案。", en: "Button label before validation." } },
    { name: "redeemedLabel", type: "string", defaultValue: "\"Validated\"", description: { zh: "核销后的按钮文案。", en: "Button label once validated." } },
    { name: "stampText", type: "string", defaultValue: "\"VERIFIED\"", description: { zh: "旋转印章主文案。", en: "Primary ink text inside the stamped seal." } },
    { name: "stampSubtext", type: "string", description: { zh: "印章内第二行日期或编号。", en: "Optional secondary code inside the seal." } },
    { name: "className", type: "string", description: { zh: "外层票据容器附加样式类。", en: "Additional classes for the outer ticket." } },
  ],
  discovery: {
    category: "cards",
    useCases: ["邀请码与 API 配额通行券", "活动电子票根与核销凭证", "Event pass or API voucher card", "Redeemable coupon with stamp confirmation"],
    searchTerms: ["ticket", "perforated", "voucher", "pass", "stamp", "barcode", "notch", "redeem", "coupon", "票据", "票根", "齿孔", "凭证", "核销", "印章", "条形码", "通行券"],
    visualTags: ["neutral", "die-cut", "perforated", "editorial", "dark-light"],
    interactions: ["click-redeem", "stamp-impact", "orientation-toggle", "reduced-motion"],
    caveat: "半圆透明缺口依赖 CSS mask-composite: intersect；现代 Chromium/Safari/Firefox 均完整支持，极老旧浏览器会回退为常规圆角卡片。 True transparent notches rely on CSS mask-composite: intersect; all modern browsers support it, while legacy engines gracefully fall back to a rounded card.",
  },
  stageHeight: 420,
  featured: true,
};
