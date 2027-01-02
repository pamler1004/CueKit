# CueKit 组件总清单与路线图（124 个）

> 所有组件严格遵循 [DESIGN.md](../DESIGN.md) 第零节《体验一致性感官文法》与第一节《组件本体六大顶层设计宪法》：纯中性 OKLCH 语义令牌、亮/暗双主题、中/英双语 Demo、60fps GPU/rAF 优先、尊重 `prefers-reduced-motion`、1:1 原生 `compact` 预览、100% 原创 MIT 源码。

## 1. AI 思考与反馈（`ai-feedback` · 15 个）

| Slug | 中文名 | 核心卖点与交互 |
| --- | --- | --- |
| `thinking-pill` | AI 思考状态胶囊 | 多态平滑实测宽度形变 + 呼吸光点 + 扫光文字 + 真实 rAF 计时 |
| `thinking-orb` | 粒子思考球 | 180 颗 HiDPI Canvas 粒子，5 种智能体形态 + 指针排斥与波纹 |
| `reasoning-trace` | 推理轨迹折叠卡 | 思维链步骤时间轴、逐项耗时、流式高亮与自动折叠 |
| `ai-image-reveal` | AI 生图渐显卡片 | 3 套原创高分 Canvas 艺术画作 + 多级潜空间噪点扩散显影 + 进度拖动 |
| `effort-galaxy-slider` | 推理深度星云滑块 | 4 档推理强度驱动 240 粒子多环轨道星系物理联动与键盘滑块 |
| `thinking-particles` | 流体思维粒子场 | 200 粒子 + 空间网格神经连线，在待机/思考/流式/完成 4 形态间形变 |
| `dot-matrix-status` | LED 点阵状态胶囊 | 5×5 / 7×7 精密荧光点阵动画，6 种状态编排与等宽计时器 |
| `token-stream-text` | 流式词元显影器 | 零垂直跳动中英文逐词元渐显 + 柔和呼吸光标 + 速度/暂停/重播 |
| `source-stack-pill` | 来源堆叠胶囊 | 中性字母微章堆叠 + 悬停快阻尼扇形展开 + 点击弹出毛玻璃溯源清单 |
| `run-recovery-card` | 任务恢复卡 | 展示最近存档与已保留的进度，由调用方接入继续或重新开始 |
| `render-pass-meter` | 渲染分道进度尺 | 独立展示各渲染阶段的实际进度与失败状态。 |
| `response-rating-scale` | 回答评估标尺 | 按自定义标准评分，选中时展开展示评价依据。 |
| `ambient-voice-glow` | 语音边缘浮光 | 柔和光学声场浮光从画框边缘有机升起，随音量与待机/聆听/思考/回复状态实时呼吸 |
| `agent-expression-avatar` | 智能体表情头像 | 光学仪器风机械眼头像，支持 5 种状态表情、3 种几何外壳与阻尼指针视线跟随 |
| `focal-dot-field` | 双焦点点阵场 | 18×18 高精度点阵围绕双运动引力焦点呼吸缩放，支持指针牵引与三态显影 |

## 2. AI 输入与指令（`ai-composer` · 13 个）

| Slug | 中文名 | 核心卖点与交互 |
| --- | --- | --- |
| `prompt-composer` | 智能 Prompt 输入框 | 真实文件选择/拖放附件、4 条 `/` 斜杠命令菜单与深度思考切换 |
| `streaming-actions` | 流式输出操作栏 | 生成中停止态与完成后复制/重试/反馈态平滑宽度切换 |
| `attachment-dissolve` | 附件聚散托盘 | Canvas 粒子聚合上传、进度圆环、原地碎裂消散与弹簧补位 |
| `radial-action-wheel` | 径向扇形指令盘 | 点击或长按滑选 6 项 AI 快捷指令、指针角度弧线追踪与方向键导航 |
| `voice-waveform-pill` | 语音声波输入胶囊 | 4 态平滑形变、实时多柱谐波波形、录制计时、取消与发送 |
| `mention-prompt-editor` | 上下文引用编辑器 | `@` 行内搜索插入文件芯片、上下文 Token 用量读数与模型选择发送 |
| `selection-ai-toolbar` | 划词改写工具栏 | 框选正文或快速选句弹出原地 AI 润色/精简/翻译/解释预览与采纳撤回 |
| `branch-switcher` | 回答分支切换器 | 方向键逐版比对回复、历史版本跳转、Token 读数与新分支生成 |
| `agent-clarification-card` | Agent 补问卡 | 在任务停下的位置收集选项与文本，校验通过后交还调用方 |
| `model-selector-card` | 模型对比选择卡 | 下拉或常开对比面板，直观展示上下文窗口、能力标签与四档速度/智能仪表 |
| `prompt-variable-form` | 提示词变量表单 | 在变量标记旁填写实际值，通过表单校验后交给模板渲染。 |
| `output-format-picker` | 输出格式预览器 | 在格式选择旁实时展示对应的纯文本样例。 |
| `inline-phrase-morph` | 内联词组变形 | 句子内嵌可点击切换的词组胶囊，相同字符平滑重排，实测宽度弹性过渡并保持句式自然居中 |

