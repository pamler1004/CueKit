# CueKit 界面与组件设计规范（Design Constitution）

本规范是 CueKit **全站外壳**与**所有组件本体**的最高设计真源。品牌主张：**「让每一次 AI 响应，都有恰到好处的反馈。」**（`Tactile cues for AI interfaces.`）

后续新增任何组件（无论由主控 Agent 还是协作 Agent 编写），均须严格遵守以下顶层规则，严禁凭感觉自由发挥导致风格漂移。

---

## 零、体验一致性感官文法（Unified Sensory Grammar）

CueKit 的一致性不是“所有组件硬抄同一组毫秒数和弹簧参数”，而是让用户在不同页面、不同组件间切换时，始终感受到**同一套工作室出品的材质、阻尼脾气与信息秩序**：

1. **三阶中性表面阶梯（Surface-First，少描边）**：
   - 画布 `bg-background` → 浅凹槽/舞台 `bg-muted/45` / `bg-stage` → 抬升面板 `bg-card`；
   - 优先靠微弱明度差与极轻内环（`ring-1 ring-inset ring-foreground/[0.06]` 或 `border-border/70`）建立边界，**禁止箱套箱双层粗描边、禁止装饰性彩色大面积铺底**；
   - 彩色（`emerald` / `sky` / `amber` / `rose`）仅作为语义信号点、极淡徽章（`bg-*-500/10 text-*-600 dark:text-*-400`）或细微状态提示出现，95% 画面保持零色偏 OKLCH 中性灰阶。
2. **统一的物理阻尼脾气（Precision Optical Instrument）**：
   - **按压即时**：所有可点控件给干脆轻按（`active:scale-[0.96..0.97]`，`120–150ms`），无粘滞延迟；
   - **展开有分量、收起更利落**：展开/切态走快阻尼减速到位（几乎零多余晃动），收起比展开快约 30%–40%；
   - **原地变形优于闪现替换**：状态与尺寸变化优先采用实测宽/高过渡、光学柔焦叠化、共享滑块或机械翻页，拒绝生硬的挂载闪跳；
   - **遥测数字零抖动**：所有计数、Token、延迟、进度、步骤编号统一 `font-mono tabular-nums`。
3. **一致的编辑部微文案与控件标尺**：
   - 中英文演示文案克制、真实、贴近现代 AI / 工程工作流（杜绝 lorem ipsum 和营销空话）；
   - 元信息统一 `text-[11px] font-mono tabular-nums text-muted-foreground`，交互试玩按钮统一不小于 `h-8 px-3.5 text-[13px]`，悬停态统一柔和中性底色（`hover:bg-muted`），暗色激活态绝不出现白字白底或刺眼全白高亮条。

---

## 一、组件本体六大顶层设计宪法（Component Constitution）

### 1. 视觉克制原则（Neutral First · 零色偏优先）
- **语义令牌优先**：所有组件必须使用 `bg-card`、`bg-background`、`bg-muted`、`border-border`、`text-foreground`、`text-muted-foreground`、`ring-ring` 等中性语义变量，**严禁硬编码 `#fff`/`#000`/`gray-xxx`**，确保亮/暗双主题天生一致。
- **高对比黑白为主激活态，列表选中行必须克制**：主按钮、激活开关使用 `bg-foreground text-background`；**但列表项/命令面板的 hover 与选中行必须使用柔和中性底色（`bg-muted text-foreground ring-1 ring-inset ring-border/70`）**，严禁在暗色模式下出现整条刺眼纯白高亮块；**彩色只用于表达真实语义状态**（成功 `emerald`、信息/检索 `sky`、警告/工具 `amber`、危险/删除 `rose`），禁止无意义彩虹渐变。
- **克制层次**：依靠 `1px` 细描边（`border-border`）与极轻投影（常态 `shadow-[0_1px_2px_rgba(0,0,0,0.04)]`，浮层最大 `0_8px_30px`）建立层次，不做厚重阴影或过曝发光。

