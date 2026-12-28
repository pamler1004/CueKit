# CueKit 项目进度记录

> 最后更新：2026-12-28 · 当前版本：`v0.2`（Sprint 1 全部定稿，准备进入 Sprint 2 招牌组件阶段）

## 总体进度仪表盘

| 阶段 | 模块 | 状态 | 说明 |
| --- | --- | --- | --- |
| Sprint 0 | 项目立项、一组件一目录架构、shadcn Registry + AI Skill CLI | ✅ 已完成 | 5 个首批 AI 组件上线，`npm run build` 与 `test:ai` 全通过 |
| Sprint 0.5 | 列表 1:1 真实尺寸重构（去除 `scale` 失真与调试按钮污染） | ✅ 已完成 | 首页与列表改 2 列满宽画廊 + `compact` 预览解耦 |
| Sprint 1 | 站点原创灵魂动效、Shiki 单色高亮、去雷同与活文档体系 | ✅ 已完成 | 正式定稿 `1A Cue Iris` + `2A Vertical Slot` + 原创品牌主张与阻尼节奏，移除外部 WebGL 引擎与临时 `/lab` |
| Sprint 2 | 招牌创意 AI 微交互组件（把玩感 & 视觉惊艳度） | ⏳ 下一步 | 粒子思考球、AI 生图渐显卡片、磁性快捷指令坞、附件粒子上传卡、指针光束卡片 |
| Sprint 3 | 静态部署上线 + 接入 Leon 本机 Skill 真实狗食 | ⏳ 待开始 | Cloudflare Pages / Vercel 部署、绑定域名、同步本机 Skill |

---

## 详细迭代日志

### 2026-12-28 · Sprint 1 最终定稿（去雷同与瘦身）
- [x] Leon 拍板采用推荐原创组合：**1A 光圈脉冲（Cue Iris，520ms）** + **2A 机械微距纵滑（Vertical Slot，220/300ms）**。
- [x] 将外部 `src/lib/liquid-glass/`（161KB WebGL 引擎）与临时对比页 `src/pages/lab-page.tsx` 移入废纸篓，全站恢复 100% 原创代码。
- [x] 首页 Slogan 升级为 CueKit 原创主张：**「让每一次 AI 响应，都有恰到好处的反馈。」**（`Tactile cues for AI interfaces.`）。
- [x] 全站微交互曲线收敛为 CueKit 专属快阻尼（侧栏 `360ms power3.out`、顶栏 `280ms power3.out`、浮层 `220ms`），彻底告别原站慢回弹参数。
- [x] 全量同步更新 `DESIGN.md`、`AGENTS.md`、`README.md`、`docs/ARCHITECTURE.md`、`docs/PROGRESS.md`。

### 2026-12-28 · Sprint 1.5（提交 `17f0fb0`）
- 与 Codex 协同搭建 4 套原创动效对比实验页 `/#/lab`，供实机对比选型。

### 2026-12-28 · Sprint 1 初版（提交 `ade5a97`）
- 建立活文档体系、GSAP 侧栏/顶栏、构建期 Shiki 四阶单色高亮（客户端零 Shiki 包体）。

### 2026-12-28 · Sprint 0.5（提交 `323bdb5`）
- 列表页与首页重构为 2 列满宽 1:1 真实像素画廊，解耦 `compact` 预览与详情试玩。

### 2026-12-28 · Sprint 0（提交 `fa0e0b6`）
- 按 `/Users/leon/Project/AGENTS.md` 规范在 `Dev/CueKit` 立项，完成统一 Registry 构建器、AI Skill CLI 测试及首批 5 个 AI 组件。