## 3. AI 工具与协作（`ai-workflow` · 22 个）

| Slug | 中文名 | 核心卖点与交互 |
| --- | --- | --- |
| `tool-call-card` | 工具调用追踪卡 | 执行态/成功/失败指示、延迟徽章与入参/出参折叠检视 |
| `diff-viewer-card` | AI 代码改动审阅卡 | 等宽行号与语义增删色 + 一键接受/拒绝/撤销状态流转 |
| `agent-timeline` | 多步 Agent 时间轴 | 垂直细线轨道、脉冲节点、可展开并行子任务分支与逐项耗时 |
| `citation-popover` | AI 引用溯源浮窗 | 正文内联 `[1]` 角标悬停/聚焦弹出溯源卡片，支持指针桥接移入 |
| `context-meter` | 上下文容量仪 | 分段展示系统/对话/文件/工具 Token 占比、悬停拆解与 80%/92% 阈值告警 |
| `live-cursors-stage` | 多人协作光标舞台 | 多 Agent 贝塞尔阻尼光标、实时角色胶囊、选区高亮与真实指针追踪 |
| `terminal-runner-card` | 终端命令执行卡 | 命令行状态条、逐行流式单色日志折叠、退出码与一键复制 |
| `animated-beam-flow` | AI 节点流光连线 | 响应式贝塞尔路径能量光束，连接多输入源、AI 核心与输出目标（支持双向/调速） |
| `tool-approval-bar` | 工具授权审批条 | 工具名/风险徽章/等宽命令与折叠参数 + 拒绝/仅本次/始终允许三键原地收束审计条 |
| `agent-plan-card` | Agent 任务计划卡 | 执行前勾选/增删计划步骤，批准后逐项脉冲运行并回显实时计时 |
| `memory-chip-vault` | 长期记忆芯片库 | 分类筛选用户偏好记忆、暂停/恢复、回车新增与 4 秒遗忘撤销条 |
| `artifact-tray` | 任务产物托盘 | 用键盘选择交付文件，交给调用方打开或下载 |
| `change-review-queue` | 修改审阅队列 | 逐条采纳或跳过建议，显式提交已采纳的修改 ID |
| `pending-task-inbox` | 待处理任务收件箱 | 汇总待补问、待授权与可重试任务，筛选后打开对应任务 |
| `citation-review-strip` | 引用校对条 | 对照断言和来源原文，逐条记录校对结果 |
| `artifact-version-compare` | 产物版本对照 | 并排查看文本版本并选择采用 |
| `file-ingest-queue` | 文件入库队列 | 逐项展示文件上传进度、失败原因、重试和移除。 |
| `handoff-transfer` | 任务交接传输条 | 把传输起点、接收端和可中止的进度放在同一条轨道。 |
| `access-invite` | 协作者邀请表单 | 用邮箱邀请协作者，选定权限并识别已有访问权的邮箱。 |
| `presence-roster` | 协作者在场名册 | 头像与在线人数一眼可见，展开后逐人读取状态。 |
| `stacked-metadata-strip` | 叠放元数据标签条 | 优先级、代理、耗时与状态芯片默认紧凑叠放省空间，悬停、聚焦或点击时以快阻尼弹簧平滑展开 |
| `inertial-reorder-list` | 惯性微倾排序列表 | 拖拽卡片随速度克制微倾（≤ 3.2°）与邻项快阻尼让位；内置空格抓取+方向键与上下按钮键盘排序并保持焦点 |

## 4. 创意物理与动效（`creative-motion` · 18 个）

