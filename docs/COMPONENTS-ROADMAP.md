# CueKit 组件路线图

> 策略：**先做精 AI 应用专属微交互，再拓展高把玩感创意控件与日常通用组件**。宁缺毋滥，每个组件必须同时满足「项目真能用上」与「点两下就觉得爽」。

## Phase 1 · AI 应用基础骨架（已完成 5 / 5）

| Slug | 中文名 | 分类 | 状态 |
| --- | --- | --- | --- |
| `thinking-pill` | AI 思考状态胶囊 | AI 思考与反馈 | ✅ 已上线 |
| `reasoning-trace` | 推理轨迹折叠卡 | AI 思考与反馈 | ✅ 已上线 |
| `prompt-composer` | 智能 Prompt 输入框 | AI 输入与操作 | ✅ 已上线 |
| `tool-call-card` | 工具调用追踪卡 | AI 工具与轨迹 | ✅ 已上线 |
| `streaming-actions` | 流式输出操作栏 | AI 输入与操作 | ✅ 已上线 |

## Phase 2 · 招牌创意 AI 微交互（下一阶段核心，计划 5 个）

目标是拉高 CueKit 的**开源辨识度与把玩感**（类似 LeiBox 的玻璃文件夹 / 粒子思考球）：

| 计划 Slug | 中文名 | 核心卖点与微交互 | 优先级 |
| --- | --- | --- | --- |
| `thinking-orb` | 粒子思考球 | Canvas2D/物理粒子球，在待机/思考/聆听/回答间形变，且会躲避鼠标指针 | P0 |
| `ai-image-reveal` | AI 生图渐显卡片 | 模拟文生图过程：模糊光斑 → 粒子/网格逐步清晰定影 + 进度光带 + 重绘 | P0 |
| `magnetic-command-dock` | 磁性快捷指令坞 | 鼠标靠近图标平滑放大吸附，点击弹出带轻弹浮层的 AI 快捷指令菜单 | P1 |
| `attachment-dissolve` | 附件粒子上传卡 | 拖拽上传时从微光/粒子聚合成文件卡片，取消或删除时轻盈消散 | P1 |
| `spotlight-feature-card` | 指针光束卡片 | 跟随鼠标的柔和径向高光 + 极细亮边折射，适合模型/能力展示卡片 | P1 |

## Phase 3 · 日常通用高质感控件（后续按项目需要沉淀）

- `tactile-switch` — 物理阻尼弹性开关
- `spring-segmented` — 弹簧滑动分段选择器
- `glass-toast` — 轻弹堆叠通知胶囊
- `command-palette` — 极简高质感命令面板
- `diff-viewer-card` — AI 代码改动对比卡片（接受 / 拒绝带微交互反馈）
