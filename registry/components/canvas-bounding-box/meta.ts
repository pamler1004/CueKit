import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "canvas-bounding-box",
  componentName: "CanvasBoundingBox",
  category: "creative-motion",
  name: { zh: "画布变换选框", en: "Canvas Bounding Box" },
  description: {
    zh: "带八个缩放控制点和旋转手柄的画布选框。支持 Shift 等比缩放、键盘微调、双击重置和实时尺寸读数。",
    en: "A design-tool selection box with eight resize handles, rotation, Shift-proportional scaling, keyboard nudge, double-click reset, and a live size and angle readout.",
  },
  dependencies: [],
  usage: `import { CanvasBoundingBox } from "@/components/cuekit/canvas-bounding-box";

<CanvasBoundingBox
  className="h-72"
  defaultValue={{ x: 0, y: 0, width: 142, height: 96, angle: 0 }}
  onValueChange={(box) => console.log(box)}
>
  <span>Selection</span>
</CanvasBoundingBox>`,
  recreationPrompt: "用局部坐标系计算旋转选框的拖拽和八方向缩放，等比缩放时保留对侧锚点。 Build a pointer-captured selection frame with resize handles and a separate rotation stem. Map resize deltas into local axes, support Shift locking, keyboard nudges and cancellation, and keep an upright numerical readout.",
  props: [
    { name: "children", type: "ReactNode", description: { zh: "选框内部的展示内容。", en: "Display content inside the selection." } },
    { name: "value", type: "BoundingBoxValue", description: { zh: "受控位置、宽高与角度。x、y 相对画布中心，角度单位为度。", en: "Controlled geometry. x and y are relative to the canvas center and angle is in degrees." } },
    { name: "defaultValue", type: "BoundingBoxValue", defaultValue: "{ x: 0, y: 0, width: 138, height: 94, angle: 0 }", description: { zh: "非受控初值和重置位置。", en: "Initial uncontrolled geometry and the reset target." } },
    { name: "onValueChange", type: "(value: BoundingBoxValue) => void", description: { zh: "变换或重置时回传当前几何参数。", en: "Reports geometry during transforms and reset." } },
    { name: "labels", type: "CanvasBoundingBoxProps['labels']", description: { zh: "可替换选框、移动、旋转与八个缩放控件的无障碍名称。", en: "Accessible names for the selection, move, rotate, and eight resize controls." } },
    { name: "className", type: "string", description: { zh: "画布外层尺寸和布局类。", en: "Canvas sizing and layout classes." } },
  ],
  discovery: {
    category: "motion",
    useCases: ["设计工具选区原型", "图像布局与变换", "Design canvas interaction prototype", "Image framing and positioning"],
    searchTerms: ["变换选框", "画布控制点", "拖拽缩放", "等比缩放", "旋转手柄", "键盘微调", "bounding box", "selection handles", "canvas transform", "rotate handle", "resize aspect ratio", "keyboard nudge"],
    visualTags: ["neutral", "technical", "design-tool", "dark-light"],
    interactions: ["drag", "eight-way-resize", "aspect-ratio-lock", "rotation", "keyboard-nudge", "double-click-reset"],
    caveat: "单一选区，选框内部为展示层。缩放最小边长为 72px，调用方负责持久化和业务约束。 One selection with presentational content. Resizing has a 72px minimum side and the caller owns persistence and business constraints.",
  },
  stageHeight: 420,
};
