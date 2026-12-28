# CueKit 组件路线图

> 策略：**所有组件严格遵循 [DESIGN.md](../DESIGN.md) 第一节《组件本体六大顶层设计宪法》**，确保跨阶段、跨 Agent 产出视觉与交互手感 100% 统一。

## Phase 1 · AI 应用基础骨架（已完成 5 / 5）

| Slug | 中文名 | 分类 | 状态 |
| --- | --- | --- | --- |
| `thinking-pill` | AI 思考状态胶囊 | AI 思考与反馈 | ✅ 已上线 |
| `reasoning-trace` | 推理轨迹折叠卡 | AI 思考与反馈 | ✅ 已上线 |
| `prompt-composer` | 智能 Prompt 输入框 | AI 输入与操作 | ✅ 已上线 |
| `tool-call-card` | 工具调用追踪卡 | AI 工具与轨迹 | ✅ 已上线 |
| `streaming-actions` | 流式输出操作栏 | AI 输入与操作 | ✅ 已上线 |

## Phase 2 · 招牌创意 AI 微交互（已完成 5 / 5）

| Slug | 中文名 | 核心卖点与微交互 | 状态 |
| --- | --- | --- | --- |
| `thinking-orb` | 粒子思考球 | 180 颗 Canvas2D 物理粒子，5 种智能体形态切换 + 指针排斥力场与点击波纹 | ✅ 已上线 |
| `ai-image-reveal` | AI 生图渐显卡片 | 扩散显影模糊去噪 + 噪点网格消解 + 扫描光带 + 3 套自绘 SVG 场景 | ✅ 已上线 |
| `magnetic-command-dock` | 磁性快捷指令坞 | 连续高斯磁性放大曲线 + 悬浮快捷键提示胶囊 + 弹性点按确认 | ✅ 已上线 |
| `attachment-dissolve` | 附件聚散托盘 | Canvas2D 粒子聚合上传 + 圆环进度 + 删除原地碎裂消散 + 邻居流畅补位 | ✅ 已上线 |
| `spotlight-feature-card` | 聚光功能卡片 | 指针径向光束 + 1px 细边高光折射 + 阻尼 3D 微倾斜（亮暗双主题适配） | ✅ 已上线 |

## Phase 3 · 日常通用高质感控件（已完成 5 / 5）

| Slug | 中文名 | 核心卖点与微交互 | 状态 |
| --- | --- | --- | --- |
| `tactile-switch` | 物理阻尼开关 | 按压滑块微拉伸 + 快阻尼回弹就位 + 三种尺寸 + 受控/非受控兼容 | ✅ 已上线 |
| `spring-segmented` | 弹簧分段选择器 | 共享弹簧滑块 + 左右方向键导航 + 图标与等宽计数徽章 | ✅ 已上线 |
| `diff-viewer-card` | AI 代码改动卡片 | 等宽行号与语义增删色 + 一键接受/拒绝/撤销微交互切换 | ✅ 已上线 |
| `glass-toast` | 磨砂通知栈 | 5 种语义状态 + 叠层景深堆叠 + 悬停扇形展开 + 撤销与关闭 | ✅ 已上线 |
| `command-palette` | 命令面板 | 内嵌与模态双模式 + 分组即时搜索 + 键盘高亮滑条与快捷键帽 | ✅ 已上线 |

## Phase 4 · 下一阶段方向（待定）

- 部署静态展示站至 Cloudflare Pages / Vercel，正式启用公开 URL 的 `shadcn` CLI 与 `npx skills add`。
- 将 `cuekit` Skill 接入 Leon 本机 AI 编程环境，在新项目里开启真实自用验证（Dogfooding）。
- 按真实项目需求持续沉淀更多高频组件（如流式 Markdown 渲染卡、多模态语音波形栏、弹性抽屉面板等）。
