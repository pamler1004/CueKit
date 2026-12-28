# CueKit 项目进度记录

> 最后更新：2026-12-28 · 当前版本：`v0.2`（Sprint 1 站点灵魂动效与活文档体系完成）

## 总体进度仪表盘

| 阶段 | 模块 | 状态 | 说明 |
| --- | --- | --- | --- |
| Sprint 0 | 项目立项、一组件一目录架构、shadcn Registry + AI Skill CLI | ✅ 已完成 | 5 个首批 AI 组件上线，`npm run build` 与 `test:ai` 全通过 |
| Sprint 0.5 | 列表 1:1 真实尺寸重构（去除 `scale` 失真与调试按钮污染） | ✅ 已完成 | 首页与列表改 2 列满宽画廊 + `compact` 预览解耦 |
| Sprint 1 | 站点灵魂动效、Shiki 单色高亮与活文档体系（对齐 LeiBox 级完成度） | ✅ 已完成 | 昼夜光带扫屏、重力聚焦中英转场、GSAP 侧栏/顶栏、Shiki 预渲染高亮、全套项目文档 |
| Sprint 2 | 招牌创意 AI 微交互组件（把玩感 & 视觉惊艳度） | ⏳ 下一步 | 粒子思考球、AI 生图渐显卡片、磁性快捷指令坞、附件粒子上传卡、指针光束卡片 |
| Sprint 3 | 静态部署上线 + 接入 Leon 本机 Skill 真实狗食 | ⏳ 待开始 | Cloudflare Pages / Vercel 部署、绑定域名、同步本机 Skill |

---

## 详细迭代日志

### 2026-12-28 · Sprint 0（提交 `fa0e0b6`）
- 按 `/Users/leon/Project/AGENTS.md` 规范在 `Dev/CueKit` 立项。
- 搭建 Vite + React 19 + TypeScript + Tailwind CSS v4 + Motion + Base UI 骨架。
- 完成统一构建器 `scripts/build-registry.mts`：自动扫描 `registry/components/*/`，同步产出展示站注册表、`public/r/*.json`（shadcn）、`public/ai/*`（分层 AI 索引与 SHA-256 源码包）、`public/.well-known/skills/` 与 `public/llms.txt`。
- 完成零依赖 AI Skill CLI `integrations/skills/cuekit/scripts/cuekit.mjs` 及自动化测试 `scripts/cuekit-skill.test.mjs`（3/3 通过）。
- 落地首批 5 个 AI 组件：`thinking-pill`、`reasoning-trace`、`prompt-composer`、`tool-call-card`、`streaming-actions`。

### 2026-12-28 · Sprint 0.5（提交 `323bdb5`）
- 修复首页/组件列表 3 列窄卡 + `scale-[0.74]` 导致的字号与按钮失真问题。
- 将 `demo.tsx` 拆分为 `compact` 纯净卡片预览与详情页完整试玩；画廊改为 2 列满宽 1:1 像素渲染。

### 2026-12-28 · Sprint 1.5（去雷同 · 4 套 CueKit 签名动效对比实验页）
- [x] 与 Codex 协同新增 `src/lib/motion/theme-transitions.ts`：实现 **1A 光圈脉冲（Cue Iris，520ms View Transitions 圆形光圈 + 极细单色光环）** 与 **1B 中心单色折射波（Center Ripple，220+1100ms 冰银色中心波纹）**，彻底区别于 LeiBox 的 2.7s 顶到底彩虹带。
- [x] 升级 `src/hooks/use-language-transition.ts`：实现 **2A 机械微距纵滑（Vertical Slot，8px 无模糊 220/300ms）** 与 **2B 流式水平扫换（Stream Wipe，300/360ms AI 流式展开）**，告别原站原地模糊淡化。
- [x] 新增实时对比页 `/#/lab`（`src/pages/lab-page.tsx`），选择任意方案即时全站生效并写入 `localStorage` 持久化，待 Leon 实测拍板后收敛为唯一正式默认引擎。
- [x] 验收：`npm run build` 零错误、`npm run test:ai` 3/3 通过、Chrome 实测 4 种切换 + 宽窄屏 + 减动效 + 清理全通过。

### 2026-12-28 · Sprint 1（本次完成）
- [x] 建立完整活文档体系：`AGENTS.md`、`DESIGN.md`、`docs/PROGRESS.md`、`docs/ARCHITECTURE.md`、`docs/COMPONENTS-ROADMAP.md`。
- [x] 移植原版 MIT Liquid Glass 昼夜彩色光带扫屏切换引擎至 `src/lib/liquid-glass/`（保留原作者 `LICENSE`），懒加载独立分包（gzip 59.8 KB），支持点击主题按钮与 `D` 快捷键，悬停预热，减动效/不支持环境自动降级。
- [x] 移植中英语言切换「重力聚焦模糊交叉转场」（`src/hooks/use-language-transition.ts`，GSAP + FLIP 布局补位，滚动/点击/按键安全收尾）。
- [x] 升级侧栏分类为 GSAP `back.out(1.2)` 620ms 轻弹展开（`src/components/docs/docs-category-panel.tsx`），支持中途打断无缝反向。
- [x] 接入滚动隐藏与回弹显现顶栏（`src/components/shell/scroll-hide-header.tsx`，`back.out(1.5)` 内容轻弹，展开菜单/键盘聚焦自动锁定）。
- [x] 在 `scripts/build-registry.mts` 中接入构建期 Shiki 四阶单色语法高亮（`cuekit-mono-light` / `cuekit-mono-dark`），客户端零 Shiki 解析体积。
- [x] 验收：`npm run build` 1.65s 通过、`npm run test:ai` 3/3 通过、实机截图核验 Shiki 高亮与排版无异常。
