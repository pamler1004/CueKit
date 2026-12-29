# CueKit

**让每一次 AI 响应，都有恰到好处的反馈。** · *Tactile cues for AI interfaces.*

CueKit 是基于 **React 19 + TypeScript + Tailwind CSS v4 + Motion** 构建的开源微交互组件画廊，主打纯中性美术馆白墙美学、原创光学交互动效，以及「一组件一目录 → 三路分发」的极简工程架构。

- **在线画廊**：[https://cuekit-ddi.pages.dev](https://cuekit-ddi.pages.dev)
- **开源协议**：[MIT](./LICENSE)

---

## 核心特点

- **纯中性画廊美学（亮/暗双主题）**：OKLCH 零色偏灰阶令牌；按 `D` 键或点右上角图标触发原创 **Cue Prism Iris 光学光圈色散波**（WebGL2 实时着色器 + 羽化径向软边遮罩）；点 `EN / 中` 触发 **Cue Optical Focus 空间光学移焦**；按 `⌘K` 全局检索。
- **80 个原创独立组件 · 覆盖 8 大高频场景**（全部 100% 遵循 [DESIGN.md](./DESIGN.md) 体验一致性感官文法与六大设计宪法，支持中英双语演示、亮/暗主题、`prefers-reduced-motion` 与干净卸载）：
  - **AI 思考与反馈（10）**：`thinking-pill`、`thinking-orb`、`reasoning-trace`、`ai-image-reveal`、`effort-galaxy-slider`、`thinking-particles`、`dot-matrix-status`、`token-stream-text`、`source-stack-pill`、`run-recovery-card`
  - **AI 输入与指令（10）**：`prompt-composer`、`streaming-actions`、`attachment-dissolve`、`radial-action-wheel`、`voice-waveform-pill`、`mention-prompt-editor`、`selection-ai-toolbar`、`branch-switcher`、`model-selector-card`、`agent-clarification-card`
  - **AI 工具与协作（16）**：`tool-call-card`、`diff-viewer-card`、`agent-timeline`、`citation-popover`、`context-meter`、`live-cursors-stage`、`terminal-runner-card`、`animated-beam-flow`、`tool-approval-bar`、`agent-plan-card`、`memory-chip-vault`、`artifact-tray`、`change-review-queue`、`pending-task-inbox`、`citation-review-strip`、`artifact-version-compare`
  - **创意物理与动效（11）**：`image-dust-dissolve`、`ink-reveal-slider`、`elastic-split-pane`、`liquid-metaball-menu`、`magnetic-button`、`text-scramble-morph`、`hold-to-confirm`、`confetti-burst-button`、`interactive-dot-grid`、`canvas-bounding-box`、`split-flap-board`
  - **导航与空间定位（7）**：`fluid-tabs`、`sailing-toc`、`breadcrumb-morph`、`floating-pill-navbar`、`step-progress-rail`、`scroll-edge-dock`、`ambient-spotlight-tabs`
  - **卡片与画廊材质（10）**：`spotlight-feature-card`、`card-deck-swipe`、`holographic-tilt-card`、`expandable-bento-card`、`image-accordion-strip`、`folder-peek-card`、`perforated-ticket-card`、`border-beam-card`、`infinite-marquee-wall`、`aurora-shader-surface`
  - **精密表单与控件（10）**：`tactile-switch`、`spring-segmented`、`otp-code-input`、`number-ticker`、`status-dot-picker`、`elastic-range-slider`、`magnetic-command-dock`、`command-palette`、`slide-to-confirm`、`magnetic-stepper`
  - **通知浮层与数据（6）**：`glass-toast`、`fluid-tooltip`、`morphing-dialog`、`sparkline-stat-card`、`skeleton-shimmer-card`、`undo-action-notice`
- **一套源码，三路分发**：
  1. **在线试玩展示站**：网格 / **展台流（原地可玩 + Preview / Code 秒切）** / 列表三视图切换、1:1 真实尺寸预览、按需懒加载拆包、构建期 Shiki 四阶单色高亮、下载 ZIP、一键「复制给 AI」
  2. **shadcn Registry 兼容**：自动生成 `/r/registry.json` 与 `/r/<slug>.json`，支持 `npx shadcn@latest add` 一行拉取
  3. **零后端 AI Skill**：自动生成 `/ai/search-index.json`、`/ai/packages/<slug>/react.json`、`/.well-known/skills/index.json` 与 `/llms.txt`，配合零依赖 CLI `cuekit.mjs` 实现 `recommend / search / show / pull`（SHA-256 校验 + 冲突保护）

## AI Skill 一键接入

```sh
npx skills add https://cuekit-ddi.pages.dev --skill cuekit
```

## 本地运行

需要 Node.js 22+：

```sh
npm install
npm run dev
```

打开本地地址即可浏览全部 80 个组件。通过「工作流」可以走完摄影展简报的补问、校对、版本采用、撤销和 Markdown 下载。

## 常用命令

```sh
npm run registry:build   # 扫描 registry/components/ 并重建所有索引、Registry、Shiki 高亮与 AI Skill 静态目录
npm run build            # 重建 Registry + TypeScript 校验 + Vite 生产静态打包（输出至 dist/）
npm run test:ai          # 运行 AI Skill CLI 自动化测试（recommend / exclude-tag / pull 校验与冲突保护）
npm run deploy:cf        # 构建生产包并部署至 Cloudflare Pages
```

## 新增组件（零中心配置）

只需新建一个目录：

```text
registry/components/<your-slug>/
├── meta.ts      # 名称、分类、Props、AI 检索词与注意事项
├── index.tsx    # 独立 React 组件本体（零站点耦合）
└── demo.tsx     # 展示站交互试玩用例（支持 compact 与 locale 双语模式）
```

运行 `npm run registry:build` 后，展示站、shadcn Registry 与 AI Skill 静态目录将全部自动更新。

## 开源协议

[MIT](./LICENSE)
