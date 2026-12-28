# CueKit 项目进度记录

> 最后更新：2026-12-28 · 当前版本：`v0.4`（Phase 1–3 全部收官，共 **15 个**原创组件上线）

## 总体进度仪表盘

| 阶段 | 模块 | 状态 | 说明 |
| --- | --- | --- | --- |
| Sprint 0 | 项目立项、一组件一目录架构、shadcn Registry + AI Skill CLI | ✅ 已完成 | 5 个首批 AI 组件上线，`npm run build` 与 `test:ai` 全通过 |
| Sprint 0.5 | 列表 1:1 真实尺寸重构（去除 `scale` 失真与调试按钮污染） | ✅ 已完成 | 首页与列表改 2 列满宽画廊 + `compact` 预览解耦 |
| Sprint 1 | 站点原创灵魂动效、Shiki 单色高亮、去雷同与活文档体系 | ✅ 已完成 | 正式定稿 `Cue Iris` + `Vertical Slot` + 原创品牌主张与快阻尼节奏 |
| Sprint 2 | 5 个招牌创意 AI 微交互组件（把玩感 & 视觉惊艳度） | ✅ 已完成 | 累计 10 个组件，全部 100% 原创 MIT |
| Sprint 3 | 制定《组件本体六大顶层设计宪法》+ 5 个日常通用高质感控件 | ✅ 已完成 | 顶层设计宪法写入 `DESIGN.md` & `AGENTS.md`；累计 **15 个**组件全部验收 |
| Sprint 4 | 静态部署上线（Cloudflare Pages）+ 本机 Skill 接入准备 | ✅ 线上已发布 | 已上线 [https://cuekit-ddi.pages.dev](https://cuekit-ddi.pages.dev)（81 静态文件 + `_headers` CORS），全部公开 AI / shadcn 端点实测 200 |

---

## 详细迭代日志

### 2026-12-28 · Sprint 4.5（全库 15 组件深度质感自查与精修）
- [x] `ai-image-reveal`：彻底移除 75ms `setInterval` 步进与逐帧 CSS `blur` 重绘，改为 60/120fps `requestAnimationFrame` + 双层预模糊 GPU `opacity`/`translate3d` 合成，重绘 3 套更精致 SVG 场景并统一状态胶囊与底栏 `leading-none` 光学基线对齐。
- [x] `thinking-pill` & `streaming-actions`：彻底移除外层 `layout` 防止字体缩放变形，改用 `ResizeObserver` 实测真实像素 `width` 过渡；校准 `13px` 正文 + `h-3 w-px` 分隔线 + `12px tabular-nums` 计时器基线并提亮扫光光学字重。
- [x] `command-palette`：修复暗色模式选中行刺眼纯白与 `layoutId` 悬停发飘问题，改为 Raycast/Linear 风格柔和中性底色（`bg-muted ring-border/70`）与零延迟跟手 hover。
- [x] 同步巡检并修复 `glass-toast`（`LoaderCircle` 旋转加载态 + `cursor-pointer`）、`spotlight-feature-card`（微倾斜收束至 `2.8°` + `rounded-2xl` + Safari `-webkit-mask-composite`）、`attachment-dissolve`（`rose`/`emerald` 语义色 + Canvas 离屏停播）、`prompt-composer`、`diff-viewer-card`、`tool-call-card`、`reasoning-trace`、`tactile-switch`、`thinking-orb`。
- [x] 将「60fps 零逐帧模糊重绘」「严禁 `layout` 拉伸文字」「列表克制高亮零飘移」反哺写入 `DESIGN.md` 顶层宪法。

### 2026-12-28 · Sprint 4（Cloudflare Pages 首次正式上线）
- [x] 新增 `public/_headers`（`/assets/*` 1 年强缓存；`/ai/*`、`/r/*`、`/.well-known/*`、`/llms.txt` 开启全站 CORS `*` 与 5 分钟边缘缓存）。
- [x] 升级 `scripts/build-registry.mts` 与 `src/pages/home-page.tsx`：全站 `npx skills add`、`shadcn` Registry 与 `cuekit.mjs` 的默认 `DEFAULT_ORIGIN` 全部跟随 `VITE_SITE_URL` 自动注入。
- [x] 通过 `wrangler pages` 创建并部署 `cuekit` 项目至线上地址：`https://cuekit-ddi.pages.dev`（新增 `docs/DEPLOY-CF.md` 与 `npm run deploy:cf` 一键脚本）。
- [x] 线上实测：首页、`/ai/search-index.json`、`/r/registry.json`、`/.well-known/skills/index.json`、`/llms.txt` 及远程 `cuekit.mjs recommend` 全部 200 通过。

### 2026-12-28 · Sprint 3（`v0.4` · 设计宪法定稿 + Phase 3 5 个通用高质感控件）
- [x] 在 `DESIGN.md` 正式确立《组件本体六大顶层设计宪法》（视觉克制、统一几何与字阶标尺、精密快阻尼手感、可玩×可用双达标、无障碍与性能铁律、单目录自包含与 1:1 契约），并在 `AGENTS.md` 设为所有新增组件强制门禁。
- [x] 按新宪法完成 5 个高质感日常控件（与 Codex 并行）：
  - `tactile-switch`（按压微拉伸物理阻尼开关）
  - `spring-segmented`（共享弹簧滑块分段选择器，支持方向键）
  - `diff-viewer-card`（AI 代码改动审阅卡，支持接受/拒绝/撤销）
  - `glass-toast`（磨砂堆叠通知栈，5 种语义态 + 悬停展开 + 撤销）
  - `command-palette`（内嵌/模态双模式命令面板 + 分组搜索 + 键盘高亮）
- [x] 验收：`npm run build` 2.41s 通过（15 个组件全量生成 shadcn + AI 静态目录）、`npm run test:ai` 3/3 通过、5 组新组件中文推荐检索全部 #1 命中、Chrome CDP 6 张实机截图巡检零错误。

### 2026-12-28 · Sprint 2（`v0.3` · 提交 `3ba8db1`）
- 上线 5 个招牌创意 AI 组件：`thinking-orb`、`ai-image-reveal`、`magnetic-command-dock`、`attachment-dissolve`、`spotlight-feature-card`；统一列表 `h-[320px]` 齐平基线与详情页智能舞台反色按钮。

### 2026-12-28 · Sprint 1（提交 `ade5a97` → `17f0fb0` → `c87d7a4`）
- 搭建活文档体系、构建期 Shiki 四阶单色高亮、正式定稿原创 `Cue Iris` + `Vertical Slot` 动效引擎并清理外部 WebGL 引擎与临时 `/lab`。

### 2026-12-28 · Sprint 0 & 0.5（提交 `fa0e0b6` → `323bdb5`）
- 在 `Dev/CueKit` 立项，完成统一 Registry 构建器、AI Skill CLI 测试、首批 5 个 AI 组件及 1:1 两列画廊重构。