### 2. 统一几何与字阶标尺（Unified Geometry Scale）
- **圆角严格四档**：
  - 键帽 / 微标：`rounded-md`（6px）
  - 内嵌芯片 / 小标签 / 列表项：`rounded-lg`（8px）或 `rounded-xl`（12px）
  - 独立卡片 / 面板容器：`rounded-2xl`（16px）
  - 胶囊按钮 / 开关 / 状态指示：`rounded-full`
- **交互热区底线**：
  - 常规按钮 / 选项卡 / 详情调试控件：**不小于 `h-8 px-3.5 text-[13px]`**
  - 图标按钮：`size-8`（32px）或紧凑栏内 `size-7`（28px）
  - 所有数字、计时、百分比、延迟、行号必须加 `font-mono tabular-nums`，杜绝数字变化时横向抖动。

### 3. 精密快阻尼手感（Tactile Precision · 绝不拖泥带水）
- **CueKit 专属动效气质**：像精密相机拨盘与轻脆机械开关——**利落、跟手、几乎零多余回弹晃动**。
- **统一动效参数基准**：
  - 按压反馈：`active:scale-[0.96]`（`120–150ms`）
  - 微状态切换 / 浮层展开：`200–300ms`，`ease: [0.22, 1, 0.36, 1]`；收起 `140–180ms`，`ease: [0.4, 0, 1, 1]`
  - 共享滑块 / 布局形变弹簧：`stiffness: 420–460, damping: 32–34`
  - 连续物理交互（指针倾斜/磁性/粒子）：3D 微倾斜上限 `≤ 3.5°`，离开后平稳复位，严禁让人眩晕。
  - **丝滑 60/120fps 硬红线**：严禁用 `setInterval` 步进驱动连续动画，严禁每帧重算 CSS `filter: blur()` 或 `backdrop-filter`；连续动画必须走 `requestAnimationFrame` + GPU 合成属性（`transform` / `opacity`）。
  - **文字绝不拉伸变形**：带文字的胶囊（如 `ThinkingPill`、`StreamingActions`）变宽时必须通过实测 `width` 平滑过渡，严禁在外层使用 Framer `layout`（其底层 `scaleX/scaleY` 会扭曲字体）。列表鼠标 hover 高亮须即时跟手，禁用拖尾飘移弹簧。

### 4. 可玩性与工程可用性双达标（Playable × Production-Ready）
- **每个组件必须有 1 个清晰的招牌微交互记忆点**，但不能为了炫技牺牲真实业务接入能力。
- **标准 React API 约定**：交互型通用控件必须同时支持**受控（`value` + `onValueChange` / `checked` + `onCheckedChange`）与非受控（`defaultValue` / `defaultChecked`）**，业务行为通过清晰回调暴露，组件本体内不得写死业务文案或假网络请求。

### 5. 无障碍与性能铁律（A11y & Resource Hygiene）
- 必须完整支持键盘导航（`Tab`、`Enter`、`Space`、方向键、`Escape`）、语义 ARIA 属性（`role`、`aria-checked`、`aria-selected`、`aria-expanded`、`aria-live`）与 `focus-visible:ring-2 focus-visible:ring-ring`。
- 必须响应 `prefers-reduced-motion: reduce`（停用位移、循环粒子、脉冲与 3D 倾斜，保留清晰状态变化）。
- Canvas / `requestAnimationFrame` / 定时器 / Observer 必须在组件卸载时 100% 清理，视口外自动休眠。

### 6. 单目录自包含与 1:1 展示契约
- `index.tsx` 必须是 100% 独立可复制文件，仅依赖 `react` / `motion/react` / `lucide-react` 等已声明外部包，**严禁引用站点内部 `@/` 工具**。
- `demo.tsx` 必须支持 `{ compact?: boolean }`：`compact=true` 用于首页与列表 1:1 真实尺寸纯净展示（零调试按钮、严禁 CSS `scale()` 压小失真）；`compact=false` 提供详情页完整交互试玩。
- `meta.ts` 必须提供丰富的中英文自然语言 `searchTerms` 与诚实的 `caveat` 限制说明。

