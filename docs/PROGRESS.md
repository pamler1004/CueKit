# CueKit 项目进度记录

> 最后更新：2027-01-02（北京时间）· Cloudflare Pages 生产环境部署 124 个组件 + Design System v2.0 全站令牌化与静态门禁。

## 总体进度仪表盘

| 阶段 | 模块 | 状态 | 说明 |
| --- | --- | --- | --- |
| Sprint 0 | 项目立项、一组件一目录架构、shadcn Registry + AI Skill CLI | ✅ 已完成 | 5 个首批 AI 组件上线，`npm run build` 与 `test:ai` 全通过 |
| Sprint 0.5 | 列表 1:1 真实尺寸重构（去除 `scale` 失真与调试按钮污染） | ✅ 已完成 | 首页与列表改 2 列满宽画廊 + `compact` 预览解耦 |
| Sprint 1 | 站点原创灵魂动效、Shiki 单色高亮、去雷同与活文档体系 | ✅ 已完成 | 正式定稿 `Cue Iris` + `Vertical Slot` + 原创品牌主张与快阻尼节奏 |
| Sprint 2 | 5 个招牌创意 AI 微交互组件（把玩感 & 视觉惊艳度） | ✅ 已完成 | 累计 10 个组件，全部 100% 原创 MIT |
| Sprint 3 | 制定《组件本体六大顶层设计宪法》+ 5 个日常通用高质感控件 | ✅ 已完成 | 顶层设计宪法写入 `DESIGN.md` & `AGENTS.md`；累计 15 个组件全部验收 |
| Sprint 4 | 静态部署上线（Cloudflare Pages）+ 本机 Skill 接入准备 | ✅ 已上线 | [https://cuekit-ddi.pages.dev](https://cuekit-ddi.pages.dev) 与 GitHub 仓库已同步发布 |
| Sprint 5 | **v0.5 工程重构 + 60 组件大跃迁（8 大分类）+ 首页产品化** | ✅ 已发布 | 拆包懒加载、无 `#` 路由、全 60 组件真双语、光学级昼夜/语言切换与全站去描边减噪 |
| Sprint 6 | **v0.6 体验一致性感官文法 + 展台流画廊 + 12 个真实 AI 业务与机械手感组件（72 组件）** | ✅ 已完成 | 写入第零节感官文法、新增展台流原地 Preview/Code 秒切、中心淡出淡方格展台与侧栏图标过滤，并完成真实 Chrome 逐项质检 |

---

## 详细迭代日志

### 2027-01-02 · Design System v2.0 定稿、全站 `20px / 12px` 收束与防漂移门禁

- 重写 [DESIGN.md](../DESIGN.md)（v2.0，含机器可读 YAML Frontmatter 与 `.impeccable/design.json` sidecar），完整确立 95/5 OKLCH 色板、五阶光学展陈材质、三字体与 9 阶字阶、`4–20px` 圆角硬封顶与两层同心规则，以及反中文半栏折行死白铁律。
- 统一 [src/index.css](../src/index.css) 精确圆角令牌（`4/6/8/10/12/16/20px`）与浏览器选区/光标定制；全面清除 `src/` 中全部 17 种任意像素圆角（组件库外框 `39px / 30px` → `20px / 12px`，首页精选卡与工作流框 `37px / 28px` → `20px`，详情/展台流 `27px` → `20px / 12px`，取景器 `26/18/14px` → `20/16/12px`）及页头中文副标题 `max-w-lg` / `max-w-xl` 半栏截断。
- 彻底清零 `src/` 全站硬编码：取景器金属材质与螺钉抽离为 `--vf-*` 亮/暗 OKLCH 变量、9 处随机阴影统一为 `--shadow-card/floating/modal/vf-exhibit`、31 处半像素字号收拢至 9 阶标尺；清理 124 个组件里的 4 处非语义黑白与 8 处漏网圆角。
- 新增零依赖构建门禁 [scripts/check-design-tokens.mjs](../scripts/check-design-tokens.mjs) 与 7 项正反例对抗单测 [scripts/check-design-tokens.test.mjs](../scripts/check-design-tokens.test.mjs) 并挂入 `npm run build`，自动校验 `DESIGN.md ↔ src/index.css` 一致性并拦截野圆角、中文 `<p>` 跨行半栏截断、手写 `#hex`、非语义中性色、半像素字号与随机阴影。
- 通过 `npm run build`、`npm run test:ai`（3/3）及 Chrome 1440px 宽屏 + 320px 极窄屏亮/暗双极端实测（7 组路由 0 报错、0 溢出，实测圆角全部精确对齐 `20px / 16px / 12px`）。

### 2027-01-02 · 组件扩充（100 → 124 · 双 Antigravity 协同交付）

- 结合 LeiBox 120 项交互缺口对照与 CueKit 路线图，新增 24 个原创组件（AI 感官表达 5 个、精工表单与键盘排序 6 个、光学材质与创意表面 6 个、导航/滚筒/轨道/揭晓 7 个），涵盖 `ambient-voice-glow`、`agent-expression-avatar`、`focal-dot-field`、`inline-phrase-morph`、`processing-veil-card`、`stacked-metadata-strip`、`inertial-date-reel`、`tactile-action-button`、`morphing-search-input`、`tactile-select`、`spring-accordion`、`inertial-reorder-list`、`optical-shade-toggle`、`ascii-inspection-lens`、`frosted-reveal-surface`、`optical-loupe-lens`、`fluted-glass-surface`、`ink-spread-gallery`、`expanding-pill-menu`、`pushed-canvas-drawer`、`tear-strip-reveal`、`curved-symbol-picker`、`orbital-card-carousel`、`hold-to-burn-card`。完整清单见 [组件路线图](COMPONENTS-ROADMAP.md)。
- 全部 24 项完成 Chrome 亮/暗双主题、中/英双语、320px 窄屏与目录紧凑卡逐张目视核验；检出并修复 `curved-symbol-picker` 在 320px 下分类条裁切及紧凑卡留白问题。
- 构建（124 项）、AI Skill 单测及全部 24 项 `cuekit.mjs pull` SHA-256 逐字节比对通过。

### 2026-12-31 · 官网全页体验走查与精修

- 覆盖 6 组视口（320–1440 px、亮/暗主题、中/英文）× 11 条路由与端到端交互流，逐页核对并修复：
  - **窄屏与浮层**：修复 320 px 顶栏溢出与 `Copy for AI` 菜单向左侧裁切出屏问题，补齐 Esc 关闭与焦点回退；目录页窄屏下分类与筛选框自动折行保证可读宽度；展台流工具按钮统一 32 px 触控尺寸。
  - **导航、语义与无障碍**：移动侧栏与命令搜索升级为 Base UI Dialog（Esc 关闭、焦点管理、方向键滚动进视野）；新增跳至正文链接、404 兜底页、路由与双语同步 `document.title`；组件详情页右栏目录增加当前章节跟踪，上下组件翻页与页脚品牌改用语义链接；工作流已走过步骤支持直接点按回跳修改。
  - **首屏与文档一致性**：首页 4 张精选画廊展品即时挂载并修复粒子球首帧空白、消除中文副标题孤词并统一展品编号语言；清理 AI Skill 公开页外部参考字样，补齐文档代码块双语注释、复制失败提示与可点击静态端点链接。
- Chrome 复测通过 66 组视口渲染（0 溢出、0 报错）与全部修复项回归，构建与 AI Skill 测试通过。

### 2026-12-31 · 100 个组件全库体验验收

- 逐个复看亮暗渲染并操作主要交互，覆盖桌面和 320 / 375 px 窄屏。修复 20 个组件的入口裁切、触控热区、运行时减弱动效、键盘焦点和试玩状态反馈。
- Chrome 最终核对 400 组渲染与 100 条组件主要交互。重点复测窄屏触屏、滚动导航、运行中切换动效偏好和上传队列移除后焦点。构建与 AI Skill 测试通过。


### 2026-12-31 · 组件扩充（80 → 100）

- 新增组件覆盖文件入库与交接、协作权限、提示词录入、人工审阅、素材选择和编辑工具。完整条目和用途见 [组件路线图](COMPONENTS-ROADMAP.md)。
- 对照 LeiBox 的[上传反馈](https://leibox.pantoria.cn/docs/animations/upload-tile)、[集合布局切换](https://leibox.pantoria.cn/docs/animations/collection-layout-morph)和[文字批注](https://leibox.pantoria.cn/docs/animations/notes-text-color)，将逐项重试、连续切换和选中色标用于 CueKit 的原创组件。
- Chrome 逐项通过 20 个详情交互、80 组详情渲染及 40 组目录紧凑预览。验证了快捷键取消与焦点恢复、波形边界拖拽、运行时减少动态效果、亮暗主题和双语窄屏。20 项均通过 AI Skill 拉取与原始源码比对。


### 2027-01-18 · 「光学 01」全宽全景取景器

- 官网改为居中首屏与金属取景器。推理深度、照片对比和权限审批复用组件本体，展台可独立切换日光与暗房。
- 下方保留展品画廊、四步工作流和三种接入方式。工作流可以从指定步骤打开，中途入口预填前序示例供编辑。
- 组件库、shadcn Registry 和 AI 索引均维持 80 个组件。 本地构建和 AI Skill 测试通过，Chrome 验证了 5 个视口下的亮暗及中英 20 组组合，以及取景器键盘操作、审批、工作流下载与减弱动效。

### 2027-01-18 · 交互首页与摄影展简报试玩（75 → 80 组件）

- 首页改为双栏首屏。右侧预览可点选四个任务阶段，场景照片与状态反馈随之切换；为减弱动效设置提供静态呈现。
- 从首页、顶栏或组件库打开 `/workflows`。用示例资料完成收件、补问、校对、版本对照和采用，可在 15 秒内撤销采用，也可下载当前版本的 Markdown。
- 新增 `agent-clarification-card`、`pending-task-inbox`、`citation-review-strip`、`artifact-version-compare` 和 `undo-action-notice`。
- 生产部署已核验。主站与部署快照均提供同一构建，Registry 和 AI 索引各 80 项。线上实测完成补问、校对、版本采用、撤销及 Markdown 下载。 [主站](https://cuekit-ddi.pages.dev/) · [部署快照](https://56945b38.cuekit-ddi.pages.dev/)

### 2027-01-18 · 画廊浏览与 AI 工作流补齐（72 → 75 组件）

- 分类、浏览模式和筛选随链接保存，支持直接打开、刷新和从详情回到同一筛选；移动端使用单个分类选择控件。
- 首页提前露出精选组件，首页与目录复用同一预览卡；卡片使用真实链接，并从键盘顺序移除静态预览内的控件。
- 展台流延迟挂载视口外演示；源码失败可重试；预览亮暗覆盖复用全站令牌。
- 展示站首屏只加载目录摘要，Props、用法和提示词随单组件源码加载。
- 新增 `run-recovery-card`、`artifact-tray`、`change-review-queue`，补齐任务中断后的恢复、产物使用和多条建议审阅。

### 2026-12-29 · Sprint 6（`v0.6.0` · 体验一致性感官文法 + 展台流画廊 + 60 → 72 组件）
- [x] **体验一致性感官文法定稿（`DESIGN.md` 第零节）**：沉淀「三阶中性表面阶梯 + 精密光学仪器阻尼脾气 + 编辑部克制微文案」统一准则，确保多轮迭代与多组件之间的感受高度统一。
- [x] **画廊浏览体验升级（吸收美叶精华，保持 CueKit 统一美学）**：
  - 组件库新增 **展台流（Feed）模式**（`src/components/docs/feed-stage-card.tsx`、`src/pages/catalog-page.tsx`）：零跳转原地交互试玩、顶部无描边工具栏支持 `预览 / 源码` 秒切（按需加载 Shiki 单色高亮）、反转舞台明暗、一键重置 / 复制源码 / 下载 ZIP；网格模式卡片同步增加悬停一键复制。
  - 展台背景升级为**中心渐变淡出的淡方格网格**（`src/index.css`）；侧栏补齐 8 大分类细线图标与底部快速筛选框（`src/components/docs/docs-sidebar.tsx`）。
- [x] **新增 12 个统一风格高质量原创组件（60 → 72）**：
  - **Wave 6A（AI 创作与上下文 4 个）**：`mention-prompt-editor`、`selection-ai-toolbar`、`branch-switcher`、`model-selector-card`。
  - **Wave 6B（AI 治理、计划、记忆与溯源 4 个）**：`tool-approval-bar`、`agent-plan-card`、`memory-chip-vault`、`source-stack-pill`。
  - **Wave 6C（触觉物理、机械翻页与顶光导航 4 个）**：`slide-to-confirm`、`magnetic-stepper`、`split-flap-board`、`ambient-spotlight-tabs`。
- [x] **真实 Chromium 实机质检拦截并修复 2 处隐蔽缺陷**：
  - 拦截 `reasoning-trace/demo.tsx` 中 `requestAnimationFrame` 首帧回调时间戳略早于 `performance.now()` 导致 `steps[-1].durationMs` 偶发 `TypeError`，已做非负夹紧修复；
  - 肉眼截屏检出 `slide-to-confirm/index.tsx` 中 `color: transparent` 导致 `currentColor` 扫光文字完全透明的问题，改用 `WebkitTextFillColor: "transparent"` 与 `var(--foreground)` 彻底修复并复测通过。

### 2026-12-29 · Sprint 5（`v0.5` · 工程解耦 + 15 组件深度翻新 + 新增 45 个组件达 60 组件规模）
- [x] **核心工程架构升级（解决 50+ 组件包体隐患）**：
  - 重构 `scripts/build-registry.mts` 与 `src/components/docs/lazy-demo-stage.tsx`：`src/generated/registry.ts` 从 `1.4 MB` 降至 `15 KB`（零内联源码与高亮 HTML）；每个组件 Demo 拆分为 `3–19 KB` 异步独立 chunk，列表页通过 `IntersectionObserver` 视口懒挂载；详情页通过 `use-component-code.ts` 按需拉取 `/ai/code/<slug>.json`。
  - 升级 `src/context/app-context.tsx` 为无 `#` 的 History API 路由（保留旧 `/#/...` 链接自动迁移），补充 `public/_redirects` 适配 Cloudflare Pages，新增跟随主题自动切换的动态 SVG Favicon。
  - `registry/schema.ts` 与 AI 检索索引 Schema 扩展为 **8 大分类**：`ai-feedback`、`ai-composer`、`ai-workflow`、`creative-motion`、`navigation`、`surfaces`、`controls`、`feedback`。
- [x] **首页与站点产品化补齐**：
  - 新增交互式 `src/components/landing/agent-finder-demo.tsx`（首页直接输入或点选意图实时匹配组件并模拟 `cuekit.mjs recommend` / `pull`）。
  - 升级 `src/pages/home-page.tsx`（60 组件指标条、精选 6 张王牌展品、8 大分类直达卡、三路分发卡片）与全局极简页脚 `src/components/shell/site-footer.tsx`。
- [x] **现有 15 个组件全面翻新与 100% 真双语化**：
  - `ai-image-reveal` 升级为 3 套原创高分 Canvas 2D 建筑/自然/棱镜艺术场景 + 真实多级潜空间噪点扩散显影 + 进度拖动与暂停续播；`prompt-composer` 升级支持真实文件选择/拖放附件与 4 条 `/` 斜杠命令；全部 15 个原有 Demo 接入 `locale`（中/英实时联动零中文残留）。
- [x] **分 5 波并行建成 45 个全新高质量原创组件（累计 60 个）**：
  - **Wave 1（AI 思考与工作流 11 个）**：`effort-galaxy-slider`、`thinking-particles`、`dot-matrix-status`、`token-stream-text`、`radial-action-wheel`、`voice-waveform-pill`、`agent-timeline`、`citation-popover`、`context-meter`、`live-cursors-stage`、`terminal-runner-card`。
  - **Wave 2（创意物理与动效 8 个）**：`image-dust-dissolve`、`ink-reveal-slider`、`elastic-split-pane`、`liquid-metaball-menu`、`magnetic-button`、`text-scramble-morph`、`hold-to-confirm`、`confetti-burst-button`。
  - **Wave 3（导航定位与卡片材质 12 个）**：`fluid-tabs`、`sailing-toc`、`breadcrumb-morph`、`floating-pill-navbar`、`step-progress-rail`、`scroll-edge-dock`、`card-deck-swipe`、`holographic-tilt-card`、`expandable-bento-card`、`image-accordion-strip`、`folder-peek-card`、`perforated-ticket-card`。
  - **Wave 4（精密控件与浮层遥测 8 个）**：`otp-code-input`、`number-ticker`、`status-dot-picker`、`elastic-range-slider`、`fluid-tooltip`、`morphing-dialog`、`sparkline-stat-card`、`skeleton-shimmer-card`。
  - **Wave 5（跨生态精华吸收 6 个，灵感汲取 Magic UI / React Bits / Penpot）**：`animated-beam-flow`、`border-beam-card`、`infinite-marquee-wall`、`interactive-dot-grid`、`aurora-shader-surface`、`canvas-bounding-box`。
- [x] **图文类组件实景摄影升级（10 张原创 WebP，总计仅 648 KB）**：
  - 使用 Nano Banana 生成 10 张画廊级实景建筑/自然/器物/棱镜摄影（含像素级对齐的晨光/蓝调暮色悬挑海馆双图），统一压缩为轻量 WebP 落盘至 `public/demo-art/`。
  - 为 `ImageDustDissolve` 与 `AiImageReveal` 补齐原生 `src` 真图粒子采样与 5 级扩散金字塔能力（同时保留缺省程序画作回退），全面替换 `image-dust-dissolve`、`ai-image-reveal`、`ink-reveal-slider`、`image-accordion-strip` 与 `card-deck-swipe` 里的手绘 SVG 示意图。
- [x] **全站去描边与去分割线视觉减噪（Surface-First 画廊重构）**：
  - 全站 11 个外壳与页面文件（顶栏、侧栏、页脚、首页、组件列表、详情页、代码块、AI 接入页、命令搜索、Agent 检索演示）全面由“线框描边驱动”切换为“色块层次与留白驱动”：移除顶栏底线与按钮圆框、移除侧栏外框矩形、拆除首页展品双层浏览器外框与假标题栏、去边框化分类筛选胶囊/代码块/API 外框/底部翻页卡，仅保留极轻表格行分隔与页脚单条细线。
  - 顶栏桌面端改为 `md:grid-cols-[1fr_auto_1fr]` 严格几何居中，移除 Hero Logo 下方冗余指标胶囊。
- [x] **全站昼夜切换 & 中英切换质感重塑（`Cue Prism Iris` + `Cue Optical Focus`）**：
  - **昼夜切换**升级为原创 WebGL2 实时光学光圈色散波（[src/lib/motion/theme-transitions.ts](src/lib/motion/theme-transitions.ts)）：用 `36px -> 164px` 羽化径向渐变遮罩取代生硬 `clip-path: circle()`，叠加同帧锁步的三通道光学色散波前（暗色银蓝暮紫 / 亮色珍珠晴空）、微弱星尘光点、边沿光晕与太阳/月亮交叉旋转预热按钮，耗时与曲线调优至 `900ms cubic-bezier(0.28, 0.02, 0.36, 1)`，无硬边且不锁交互。
  - **中英切换**升级为空间光学移焦（[src/hooks/use-language-transition.ts](src/hooks/use-language-transition.ts)）：彻底消除旧版按钮/胶囊双层边框重影，改为剥离底色与描边的纯字形 `1.6px` 柔焦叠化，从 `EN / 中` 机械纵滑按钮向外按空间距离辐射，并自动对导航项、CTA 按钮与筛选标签做 `overflow: hidden` 宽度 FLIP 呼吸补间。
  - 经真实 Chromium 逐帧截图核验亮→暗、暗→亮与首页/列表页中英切换，控制台零报错。
- [x] **真实 Chromium 60 组件全量质检与缺陷修复**：
  - 全量扫描 60 个组件 + 首页 + 列表页的亮/暗主题、运行时异常、横向溢出与英文零中文残留；拦截并修复了 `fluid-tooltip` 的 Context 重复注册死循环（React #185）、3 处 Tailwind v4 `text-foreground`/`text-background` 同权覆盖导致暗色按钮隐字问题（`fluid-tooltip`、`sparkline-stat-card`、`floating-pill-navbar`），以及 `image-dust-dissolve` 舞台横向溢出判定问题。

### 2026-12-28 · Sprint 4.5（全库 15 组件深度质感自查与精修）
- [x] 修复 `ai-image-reveal`、`thinking-pill`、`streaming-actions`、`command-palette` 等全部 15 个旧组件的 60fps 动效、光学基线对齐与暗色 hover 对比度问题，并反哺写入 `DESIGN.md` 顶层宪法。

### 2026-12-28 · Sprint 0 – 4（立项至 Cloudflare Pages 首次验证）
- 完成统一 Registry 构建器、AI Skill CLI 测试、1:1 两列画廊、原创 `Cue Iris` + `Vertical Slot` 动效引擎、首批 15 个组件及 Cloudflare Pages 静态部署验证。
