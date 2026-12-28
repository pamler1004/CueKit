# CueKit 项目进度记录

> 最后更新：2026-12-28 · 当前版本：`v0.3`（Sprint 2 完成，共 10 个原创组件上线）

## 总体进度仪表盘

| 阶段 | 模块 | 状态 | 说明 |
| --- | --- | --- | --- |
| Sprint 0 | 项目立项、一组件一目录架构、shadcn Registry + AI Skill CLI | ✅ 已完成 | 5 个首批 AI 组件上线，`npm run build` 与 `test:ai` 全通过 |
| Sprint 0.5 | 列表 1:1 真实尺寸重构（去除 `scale` 失真与调试按钮污染） | ✅ 已完成 | 首页与列表改 2 列满宽画廊 + `compact` 预览解耦 |
| Sprint 1 | 站点原创灵魂动效、Shiki 单色高亮、去雷同与活文档体系 | ✅ 已完成 | 正式定稿 `1A Cue Iris` + `2A Vertical Slot` + 原创品牌主张与阻尼节奏 |
| Sprint 2 | 5 个招牌创意 AI 微交互组件（把玩感 & 视觉惊艳度） | ✅ 已完成 | `thinking-orb`、`ai-image-reveal`、`magnetic-command-dock`、`attachment-dissolve`、`spotlight-feature-card` 全部上线验收 |
| Sprint 3 | 静态部署上线 + 接入 Leon 本机 Skill 真实狗食 | ⏳ 下一步 | Cloudflare Pages / Vercel 部署、绑定域名、同步本机 Skill |

---

## 详细迭代日志

### 2026-12-28 · Sprint 2（`v0.3` · 5 个招牌创意 AI 组件）
- [x] 新增 `thinking-orb`（180 颗 Canvas2D 物理粒子球，支持待机/思考/聆听/回答/完成形变、指针排斥力场、离屏自动停播与减动效）。
- [x] 新增 `ai-image-reveal`（扩散模型渐进显影卡片，自绘 3 套 SVG 艺术场景零版权风险，模糊去噪 + 噪点网格消解 + 扫光进度）。
- [x] 新增 `magnetic-command-dock`（连续高斯磁性放大 AI 快捷指令坞，含悬浮快捷键提示与触屏/减动效降级）。
- [x] 与 Codex 协同新增 `attachment-dissolve`（Canvas2D 粒子聚合上传 + 删除碎裂消散 + 邻居弹性补位 + 超限反馈）。
- [x] 与 Codex 协同新增 `spotlight-feature-card`（指针径向光束 + 1px 细边高光 + ≤3.5° 阻尼微倾斜，亮暗双主题高对比调优）。
- [x] 站内细节打磨：列表卡片统一固定 `h-[320px]` 齐平基线；首页精选 6 张 2×3 平衡展品窗 + 底部总览条；详情页舞台深浅反色按钮按当前全局主题智能切换「浅色舞台 / 深色舞台」。
- [x] 验收：`npm run build` 零错误（10 个组件全部生成 shadcn + AI 静态包）、`npm run test:ai` 3/3 通过、5 组中英文推荐词实测全部精准命中、Chrome 实机截图 7 张全检零控制台错误。

### 2026-12-28 · Sprint 1 最终定稿（提交 `c87d7a4`）
- 正式定稿原创 `Cue Iris`（520ms 光圈脉冲）+ `Vertical Slot`（220/300ms 纵滑），移除 161KB 外部 `liquid-glass` 与临时 `/lab`，更新首页原创 Slogan 与全站快阻尼曲线。

### 2026-12-28 · Sprint 1.5（提交 `17f0fb0`）
- 与 Codex 协同搭建 4 套原创动效对比实验页 `/#/lab`。

### 2026-12-28 · Sprint 1 初版（提交 `ade5a97`）
- 建立活文档体系、GSAP 侧栏/顶栏、构建期 Shiki 四阶单色高亮（客户端零 Shiki 包体）。

### 2026-12-28 · Sprint 0.5（提交 `323bdb5`）
- 列表页与首页重构为 2 列满宽 1:1 真实像素画廊，解耦 `compact` 预览与详情试玩。

### 2026-12-28 · Sprint 0（提交 `fa0e0b6`）
- 在 `Dev/CueKit` 立项，完成统一 Registry 构建器、AI Skill CLI 测试及首批 5 个 AI 组件。