| Slug | 中文名 | 核心卖点与交互 |
| --- | --- | --- |
| `image-dust-dissolve` | 图像粒子消散重组 | Canvas 像素级采样成千上万颗粒，随风吹散并可中途随时逆向重组 |
| `ink-reveal-slider` | 墨迹与对比显影滑块 | 阻尼拖拽手柄、速度微倾与硬切帘/羽化波纹双模式（双自绘建筑场景） |
| `elastic-split-pane` | 弹性分栏拖拽器 | 越界对数橡皮筋拉伸阻力、松手弹性回弹、双击复位与键盘调节 |
| `liquid-metaball-menu` | 液态粘连菜单 | SVG Gooey 滤镜液滴拉丝融合 + 独立锐利图标层，支持环状/扇弧/横排 |
| `magnetic-button` | 磁吸引力按钮 | 指针距离场弹簧磁吸、内层 0.4× 视差与柔和径向高光 |
| `text-scramble-morph` | 字符解密形变器 | 零抖动等宽 ASCII/CJK 字符扰动收敛，支持变更/悬停/点击触发 |
| `hold-to-confirm` | 长按蓄力确认按钮 | 60fps 进度填充 + 圆环进度 + 临界微张力 + 松手回退，防误删利器 |
| `confetti-burst-button` | 微物理纸屑按钮 | 惰性挂载高分 Canvas 抛射重力与空气阻力粒子微爆，极克制画廊配色 |
| `interactive-dot-grid` | 交互脉冲点阵背景 | 指针邻域位移点亮 + 点击扩散阻尼冲击波的高分 Canvas 交互背景 |
| `canvas-bounding-box` | 设计工具缩放选区框 | 8 方向缩放句柄 + 顶部旋转柄 + 实时等宽 `W × H` / 角度读数 + Shift 等比锁 |
| `split-flap-board` | 机械翻页信息牌 | 600px 3D 透视上下双瓣独立翻板、真实 `rotateX` 跌落与错峰级联翻转 |
| `layer-explode-view` | 分层拆解视图 | 滑动控制图层间距，同时保留图层顺序和文字索引。 |
| `optical-shade-toggle` | 光学遮光帘开关 | 带精密垂直遮光帘与阻尼手柄的建筑取景窗，下拉遮光帘平滑过渡昼夜画面与内嵌状态卡 |
| `ascii-inspection-lens` | ASCII 字符检视镜 | 随指针阻尼跟随的圆形光学检视镜，实时采样像素明度并重绘为等宽 ASCII 密度字符与坐标遥测 |
| `frosted-reveal-surface` | 凝霜擦拭画布 | 覆于影像或卡片上的冰霜光学玻璃层，划过指针融化冰霜显露清晰底层，移开后缓慢重新凝结 |
| `ink-spread-gallery` | 墨晕扩散画廊 | 点击画面任意位置，下一幅作品从落点沿不规则墨水边界羽化晕开，伴随微边缘透镜折射 |
| `tear-strip-reveal` | 封条撕开揭晓卡 | 带顶边齿孔封条的触感凭证卡片，横向拖动撕开可中途停顿回弹，越过 88% 阈值揭晓内容与单色纸屑消散 |
| `hold-to-burn-card` | 长按灼烧确认卡 | 面向不可逆高危操作的长按确认卡，Canvas 2D 程序噪声驱动炭灰与微光边界从按钮外蔓，松手平滑退回 |

## 5. 导航与空间定位（`navigation` · 10 个）

| Slug | 中文名 | 核心卖点与交互 |
| --- | --- | --- |
| `fluid-tabs` | 流体指示条标签页 | 快阻尼滑动指示条 + 方向感知内容交叉滑移与完整方向键导航 |
| `sailing-toc` | 航迹侧栏目录 | 连续 SVG 阶梯折线轨道随当前章节丝滑绘制高亮进度段 |
| `breadcrumb-morph` | 折叠路径面包屑 | 深层路径自动折叠为交互胶囊，点击弹簧展开隐藏层级 |
| `floating-pill-navbar` | 悬浮胶囊导航栏 | 悬停跟手底色滑块 + 滚动自动收缩紧凑态切换 |
| `step-progress-rail` | 弹簧步骤导轨 | 路径填充动画、完成态勾号切换、当前步呼吸环与可回退节点 |
| `scroll-edge-dock` | 动态岛多态操作栏 | `ResizeObserver` 实测宽度在待机/多选批量操作/保存中/已保存间丝滑形变 |
| `ambient-spotlight-tabs` | 顶光漫射标签栏 | 快阻尼底部细线指示器 + 顶部光学聚光追踪指针 X 轴与方向键导航 |
| `collection-display-switch` | 集合视图切换器 | 在网格、列表和紧凑三种布局间切换，条目随布局原位移动。 |
| `expanding-pill-menu` | 胶囊展开导航菜单 | 紧凑悬浮胶囊导航栏，点击触发键基于实测宽高快阻尼形变为多列分组面板，文字全程零拉伸 |
| `pushed-canvas-drawer` | 推拉画布抽屉导航 | 展开时主画布向侧方推开或向下沉降微缩至 94.5%，露出底层错峰入场的目录面板 |

