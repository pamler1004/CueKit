import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "live-cursors-stage",
  componentName: "LiveCursorsStage",
  category: "ai-workflow",
  name: {
    zh: "多 Agent 实时指针舞台",
    en: "Live Cursors Stage",
  },
  description: {
    zh: "迷你协作画布：多个 Agent 指针沿贝塞尔路径带阻尼滑行，拖尾角色名牌跟随，停留时给迷你卡片套上带角点的选区高亮；真实用户指针进入画布即刻加入。",
    en: "A mini collaborative canvas where autonomous agent cursors glide along damped Bezier paths with trailing name tags and corner-handled selection highlights on the cards they inspect, while the real user's pointer joins live.",
  },
  dependencies: ["motion"],
  usage: `import { LiveCursorsStage } from "@/components/cuekit/live-cursors-stage";

export function Example() {
  return (
    <LiveCursorsStage
      youName="You"
      nodes={[
        { id: "plan", x: 6, y: 12, width: 38, height: 32 },
        { id: "draft", x: 55, y: 9, width: 39, height: 42 },
      ]}
      agents={[
        {
          id: "planner",
          name: "Planner",
          tone: "sky",
          path: [
            { x: 28, y: 36, focus: "plan" },
            { x: 70, y: 38, focus: "draft" },
          ],
        },
      ]}
      renderNode={(node) => <span className="p-2 text-[11px]">{node.id}</span>}
    />
  );
}`,
  recreationPrompt: `Create a standalone React + Tailwind CSS v4 + Motion component named LiveCursorsStage.
Requirements:
- A rounded-2xl 2:1 canvas (overflow hidden) with a faint dot grid and absolutely positioned mini cards whose position and size are given in percent.
- Agent cursors follow a closed loop of waypoints. Each leg is a cubic Bezier that bows alternately left and right, eased in and out, then lingers for a dwell time. One requestAnimationFrame loop advances per-agent clock motion values; springs (stiffness 170, damping 26) give the arrow its damped glide and softer springs (110, 22) make the name pill trail behind.
- Each cursor is a crisp SVG arrow with a 1.6px background-colored outline and a rounded-full name pill that flips to the other side near the canvas edge.
- While an agent lingers on a waypoint it highlights the referenced card: a 1px tone-colored ring, faint wash, and four corner handles that fade in over 220ms. Overlapping agents get nested outlines.
- The real pointer is tracked via pointer events with spring smoothing and shown as a neutral "You" cursor. The canvas is focusable and arrow keys move that cursor (Shift steps further, Esc hides it).
- Pause the loop when the stage is offscreen (IntersectionObserver), clean up every frame, observer and timer, and under prefers-reduced-motion step cursors between waypoints instead of gliding.`,
  props: [
    {
      name: "nodes",
      type: "StageNode[]",
      description: {
        zh: "迷你卡片列表，x / y / width / height 均为画布百分比",
        en: "Mini cards with x / y / width / height in percent of the stage",
      },
    },
    {
      name: "agents",
      type: "StageAgent[]",
      description: {
        zh: "Agent 指针定义：id、name、tone 与闭合路径 path（每个途经点可设 travel / dwell / focus / bow）",
        en: "Agent cursors: id, name, tone, and a closed path whose waypoints accept travel / dwell / focus / bow",
      },
    },
    {
      name: "renderNode",
      type: "(node: StageNode) => ReactNode",
      description: { zh: "渲染每张迷你卡片的内部内容", en: "Renders the body of each mini card" },
    },
    {
      name: "youName",
      type: "string",
      defaultValue: '"You"',
      description: { zh: "真实用户指针的名牌文字", en: "Name tag shown on the real user's cursor" },
    },
    {
      name: "speed",
      type: "number",
      defaultValue: "1",
      description: { zh: "播放速度倍率", en: "Playback speed multiplier" },
    },
    {
      name: "paused",
      type: "boolean",
      defaultValue: "false",
      description: { zh: "冻结所有 Agent 指针，保留当前选区", en: "Freezes every agent cursor and keeps the current selection" },
    },
    {
      name: "ariaLabel",
      type: "string",
      description: { zh: "画布的无障碍名称", en: "Accessible name of the stage" },
    },
  ],
  discovery: {
    category: "workflow",
    useCases: [
      "多 Agent 编排工作台里展示规划、执行、审阅等 Agent 正在操作哪张卡片",
      "协作白板 / 文档编辑器的多人在线指针演示",
      "产品落地页的「AI 团队协作」动态示意",
      "Live presence layer for a multi-agent orchestration workspace showing which card each agent is working on",
      "Collaborative canvas with autonomous AI cursors and real user pointer tracking",
    ],
    searchTerms: [
      "cursor",
      "cursors",
      "presence",
      "collaboration",
      "multiplayer",
      "multi-agent",
      "agent",
      "canvas",
      "whiteboard",
      "bezier",
      "selection",
      "name tag",
      "live",
      "指针",
      "光标",
      "协作",
      "多人",
      "多智能体",
      "画布",
      "白板",
      "在线",
      "选区",
      "名牌",
    ],
    visualTags: ["minimal", "canvas", "cursor", "presence", "neutral", "dark-light"],
    interactions: ["pointer-tracking", "keyboard", "pause", "reduced-motion", "viewport-sleep"],
    caveat: "纯展示层：不包含真正的多人同步或 CRDT，Agent 路径由调用方以百分比坐标预先定义。迷你卡片内容需通过 renderNode 自行提供并保持紧凑；画布固定 2:1 比例。",
  },
  stageHeight: 440,
};
