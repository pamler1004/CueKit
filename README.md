# CueKit

**让每一次 AI 响应，都有恰到好处的反馈。**

CueKit 是基于 **React 19 + TypeScript + Tailwind CSS v4 + Motion** 构建的个人开源组件库，主打纯中性美术馆画廊美学、CueKit 原创交互动效，以及「一组件一目录 → 三路分发」的极简工程架构。

## 核心特点

- **纯中性画廊美学（亮/暗双主题）**：OKLCH 无色偏灰阶令牌；按 `D` 键触发原创 **Cue Iris 光圈脉冲**切换明暗主题；点 `EN / 中` 触发 **Vertical Slot 机械微距纵滑**切换中英文；按 `⌘K` 全局检索。
- **AI 专属 + 日常高质感双轨组件**：已严格按 [DESIGN.md](./DESIGN.md) 六大设计宪法内置 **15 个**独立组件（全部支持亮/暗双主题、`prefers-reduced-motion` 与干净卸载）：
  - **AI 思考与反馈**：`thinking-pill`、`reasoning-trace`、`thinking-orb`、`ai-image-reveal`
  - **AI 输入与操作**：`prompt-composer`、`streaming-actions`、`attachment-dissolve`
  - **AI 工具与轨迹**：`tool-call-card`、`diff-viewer-card`
  - **通用交互控件与表面**：`tactile-switch`、`spring-segmented`、`magnetic-command-dock`、`command-palette`、`spotlight-feature-card`、`glass-toast`
- **一套源码，三路分发**：
  1. **在线试玩展示站**：1:1 真实尺寸预览、构建期 Shiki 四阶单色高亮、下载 ZIP、一键「复制给 AI」
  2. **shadcn Registry 兼容**：自动生成 `/r/registry.json` 与 `/r/<slug>.json`
  3. **零后端 AI Skill**：自动生成 `/ai/search-index.json`、`/ai/packages/<slug>/react.json`、`/.well-known/skills/index.json` 与 `/llms.txt`，配合零依赖 CLI `cuekit.mjs` 实现 `recommend / search / show / pull`（SHA-256 校验 + 冲突保护）

## 本地运行

需要 Node.js 22+：

```sh
npm install
npm run dev
```

打开 [http://localhost:5178](http://localhost:5178) 即可浏览并实时试玩所有组件。

## 常用命令

```sh
npm run registry:build   # 扫描 registry/components/ 并重建所有索引、Registry、Shiki 高亮与 AI Skill 静态目录
npm run build            # 重建 Registry + TypeScript 校验 + Vite 生产静态打包（输出至 dist/）
npm run test:ai          # 运行 AI Skill CLI 自动化测试（recommend / exclude-tag / pull 校验与冲突保护）
```

## 新增组件（零中心配置）

只需新建一个目录：

```text
registry/components/<your-slug>/
├── meta.ts      # 名称、分类、Props、AI 检索词与注意事项
├── index.tsx    # 独立 React 组件本体（零站点耦合）
└── demo.tsx     # 展示站交互试玩用例（支持 compact 列表纯净预览）
```

运行 `npm run registry:build` 后，展示站、shadcn Registry 与 AI Skill 静态目录将全部自动更新。

## 开源协议

[MIT](./LICENSE)
