import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "elastic-range-slider",
  componentName: "ElasticRangeSlider",
  category: "controls",
  name: { zh: "弹性范围滑块", en: "Elastic Range Slider" },
  description: {
    zh: "拖过端点时轨道会拉长、变细，松手即回弹。数值标签随拖动速度轻倾，可显示刻度并用键盘精调。",
    en: "A single-thumb slider with logarithmic overscroll, spring return, a velocity-sensitive value pill, optional ticks and keyboard controls.",
  },
  dependencies: ["motion"],
  usage: `import { ElasticRangeSlider } from "@/components/cuekit/elastic-range-slider";

export function Example() {
  return (
    <ElasticRangeSlider
      ariaLabel="Volume"
      defaultValue={65}
      ticks={11}
      formatValue={(value) => value + "%"}
    />
  );
}`,
  recreationPrompt: `Build a standalone React and Tailwind CSS v4 ElasticRangeSlider with Motion, semantic neutral theme tokens and tabular monospaced numbers.
Provide controlled and uncontrolled values with min, max, step and a custom formatter. Capture the pointer and logarithmically stretch the track past either endpoint, compress its height and spring back at 450/33 without emitting overflow. Tilt the floating pill by at most 3.5 degrees. Implement ARIA slider semantics, arrows, Home, End and page keys.
Respect prefers-reduced-motion and release all resources on unmount.`,
  props: [
    { name: "value", type: "number", description: { zh: "受控数值", en: "Controlled numeric value" } },
    { name: "defaultValue", type: "number", defaultValue: "min", description: { zh: "非受控初始数值", en: "Initial uncontrolled value" } },
    { name: "onValueChange", type: "(value: number) => void", description: { zh: "拖动或键盘操作后返回范围内的步进值", en: "Receives bounded, quantized changes" } },
    { name: "min", type: "number", defaultValue: "0", description: { zh: "最小值", en: "Lower limit" } },
    { name: "max", type: "number", defaultValue: "100", description: { zh: "最大值，须大于最小值", en: "Upper limit, greater than min" } },
    { name: "step", type: "number", defaultValue: "1", description: { zh: "正数步长", en: "Positive step size" } },
    { name: "ticks", type: "number", defaultValue: "0", description: { zh: "等距刻度总数，含两端，2 至 101 个可见", en: "Evenly spaced marks including endpoints, visible from 2 and capped at 101" } },
    { name: "formatValue", type: "(value: number) => string", defaultValue: "String", description: { zh: "格式化浮动标签和读屏文本", en: "Format the pill and accessible value text" } },
    { name: "ariaLabel", type: "string", defaultValue: "\"Value\"", description: { zh: "滑块的无障碍名称", en: "Accessible name of the slider" } },
    { name: "disabled", type: "boolean", defaultValue: "false", description: { zh: "禁用交互", en: "Disable interaction" } },
    { name: "className", type: "string", defaultValue: "\"\"", description: { zh: "附加样式类名", en: "Additional CSS classes" } },
  ],
  discovery: {
    category: "controls",
    useCases: ["调节音量、透明度或生成强度", "用键盘精调带单位的参数", "Adjust a bounded setting with pointer, touch or keyboard"],
    searchTerms: ["elastic slider", "rubber band", "overscroll", "range input", "volume", "detents", "spring return", "弹性滑块", "范围选择", "橡皮筋", "音量调节", "参数调节", "刻度", "越界回弹"],
    visualTags: ["neutral", "spring", "tactile", "ticks", "dark-light"],
    interactions: ["pointer-drag", "touch", "keyboard", "page-keys", "overscroll", "reduced-motion"],
    caveat: "仅支持水平单滑块，刻度用于显示，吸附由步长控制。 Single horizontal thumb. Ticks are visual, while step controls snapping.",
  },
  stageHeight: 320,
};