## 6. 卡片与画廊材质（`surfaces` · 17 个）

| Slug | 中文名 | 核心卖点与交互 |
| --- | --- | --- |
| `spotlight-feature-card` | 聚光功能卡片 | 三层指针径向聚光 + 1px 细边高光折射 + 阻尼 3D 微倾 |
| `card-deck-swipe` | 弹簧叠牌滑动栈 | 景深叠层、拖拽速度抛飞、左右角度旋转、徽章提示与撤销回弹 |
| `holographic-tilt-card` | 全息折射微倾卡 | 3D 透视卡 + 珍珠/钛金/棱镜全息光泽追踪 + 浮动景深层 |
| `expandable-bento-card` | 共享展开 Bento 卡 | 点击平滑展开为毛玻璃详情浮层，零文字变形、焦点回归与 ESC 关闭 |
| `image-accordion-strip` | 丝滑风琴画廊条 | 4 幅原创单色建筑几何画作，rAF 弹簧展开画幅与错峰浮现说明 |
| `folder-peek-card` | 拟物文件夹窥视卡 | 悬停/点击微掀半透明前盖、内部 3 张文档卡扇形弹簧探出 |
| `perforated-ticket-card` | 齿孔核销票据卡 | 真透明半圆裁切齿孔 + 虚线撕裂槽 + 条码 + 盖章核销冲击反馈 |
| `border-beam-card` | 流光描边容器 | 零布局开销 1px 细光束沿圆角边框匀速巡航，可调速度与暂停 |
| `infinite-marquee-wall` | 双行反向无缝跑马灯 | 双端柔和遮罩淡出 + 反向无缝循环 + 悬停暂停与调速 |
| `aurora-shader-surface` | 轻量流体光晕材质 | 零重依赖原生 Canvas 多谐波柔光流体与细腻胶片颗粒，3 套画廊色盘 |
| `metadata-drawer` | 参数抽屉 | 收拢技术参数，展开后对齐显示字段和值。 |
| `foldout-note` | 折页便笺 | 将长备注折叠在一句摘要下，打开时纸面逐步展开。 |
| `asset-contact-sheet` | 素材选片接触表 | 保留相片编号、预览与当前选择说明，支持键盘选片。 |
| `spring-accordion` | 实测快阻尼手风琴 | 基于 ResizeObserver 实测高度的触感折叠面板组，展开平滑让位、收起利落零畸变 |
| `optical-loupe-lens` | 光学放大检视镜 | 阻尼跟随指针或方向键对摄影作品或排版样张 1.6×–3.0× 光学放大，带十字准星与倍率徽章 |
| `fluted-glass-surface` | 棱纹玻璃画布 | 轻量 Canvas 2D 长虹棱纹玻璃表面，缓动光波经竖向圆柱棱条光学折射，前景插槽保持锐利清晰 |
| `orbital-card-carousel` | 3D 轨道环形卡片阵 | 3D 透视椭圆轨道展品阵围绕中心视觉慢速巡航，悬停、聚焦或横向拖拽暂停并抬升选中卡片 |

## 7. 精密表单与控件（`controls` · 21 个）

