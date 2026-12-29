import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "otp-code-input",
  componentName: "OtpCodeInput",
  category: "controls",
  name: { zh: "六位验证码输入框", en: "OTP Code Input" },
  description: {
    zh: "六格分成两组，焦点框随输入滑动。支持整码粘贴、错误轻震和验证成功后的逐格绿光。",
    en: "A single verification field with six grouped cells, a gliding focus ring, paste handling, error shake and a cascading success pulse.",
  },
  dependencies: ["motion"],
  usage: `import { OtpCodeInput } from "@/components/cuekit/otp-code-input";

export function Example() {
  return (
    <OtpCodeInput
      name="otp"
      ariaLabel="Verification code"
      onComplete={(code) => console.info("Digits entered", code.length)}
    />
  );
}`,
  recreationPrompt: `Build a standalone React and Tailwind CSS v4 OtpCodeInput with Motion, semantic neutral theme tokens and tabular monospaced numbers.
Use one native one-time-code input and six visual cells in groups of three separated by a dash. Preserve leading zeros, full-code paste, backspace and arrow navigation. Glide a shared focus ring with a 460/34 spring. Shake horizontally on error and pulse emerald in sequence on success. Provide controlled and uncontrolled values plus change and completion callbacks.
Respect prefers-reduced-motion and release all resources on unmount.`,
  props: [
    { name: "value", type: "string", description: { zh: "受控验证码，保留前导零", en: "Controlled code, including leading zeros" } },
    { name: "defaultValue", type: "string", defaultValue: "\"\"", description: { zh: "非受控初始验证码", en: "Initial uncontrolled code" } },
    { name: "onValueChange", type: "(code: string) => void", description: { zh: "输入内容改变时返回最多六位数字", en: "Receives up to six digits after an edit" } },
    { name: "onComplete", type: "(code: string) => void", description: { zh: "编辑后满六位时触发，包含修改已填满的验证码", en: "Fires when an edit produces a new six-digit code" } },
    { name: "status", type: "\"idle\" | \"error\" | \"success\"", defaultValue: "\"idle\"", description: { zh: "由调用方设置校验结果", en: "Validation feedback supplied by the caller" } },
    { name: "ariaLabel", type: "string", defaultValue: "\"Verification code\"", description: { zh: "原生输入框的无障碍名称", en: "Accessible name for the input" } },
    { name: "name", type: "string", description: { zh: "表单提交时的字段名", en: "Form field name" } },
    { name: "disabled", type: "boolean", defaultValue: "false", description: { zh: "禁用交互", en: "Disable interaction" } },
    { name: "className", type: "string", defaultValue: "\"\"", description: { zh: "附加样式类名", en: "Additional CSS classes" } },
  ],
  discovery: {
    category: "controls",
    useCases: ["登录时粘贴短信验证码", "两步验证的六位动态口令", "Enter a one-time passcode during sign-in"],
    searchTerms: ["otp", "one time password", "sms code", "verification code", "2fa", "paste digits", "passcode input", "验证码", "短信验证", "一次性密码", "动态口令", "双重验证", "六位数字", "粘贴验证码"],
    visualTags: ["neutral", "grouped", "spring", "pulse", "dark-light"],
    interactions: ["keyboard", "paste", "autofill", "arrow-keys", "shake", "reduced-motion"],
    caveat: "仅处理六位 ASCII 数字，发送、验证与错误文案由业务方负责。 Six ASCII digits only. The caller handles delivery, verification and feedback text.",
  },
  stageHeight: 320,
};