---

## 二、展示站画廊外壳规范

### 1. 画廊中性色板
- **亮色模式**：暖白画布 `oklch(0.975 0.004 88)`，浅色演示台 `oklch(0.954 0.004 88)`，主文字 `oklch(0.145 0 0)`，次级文字 `oklch(0.50 0.004 88)`。
- **暗色模式**：深炭画布 `oklch(0.135 0 0)`，抬升卡片 `oklch(0.175 0 0)`，主文字 `oklch(0.975 0 0)`，次级文字 `oklch(0.67 0 0)`，半透明描边 `oklch(1 0 0 / 10%)`。
- **代码高亮四阶单色板（Shiki 构建期预渲染）**：
  - 亮色：`strong #0a0a0a` / `base #404040` / `muted #737373` / `faint #a3a3a3`
  - 暗色：`strong #fafafa` / `base #b3b3b3` / `muted #8a8a8a` / `faint #595959`

### 2. 昼夜切换 — Cue Prism Iris 光学光圈波纹
实现位于 [theme-transitions.ts](src/lib/motion/theme-transitions.ts)：主题按钮与 `D` 快捷键通过原生 View Transitions API + 独立 WebGL2 实时着色器层（悬停/聚焦即预热，零首帧卡顿），以按钮中心为圆心在 `900ms cubic-bezier(0.28, 0.02, 0.36, 1)` 内扩开羽化径向软边遮罩（羽化带随半径从 `36px` 自然呼吸至 `~164px`，无硬切边），叠加细腻三通道光学色散波前（暗色走银白→星蓝→暮紫，亮色走暖珍珠→晴空冰蓝）、微弱前沿暮色雾化、尾流星尘光点与屏幕边缘光晕吻合；主按钮保留在顶层并做太阳/月亮弹簧交叉旋转，全程不阻塞页面交互，无 WebGL2 时自动降级 Canvas 2D。

### 3. 中英切换 — Cue Optical Focus 空间光学移焦
实现位于 [use-language-transition.ts](src/hooks/use-language-transition.ts)：以顶栏 `EN / 中` 按钮为波源按空间距离辐射（`0..130ms` 错峰），按钮自身做 `300ms` 机械纵滑鼓轮切换；全页文本剥离容器底色/描边后沿真实几何位移向量（上限 `10px`，原位元素仅 `3px` 轻落）以 `1.6px` 光学柔焦叠化（退场 `240ms power2.out`，入场 `380ms power3.out`、`+110ms` 重叠）；导航项、CTA 胶囊与筛选标签通过 WAAPI `440ms` 平滑补间宽度（配合 `overflow: hidden` 杜绝双层描边重影与文字溢出），行高变化的区段同步做 `480ms` FLIP 纵向补位。

### 4. 侧栏、顶栏与画廊布局
- **侧栏分类折叠**（[docs-category-panel.tsx](src/components/docs/docs-category-panel.tsx)）：展开 `360ms power3.out`，收起 `260ms power2.inOut`，快速连续点击无缝反向。
- **顶栏滚动隐藏与滑回**（[scroll-hide-header.tsx](src/components/shell/scroll-hide-header.tsx)）：下滚 > 24px 隐藏，上滚 > 6px 以 `280ms power3.out` 滑回。
- **通用下拉浮层**（[motion-config.ts](src/lib/motion-config.ts)）：展开 `220ms cubic-bezier(0.22, 1, 0.36, 1)`，收起 `140ms`。
- **首页「光学 01」**：居中宣言下是全宽取景器。刻度、螺钉与金属边框只用于取景器外壳。日光与暗房只切换取景器内的展品主题，展品操作状态随切换保留。宽屏并排展示三个真实组件，窄屏垂直排布。
- **画廊网格**：首页选四件可进入详情的真实展品，桌面 2×2 排布。组件列表采用 2 列、统一固定高度 `h-[320px]` 的 1:1 预览卡。