| Slug | 中文名 | 核心卖点与交互 |
| --- | --- | --- |
| `tactile-switch` | 物理阻尼开关 | 按压滑块微拉伸 + 快阻尼回弹 + 三种尺寸 + 标签联动 |
| `spring-segmented` | 弹簧分段选择器 | 共享弹簧滑块 + 方向键导航 + 图标与等宽计数徽章 |
| `otp-code-input` | 精密验证码输入框 | 3+3 分组滑动光圈、整串粘贴、退格回跳、错误轻抖与通过涟漪 |
| `number-ticker` | 机械数字滚轮 | 独立数位按增减方向纵滑滚转，支持千分位、小数与前后缀单位 |
| `status-dot-picker` | 状态点选择器 | 呼吸脉冲语义圆点 + 快阻尼弹簧菜单 + 键盘方向导航 |
| `elastic-range-slider` | 橡皮筋弹性滑块 | 拖过边界触发对数阻尼拉伸与弹性回弹 + 速度倾斜悬浮读数胶囊 |
| `magnetic-command-dock` | 磁性快捷指令坞 | 连续高斯磁性放大曲线 + 悬浮快捷键提示与弹性点击 |
| `command-palette` | 命令面板 | 内嵌/模态双模式 + 中英关键词搜索 + Raycast 风格克制键盘高亮 |
| `slide-to-confirm` | 滑轨确认开关 | 92% 阻尼锁定点 + 光学扫光文案 + 中性/高危双态 + 提前松手回弹与键盘确认 |
| `magnetic-stepper` | 磁阻微调步进器 | 机械按键 + 水平拖拽微调 + 光学微刻度尺 + 越界对数橡皮筋回弹 |
| `inline-rename` | 原位重命名 | 在标题位置直接改名，保存或取消后焦点回到触发器。 |
| `annotation-color-picker` | 文字批注调色盘 | 选择语义高亮或清除标注，勾号可脱离颜色识别选中项。 |
| `frame-scrubber` | 关键帧定位滑轨 | 拖动、方向键或逐帧按钮定位，并在同一轨道标出关键帧。 |
| `shortcut-recorder` | 快捷键录制器 | 聚焦时记录带修饰键的按键组合，可按 Esc 取消或清除绑定。 |
| `waveform-trimmer` | 波形选段器 | 直接拖动波形上的入出点，也可分别用滑块微调边界。 |
| `data-redaction-toggle` | 字段遮罩开关 | 用固定遮罩收起字段，主动显示后可按 Esc 再隐藏。 |
| `inertial-date-reel` | 惯性滚轮日期选择器 | 多列触感机械滚轮，支持轻扫惯性滑行、越界弹性阻尼、滚轮与方向键定位并磁吸中央读数窗 |
| `tactile-action-button` | 实体键程形变按钮 | 实体键程下沉与实测宽度平滑形变跨越待命、加载、成功与错误四态，文字绝不拉伸变形 |
| `morphing-search-input` | 呼吸形变搜索框 | 静默态紧凑收敛展示快捷键帽，聚焦平滑展宽，非空弹簧浮现清除按钮（清空保持焦点）与计数胶囊 |
| `tactile-select` | 槽位轻弹选择器 | 凹槽卡位式下拉选择器，选中轻弹装入触发器并完整支持 WAI-ARIA 键盘与防裁切定位 |
| `curved-symbol-picker` | 曲面折边符号选择器 | 圆柱透视滚筒符号与图标选择器，滚入上下边缘物理内弯折淡出，顶部搜索与分类固定清晰 |

## 8. 通知浮层与数据（`feedback` · 8 个）

| Slug | 中文名 | 核心卖点与交互 |
| --- | --- | --- |
| `glass-toast` | 磨砂通知栈 | 5 种语义状态 + 叠层景深堆叠 + 悬停/聚焦扇形展开 + 撤销 |
| `fluid-tooltip` | 流体共享悬停提示 | 跨相邻按钮滑移形变单一共享气泡 + 方向感知文字切换 + 快捷键帽 |
| `morphing-dialog` | 触发源形变弹窗 | 从按钮精确矩形平滑生长为居中毛玻璃弹窗，关闭收回原位 |
| `sparkline-stat-card` | 交互微折线指标卡 | 单调三次贝塞尔微折线 + 指针/键盘吸附准星 + 实时等宽读数与涨跌徽章 |
| `skeleton-shimmer-card` | 骨架屏丝滑溶解卡 | 零布局偏移同几何覆层网格，从微光骨架屏平滑溶解为真实内容 |
| `undo-action-notice` | 限时撤销提示 | 按绝对截止时间提供撤销入口，由调用方执行恢复 |
| `quota-ledger` | 用量预算账本 | 把用量分项和剩余额度对齐显示，超出预算时强调差额。 |
| `processing-veil-card` | 光雾确认回执卡 | 高风险确认卡提交时以柔雾与上浮微粒遮罩细节，经两段状态播报后揭示清晰回执 |

---

## 竞品对照与候选

- 补问卡和收件箱吸收了将人工问题直接放进任务、将待办集中展示的思路。CueKit 分别提供可验证的表单和跨任务的状态入口。[assistant-ui 工具审批](https://www.assistant-ui.com/docs/tools/tool-approvals) · [AI Elements Question](https://elements.ai-sdk.dev/components/question) · [Queue](https://elements.ai-sdk.dev/components/queue)
- 引用校对、版本对照和限时撤销把查看原文、采用结果和恢复变成连续操作。对照与撤销由接入方持有状态。[AI Elements Inline Citation](https://elements.ai-sdk.dev/components/inline-citation) · [Checkpoint](https://elements.ai-sdk.dev/components/checkpoint)
- 键盘排序控件已落地为 `inertial-reorder-list`，支持指针速度微倾拖拽与空格抓取/上下键排序、焦点保留及 `aria-live` 位次播报。
