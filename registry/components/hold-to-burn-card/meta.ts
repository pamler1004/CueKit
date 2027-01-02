import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "hold-to-burn-card",
  componentName: "HoldToBurnCard",
  category: "creative-motion",
  name: {
    zh: "长按灼烧确认卡",
    en: "Hold To Burn Card",
  },
  description: {
    zh: "面向不可逆高危操作的长按消融确认卡：按住触发键后，Canvas 2D 程序噪声驱动的炭灰与微光余烬前沿自按钮中心向外蔓延，提前松手则平滑逆向收回按钮，满 100% 触发回调并切入可复位确认态。",
    en: "A high-stakes irreversible-action confirmation card with a Canvas 2D procedural-noise ember and ash dissolution wave originating from the hold trigger. Releasing early smoothly pulls the burn frontier back; completing triggers onConfirm with keyboard hold and reduced-motion progress fallback.",
  },
  dependencies: ["lucide-react"],
  usage: `import { HoldToBurnCard } from "@/components/cuekit/hold-to-burn-card";

export function Example() {
  return (
    <HoldToBurnCard
      title="Revoke production API key"
      description="All active clients using this credential will immediately lose access."
      targetId="sk-prod-94f2••••8a3c"
      durationMs={1600}
      onConfirm={() => console.log("Revoked")}
    />
  );
}`,
  recreationPrompt: `Create a standalone React + Tailwind CSS v4 + Lucide component named HoldToBurnCard strictly following CueKit's Design Constitution.
Requirements:
- A neutral destructive-confirmation card (rounded-2xl, bg-card, border-border) containing a warning header, impact summary, optional monospace targetId chip, and a full-width hold trigger button.
- Holding the trigger (pointer capture or keyboard Space/Enter with !event.repeat) drives a 60fps requestAnimationFrame loop advancing progress (0 -> 1) over durationMs (default 1600ms).
- Render a restrained, museum-grade Canvas 2D organic dissolution wave using a precomputed 2D fBm value-noise field (no per-frame allocations) radiating from the measured button center: subtle paper singe -> delicate warm ember-amber hairline -> cooling char -> matte charcoal ash void, accompanied by ~40–50 tiny drifting ember/ash motes along the frontier. Never use garish arcade flames.
- Releasing early smoothly retreats the burn edge back into the button and calls onCancel; reaching 100% calls onConfirm and switches to a crisp confirmed state with optional Reset button.
- Support controlled/uncontrolled confirmed state, prefers-reduced-motion (disable Canvas wave and show a clean linear progress bar + percentage), and full rAF/observer cleanup on unmount.`,
  props: [
    {
      name: "title",
      type: "string",
      description: { zh: "高危操作标题", en: "Destructive action heading" },
    },
    {
      name: "description",
      type: "string",
      description: { zh: "操作后果与风险说明", en: "Concise explanation of irreversible impact" },
    },
    {
      name: "targetId",
      type: "string",
      description: { zh: "可选等宽目标标识（如密钥或工作区 ID）", en: "Optional monospace target identifier (key or workspace ID)" },
    },
    {
      name: "durationMs",
      type: "number",
      defaultValue: "1600",
      description: { zh: "完成灼烧确认所需长按时长（毫秒）", en: "Hold duration in milliseconds required to confirm" },
    },
    {
      name: "confirmed / defaultConfirmed",
      type: "boolean",
      defaultValue: "false",
      description: { zh: "受控或非受控已确认状态", en: "Controlled or initial confirmed state" },
    },
    {
      name: "onConfirmedChange",
      type: "(confirmed: boolean) => void",
      description: { zh: "确认/复位状态变化回调", en: "Callback fired when confirmed state toggles" },
    },
    {
      name: "onConfirm",
      type: "() => void",
      description: { zh: "进度满 100% 触发销毁确认时调用", en: "Fired once when hold completes at 100%" },
    },
    {
      name: "onCancel",
      type: "() => void",
      description: { zh: "未满 100% 提前松手回撤时调用", en: "Fired when released early before completion" },
    },
    {
      name: "resettable",
      type: "boolean",
      defaultValue: "true",
      description: { zh: "确认后是否显示恢复演示按钮", en: "Show reset button in the confirmed state" },
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: { zh: "禁用长按交互", en: "Disable pointer and keyboard hold interaction" },
    },
    {
      name: "labels",
      type: "Partial<HoldToBurnCardLabels>",
      description: { zh: "自定义按钮与确认态文案", en: "Override trigger, hint, and confirmed copy" },
    },
  ],
  discovery: {
    category: "motion",
    useCases: [
      "吊销 API 密钥、注销账号或清空生产工作区的不可逆防误触确认卡",
      "用余烬消融进度反馈替代二次弹窗的高质感危险操作区",
      "High-stakes irreversible confirmation card with organic ember dissolution wave",
      "Hold-to-burn destructive action card with reversible frontier and keyboard hold",
    ],
    searchTerms: [
      "hold to burn",
      "account burn",
      "ember dissolve",
      "ash transition",
      "destructive confirmation",
      "revoke key",
      "delete workspace",
      "irreversible action",
      "长按燃烧",
      "灼烧确认",
      "余烬消散",
      "吊销密钥",
      "高危确认",
      "防误触",
    ],
    visualTags: ["canvas", "procedural-noise", "tactile", "neutral", "semantic-danger", "ember", "dark-light"],
    interactions: ["hold", "burn-dissolve", "reversible-progress", "particles", "keyboard", "reduced-motion"],
    caveat:
      "Canvas 消融层仅覆盖卡片自身；真实破坏性接口调用应在 onConfirm 回调中处理幂等性与错误回滚（失败时将受控 confirmed 保持为 false）。",
  },
  stageHeight: 350,
};
