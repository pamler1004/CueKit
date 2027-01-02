---
name: CueKit
description: Precision optical-instrument & white-wall gallery design system for open-source AI micro-interaction components.
colors:
  alabaster-canvas: "oklch(0.975 0.004 88)"
  alabaster-stage: "oklch(0.954 0.004 88)"
  alabaster-muted: "oklch(0.942 0.004 88)"
  alabaster-card: "oklch(0.996 0.002 88)"
  alabaster-popover: "oklch(0.998 0.002 88)"
  ink-primary: "oklch(0.145 0 0)"
  ink-muted: "oklch(0.50 0.004 88)"
  hairline-light: "oklch(0.892 0.005 88)"
  focus-ring-light: "oklch(0.68 0 0)"
  obsidian-canvas: "oklch(0.135 0 0)"
  obsidian-stage: "oklch(0.165 0 0)"
  obsidian-card: "oklch(0.175 0 0)"
  obsidian-muted: "oklch(0.215 0 0)"
  pearl-primary: "oklch(0.975 0 0)"
  pearl-muted: "oklch(0.67 0 0)"
  hairline-dark: "oklch(1 0 0 / 10%)"
  focus-ring-dark: "oklch(0.556 0 0)"
  signal-success: "oklch(0.62 0.17 152)"
  signal-info: "oklch(0.62 0.15 245)"
  signal-warning: "oklch(0.72 0.16 75)"
  signal-danger: "oklch(0.60 0.21 20)"
typography:
  display:
    fontFamily: "Geist, MiSans, PingFang SC, system-ui, sans-serif"
    fontSize: "clamp(2.25rem, 5.2vw, 4.35rem)"
    fontWeight: 600
    lineHeight: 1.08
    letterSpacing: "-0.035em"
  h1:
    fontFamily: "Geist, MiSans, PingFang SC, system-ui, sans-serif"
    fontSize: "1.875rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.03em"
  h2:
    fontFamily: "Geist, MiSans, PingFang SC, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.025em"
  h3:
    fontFamily: "Geist, MiSans, PingFang SC, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: "-0.015em"
  body:
    fontFamily: "Geist, MiSans, PingFang SC, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.65
    letterSpacing: "0em"
  control:
    fontFamily: "Geist, MiSans, PingFang SC, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: "0em"
  caption:
    fontFamily: "Geist, MiSans, PingFang SC, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: "0em"
  micro:
    fontFamily: "Geist, MiSans, PingFang SC, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "0em"
  telemetry:
    fontFamily: "Barlow, Geist, PingFang SC, sans-serif"
    fontSize: "0.6875rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "0.12em"
    fontFeature: "tnum"
  code:
    fontFamily: "IBM Plex Mono, SFMono-Regular, ui-monospace, monospace"
    fontSize: "0.78125rem"
    fontWeight: 400
    lineHeight: 1.65
    letterSpacing: "0em"
rounded:
  xs: "4px"
  sm: "6px"
  md: "8px"
  lg: "10px"
  xl: "12px"
  2xl: "16px"
  frame: "20px"
  full: "9999px"
spacing:
  1: "4px"
  2: "8px"
  3: "12px"
  4: "16px"
  5: "20px"
  6: "24px"
  8: "32px"
  12: "48px"
  16: "64px"
  20: "80px"
  24: "96px"
components:
  button-primary:
    backgroundColor: "{colors.ink-primary}"
    textColor: "{colors.alabaster-card}"
    typography: "{typography.control}"
    rounded: "{rounded.full}"
    height: "44px"
    padding: "0 24px"
  button-control:
    backgroundColor: "{colors.alabaster-card}"
    textColor: "{colors.ink-primary}"
    typography: "{typography.control}"
    rounded: "{rounded.full}"
    height: "32px"
    padding: "0 14px"
  input-slot:
    backgroundColor: "{colors.alabaster-stage}"
    textColor: "{colors.ink-primary}"
    typography: "{typography.body}"
    rounded: "{rounded.full}"
    height: "36px"
    padding: "0 14px"
  exhibit-frame:
    backgroundColor: "{colors.alabaster-card}"
    textColor: "{colors.ink-primary}"
    rounded: "{rounded.frame}"
    padding: "8px"
  exhibit-stage:
    backgroundColor: "{colors.alabaster-stage}"
    textColor: "{colors.ink-primary}"
    rounded: "{rounded.xl}"
    padding: "12px"
  component-card:
    backgroundColor: "{colors.alabaster-card}"
    textColor: "{colors.ink-primary}"
    rounded: "{rounded.2xl}"
    padding: "16px"
---

# Design System: CueKit (v2.0)

> **版本与生效记录**：v2.0 · 2027-01-02（北京时间）· 建立全站外壳与 124+ 组件统一的完整设计体系：确立 `4px` 圆角阶梯与 `20px` 全站容器硬封顶（终结 `39px/30px` 三层同心滚雪球膨胀）、正式纳入自托管三字体体系、五阶光学展陈材质、9 阶字阶标尺、高程/Z-Index 分层、全状态交互矩阵与防漂移门禁。

本规范是 CueKit **展示站全站外壳（`src/`）**与**所有开源组件本体（`registry/components/`）**的唯一视觉与交互真源。品牌主张：**「让每一次 AI 响应，都有恰到好处的反馈。」**（`Tactile cues for AI interfaces.`）

---

## Overview

**Creative North Star: "Precision Optical Instrument × Naoshima White-Wall Gallery"**

CueKit 的视觉世界由两种高度一致的美学基因构成：一是**直岛白墙美术馆**的克制展陈空间——用极低彩度暖白与零色偏炭黑搭出安静退后的画布，把全部视觉注意力让渡给 1:1 真实可玩的 AI 组件展品；二是**徕卡旁轴与博朗仪器**的精密工程手感——利落的圆角封顶、发丝级边框与微凸高光、干脆无多余回弹的快阻尼物理反馈，以及等宽遥测读数。

全站拒绝一切“营销装饰噪音”：不做炫彩霓虹渐变、不做箱套箱多层粗描边、不做 30–40px 膨胀气泡大圆角、不做为了“科技感”而硬塞的装饰性图标网格或伪数据仪表盘。任何表面、边界、颜色与动效都必须服务于**信息层级、物理操作反馈或真实语义状态**。

**Key Characteristics:**
- **95% 中性灰阶，5% 语义信号**：亮色采用极微暖雪花石膏白（色相 `88°`，彩度 `0.002–0.005`），暗色采用纯中性深炭黑曜石；彩色只承载状态语义。
- **Surface-First 五阶光学材质**：用画布 → 凹槽/展台 → 展品外框 → 微凸控件 → 浮层五层明度与光晕建立纵深，而非粗黑线框。
- **圆角严格封顶 `20px`**：仅紧贴的“外框 + 内台”两层应用同心公式（`12px + 8px = 20px`），彻底告别三层递归叠加膨胀。
- **三字体精确分工**：`Geist`（UI 排版）+ `Barlow`（遥测与标尺数字）+ `IBM Plex Mono`（源码与命令行），全量自托管零外部字体闪烁。
- **快阻尼物理手感**：按压即时（`120–150ms`）、展开利落（`200–300ms`）、收起更快（`140–180ms`），零拖尾、零字体拉伸变形。

---

## Colors

CueKit 采用 OKLCH 感知均匀色板，确保亮/暗双主题在明度阶梯和对比度上完全对称；所有组件与页面只能消费语义变量，严禁硬编码十六进制色值或 Tailwind 原始灰阶（`gray-*` / `zinc-*`）。

### Neutral — Daylight Gallery（亮色暖白画廊）
- **Alabaster Canvas（画布底色）** (`--background`: `oklch(0.975 0.004 88)`): 页面最底层白墙，温和不刺眼。
- **Alabaster Stage（凹陷展台）** (`--stage`: `oklch(0.954 0.004 88)`): 展品内嵌舞台与浅凹槽背景，承托 1:1 真实组件。
- **Alabaster Muted（柔和交互底）** (`--muted`: `oklch(0.942 0.004 88)`): 悬停底色、选中列表行、静默徽章底面。
- **Alabaster Card（抬升纸面）** (`--card`: `oklch(0.996 0.002 88)`): 独立组件卡片与展品外框前景面。
- **Alabaster Popover（顶层浮面）** (`--popover`: `oklch(0.998 0.002 88)`): 下拉菜单、Tooltip、命令搜索弹窗。
- **Ink Primary（主墨色）** (`--foreground`: `oklch(0.145 0 0)`): 标题、正文与主按钮底色（与画布对比度 > 16:1）。
- **Ink Muted（次级灰）** (`--muted-foreground`: `oklch(0.50 0.004 88)`): 副标题、描述文案、图标与元信息（对比度 ≥ 5.4:1）。
- **Hairline Light（发丝描边）** (`--border`: `oklch(0.892 0.005 88)`): 极轻结构分隔与边框。
- **Focus Ring Light（焦点环）** (`--ring`: `oklch(0.68 0 0)`): 键盘 `focus-visible` 焦点指示环。

### Neutral — Obsidian Darkroom（暗色炭黑暗房）
- **Obsidian Canvas（暗房画布）** (`--background`: `oklch(0.135 0 0)`): 深炭哑光底面，零发蓝/发紫偏色。
- **Obsidian Stage（暗房展台）** (`--stage`: `oklch(0.165 0 0)`): 内凹展台与微光网格底面。
- **Obsidian Card（抬升暗面）** (`--card`: `oklch(0.175 0 0)`): 独立卡片与展品外框面。
- **Obsidian Muted（柔和暗交互底）** (`--muted`: `oklch(0.215 0 0)`): 悬停态与列表选中行（柔和抬亮，绝不刺眼）。
- **Pearl Primary（主白字）** (`--foreground`: `oklch(0.975 0 0)`): 标题与正文文字。
- **Pearl Muted（次级暗灰）** (`--muted-foreground`: `oklch(0.67 0 0)`): 描述、辅助标签与非激活图标（对比度 ≥ 5.2:1）。
- **Hairline Dark（暗房半透明发丝线）** (`--border`: `oklch(1 0 0 / 10%)`): 仅靠微弱白色透明唇边勾勒轮廓。

### Primary & Semantic Signals（主激活态与语义四色）
- **High-Contrast Monochrome Action（主激活态）**: 亮色使用 `bg-foreground text-background`（墨黑底白字），暗色使用 `bg-foreground text-background`（珍珠白底炭黑字），仅用于主 CTA、激活胶囊开关或关键步骤编号。
- **Signal Success（成功 / 已批准）** (`emerald`, `oklch(0.62 0.17 152)`): 复制成功、审批通过、校验完成。
- **Signal Info（检索 / 推理中）** (`sky`, `oklch(0.62 0.15 245)`): 工具检索、焦点星系高光、运行中指示点。
- **Signal Warning（警示 / 待确认）** (`amber`, `oklch(0.72 0.16 75)`): 待人工介入、中风险操作、接近上下文配额上限。
- **Signal Danger（危险 / 拒绝 / 销毁）** (`rose`, `oklch(0.60 0.21 20)`): 删除确认、审批拒绝、校验失败。

### Monochrome Shiki Code Palette（四阶单色代码高亮）
- **亮色**：`strong #0a0a0a` / `base #404040` / `muted #737373` / `faint #a3a3a3`
- **暗色**：`strong #fafafa` / `base #b3b3b3` / `muted #8a8a8a` / `faint #595959`

### Named Rules
- **The 95/5 Neutral Rule.** 任何单屏中至少 95% 的可视面积保持中性 OKLCH 灰阶；语义色只以 `10%` 淡底徽章（`bg-*-500/10`）、`6px–8px` 状态圆点或图标高光出现，严禁大面积彩色铺底或无意义彩虹渐变。
- **The Calm Selection Rule.** 列表项、侧栏项、命令面板与下拉选项的悬停/选中态一律使用柔和中性底色（`bg-muted text-foreground` + 轻内环），严禁在暗色模式下使用整条纯白高亮块。

---

## Typography

**UI & Display Font:** `Geist`（中文回退 `MiSans`, `PingFang SC`, `Hiragino Sans GB`, `Microsoft YaHei`, `system-ui`），自托管于 `public/fonts/geist-latin.woff2`。
**Telemetry & Metric Font:** `Barlow`（400–700），自托管于 `public/fonts/barlow-*.woff2`，通过 `.cuekit-telemetry` 应用，强制开启 `font-variant-numeric: tabular-nums`。
**Code & CLI Font:** `IBM Plex Mono`（400–500），自托管于 `public/fonts/ibm-plex-mono-*.woff2`。

**Character:** 干净、精密、建筑化的无衬线骨架搭配微收的工业数字字体 `Barlow`，让展品编号、Token 用量、帧率与倒计时自带光学仪器刻度的秩序感；代码块则由 `IBM Plex Mono` 保持冷静清晰。

### Strict 9-Step Type Scale（禁止新增 10.5 / 11.5 / 12.5 / 13.5 / 15.5px 等散落半像素）

| 阶梯 | 字体 | 尺寸 | 字重 | 行高 | 字距 | 适用场景 |
| --- | --- | --- | --- | --- | --- | --- |
| **Display** | Geist / CJK | 英文 `clamp(2.5rem, 5.5vw, 4.5rem)`<br>中文 `clamp(2rem, 4.6vw, 4.25rem)` | `600` | 英文 `1.04`<br>中文 `1.12` | `-0.04em` / `-0.035em` | 仅首页主宣言 `<h1>` |
| **H1** | Geist / CJK | `28px` / `sm: 32px` | `600` | `1.20` | `-0.03em` | 子页标题（组件库、详情页、工作流、文档页） |
| **H2** | Geist / CJK | `22px` / `sm: 24px` | `600` | `1.25` | `-0.025em` | 首页与文档一级分区标题 |
| **H3** | Geist / CJK | `16px`（大展品卡 `18px`） | `600` | `1.35` | `-0.015em` | 卡片标题、面板小节标题、侧栏分组 |
| **Body** | Geist / CJK | `14px`（首页引言 `16px`） | `400` | `1.65` | `0em` | 正文、文档段落（多段长文由外层容器 `max-w-3xl` 控宽；通栏卡片内 1–3 行短引言禁止硬截 `ch`） |
| **Control** | Geist / CJK | `13px` | `500` | `1.20` | `0em` | 按钮、标签页、分段控件、导航链接 |
| **Caption** | Geist / CJK | `13px` | `400` | `1.55` | `0em` | 卡片简介、控件辅助说明（最多 2 行 `line-clamp-2`） |
| **Micro** | Geist / CJK | `12px` | `500` | `1.40` | `0em` | 分类计数、表头、次级徽章、页脚链接 |
| **Telemetry** | Barlow | `11px` | `600` | `1.20` | `+0.12em` | 帧号（`FRAME 01/124`）、刻度尺、时间/Token 遥测 |
| **Code** | IBM Plex Mono | `12.5px` | `400` | `1.65` | `0em` | 代码块、行内代码、CLI 安装命令、Props 类型 |

### Named Rules
- **The -0.04em Tracking Floor.** 任何大号 Display 标题字距收紧不得低于 `-0.04em`（中文建议 `-0.03em` 至 `-0.035em`），防止笔画粘连。
- **The Tabular Numerals Rule.** 所有计数、倒计时、百分比、延迟、Token 数与步骤编号必须使用 `tabular-nums`，动态刷新时数字宽度零抖动。
- **The CJK Optical Centering Rule.** 亮色模式下中文胶囊按钮与标签内文字使用 `.cuekit-optical-label`（`line-height: 1; translate: 0 1px`），确保中文与图标视觉基线几何居中。
- **The No-Dead-Void Measure Rule（杜绝半栏折行死白）.** 仅多段连续长文章由外层阅读容器（如 `max-w-3xl`）控制栏宽；通栏卡片、页头副标题与 1–3 行短引言**严禁**生搬英文 `65ch` / `max-w-lg` 硬截半栏（`1 个汉字 ≈ 2ch`，会导致宽容器刚过一半就折行、右侧空出一大片死白）。要么自然铺满容器宽度，要么在右侧安排对称的视觉/数据内容。

---

## Layout

全站采用 `4px` 基准倍增间距体系，遵循**「组内紧凑、组间疏朗、标题上方留白大于下方留白」**的瑞士网格节奏。

### Spacing Scale（4px Grid）
`4px`（微元素间隙） · `8px`（外框内边距 `p-2`、图标文字间距） · `12px`（舞台内边距、列表项左右距） · `16px`（独立组件卡内边距、卡片网格列距） · `20px`（区块标题到内容区） · `24px`（大卡片网格间距、表单区块距） · `32px`（主栏到侧栏间距） · `48px`（二级分区垂直间距） · `64px–80px`（首页一级大区块垂直间距）。

### Container Widths & Responsive Breakpoints
- **首页全宽容器**：`max-w-[1360px]`，水平安全边距移动端 `16px`（`px-4`）、桌面 `32px`（`sm:px-8`）。
- **文档与组件库壳层**：`max-w-[1440px]`，桌面三栏结构为「左侧固定导航 `240px` + 主画廊/文档自适应 + 详情页右侧目录 `200px`」。
- **展台流与深度阅读区**：`max-w-3xl`（`768px`）居中，避免超宽行长影响阅读与源码扫描。
- **关键断点**：
  - `320px`：极窄手机硬底线（零横向溢出、顶栏不挤出屏、所有弹层不裁切）
  - `380px`：移动端筛选条（分类下拉 + 搜索框）由纵向切为同行
  - `640px (sm)`：间距与字阶升级、卡片左右排布启用
  - `768px (md)`：组件库网格切为 2 列
  - `1024px (lg)`：左侧导航常驻显示、首页光学取景器三展品并排
  - `1280px (xl)`：详情页右侧「本页目录」常驻、顶部筛选栏与视图切换同行

### Gallery Grid Specification
- **组件库网格卡（`GalleryTile`）**：2 列（`gap-x-6 gap-y-8`），外框内边距统一 `8px`（`p-2`），内部展台固定高度 `320px`，1:1 真实尺寸纯净展示 `compact` 模式组件；下方文字区 `px-3 pt-1 pb-2.5`，标题 1 行 + 描述最多 2 行。
- **首页精选画廊**：2×2 布局（`gap-4`），左文右台（`0.84fr : 1.16fr`），展台最小高度 `244px`。

---

## Elevation & Depth

CueKit 采用**「五阶光学展陈材质体系（Optical Exhibit Surface System）」**而非传统 Material 高模糊黑阴影——通过极浅明度梯度、顶边 1px 反射高光唇边（`--exhibit-rim`）和发丝级边缘（`--exhibit-edge`）表现精密仪器的实物质感。

### Five Surface Levels

| 层级 | 语义类名 | 视觉定义与光影 | 使用场景 |
| --- | --- | --- | --- |
| **L0 Canvas** | `bg-background` | 纯平哑光底面，无阴影 | 页面画布、全站背景 |
| **L1 Recessed** | `.cuekit-exhibit-stage` / `.cuekit-exhibit-slot` | 内凹微弱径向暗角 + `inset 0 1px 5px` 凹陷影 + `1px` 细内框；展台叠加 `24px` 径向衰减建筑网格 `.cuekit-stage-grid` | 组件预览舞台、搜索槽、分段开关轨道、命令行复制条 |
| **L2 Frame** | `.cuekit-exhibit-frame` | 微顶部漫反射渐变 + 顶边 `1px` 高光唇边 + 极轻底边接触影（`0 1px 2px` + `0 10px 22px -16px`） | 组件列表外框、首页展品卡、详情页主展台外框、工作流主面板 |
| **L3 Control** | `.cuekit-exhibit-control` | 极微凸渐变面 + `1px` 高光唇边 + 紧凑底影（`0 1px 2px`） | 激活分段按钮、次级操作胶囊、侧栏选中态、图标按键 |
| **L4 Floating** | `bg-popover` + `shadow-floating` / `shadow-modal` | 下拉与浮层：`0 12px 32px -10px rgb(0 0 0 / 0.14)`（暗色 `0.55`）；模态弹窗：`0 24px 64px -20px rgb(0 0 0 / 0.22)`（暗色 `0.72`） | `Copy for AI` 菜单、下拉选择器、Tooltip、`⌘K` 命令搜索弹窗 |

### Hardware Exception（全站唯一硬件特例）
- **Panoramic Viewfinder Chassis（`.cuekit-vf-chassis`）**：阳极氧化拉丝铝（亮色）与黑漆徕卡暗房机身（暗色），包含毫米刻度、四角微缩螺钉与独立「日光 / 暗房」物理拨片。**严格仅限于首页首屏取景器使用**，禁止把螺丝、刻度或厚金属外壳复制到其他常规页面卡片。

### Z-Index Layer Map
- `z-0`：画布与静态网格层
- `z-10`：卡片角标操作按钮（如 QuickCopy）、内嵌悬浮工具条
- `z-30`：粘性侧栏与粘性目录
- `z-40`：全局顶栏（滚动隐藏/滑回）
- `z-50`：下拉菜单、Tooltip、移动抽屉侧栏
- `z-60`：命令搜索弹窗（`⌘K`）与确认对话框
- `z-[2147483646]`：`Cue Prism Iris` 全屏昼夜切换光学波纹层

### Named Rules
- **The Single-Declaration Depth Rule.** 普通卡片与控件不叠加粗描边 + 宽黑阴影；优先使用材质明度差与 `1px` 细内环，宽投影只保留给 L4 真正脱离文档流的浮层与模态框。

---

## Shapes

圆角是 CueKit 精密仪器气质的第一道防线。**全站采用清晰的 `4px` 阶梯与 `20px` 外框硬封顶**，全面废除页面中散落的 `23px–39px` 超大任意圆角。

### Unified Radius Scale（`src/index.css` 唯一真源）

| 令牌 | 精确值 | 适用对象 |
| --- | --- | --- |
| `--radius-xs` | `4px` | 进度条内部填充、代码行高亮、微型色块 |
| `--radius-sm` | `6px` | 键盘键帽 `<kbd>`、紧凑状态微标 |
| `--radius-md` | `8px` | 图标按钮、侧栏列表项、下拉菜单项、步骤数字徽章 |
| `--radius-lg` | `10px` | 常规文本输入框、代码块小槽位、工具栏内嵌控件 |
| `--radius-xl` | `12px` | **内嵌展台（`.cuekit-exhibit-stage`）**、代码块容器、列表视图条目、取景器内腔 |
| `--radius-2xl` | `16px` | **124+ 独立组件本体卡片（`registry/components/*`）**、弹窗/命令面板、取景器金属凹槽边 |
| `--radius-frame` | `20px` | **全站外壳大容器硬封顶**：列表外框 `GalleryTile`、首页精选卡、详情页舞台外框、展台流卡、工作流主框、首页取景器外机身 |
| `--radius-full` | `9999px` | 胶囊按钮 CTA、分段开关轨道与滑块、搜索框、分类标签、状态指示圆点 |

### Named Rules
- **The 20px Outer Cap Rule.** 除全圆胶囊（`9999px`）外，全站任何矩形容器圆角不得超过 **`20px`**（`--radius-frame`）；严禁在任何 `.tsx` 中手写 `rounded-[XXpx]` 任意圆角值。
- **The Two-Layer Concentric Rule.** 同心圆角公式 `R_outer = R_inner + padding` **仅适用于紧贴的两层外壳**（例如：`GalleryTile` 外框 `20px` = 内嵌展台 `12px` + 外框内边距 `8px`；取景器凹槽边 `16px` = 内腔 `12px` + 边框厚度 `4px`）。舞台内展示的 1:1 组件四周存在充裕留白，**严禁把组件圆角层层累加推高展台和外框圆角**（此为此前滚出 `30px / 39px` 的根因）。

---

## Components

### 1. Core Shell Primitives（全站核心控件规格）

#### Buttons & Interactive Controls
- **高度四档**：`xs 28px`（紧凑图标栏） · `sm 32px`（常规交互与试玩控件底线，水平内边距 ≥ `14px`） · `md 36px`（输入框、表单次级按钮） · `lg 44px`（首页主 CTA）。
- **形态**：主操作与胶囊导航用全圆 `rounded-full`；工具栏图标按钮与列表内按钮用 `rounded-md`（`8px`）或全圆。
- **全状态规范**：
  - `Default`：主按钮 `bg-foreground text-background`；次级按钮 `.cuekit-exhibit-control`；幽灵按钮透明底 + `text-muted-foreground`。
  - `Hover`：柔和提亮或转 `bg-muted text-foreground`，无刺眼跳变。
  - `Active`：即时微缩 `scale(0.96–0.97)`（`120–150ms`），干脆机械键程感。
  - `Focus-Visible`：`2px solid var(--ring)` + `2px` 偏移，完整覆盖键盘触达。
  - `Disabled`：`opacity: 0.45`，禁用指针事件与按压缩放。
  - `Loading`：保持按钮原宽不抖动，图标区原地替换为中性旋转器或点阵状态。

#### Inputs & Search Slots
- **形态**：顶部/组件库筛选搜索采用 `.cuekit-exhibit-slot` 全圆槽位（`h-9`，`36px`）；表单多行或组件内部输入框采用 `rounded-lg`（`10px`）+ `1px` `border-input`。
- **聚焦与清空**：聚焦时呈现清晰 `ring-2 ring-ring`；有输入内容时右侧浮现 `size-8` 清除键，清空后焦点回落输入框。

#### Gallery Cards & Exhibit Frames
- **结构**：外框 `.cuekit-exhibit-frame`（`rounded-frame: 20px`，`p-2: 8px`）包裹内嵌展台 `.cuekit-exhibit-stage`（`rounded-xl: 12px`），外框下半部信息区统一 `px-3 pt-1 pb-2.5`，确保左下角文字与 20px 外圆角拥有充足呼吸间距。
- **悬停态**：边框微提亮至 `foreground/25`、右上箭头微移 `(+2px, -2px)`、快速复制按钮浮现；禁止整卡剧烈跳起或放大晃动。

#### Navigation & Overlays
- **顶栏**：桌面严格三段 `1fr auto 1fr` 居中，下滚 > `24px` 平滑收起、上滚 > `6px` 以 `280ms` 滑回；320px 极窄屏自动收紧间距并隐藏冗余文字。
- **侧栏**：分类面板支持 `360ms` 展开 / `260ms` 快速反向收起；激活项采用 `.cuekit-sidebar-selection`（微亮纸面 + `1px` 细边），绝不使用整块深黑/刺眼纯白背景条。
- **下拉与弹窗**：移动端自动按视口边界左/右对齐防裁切，支持方向键循环选择、`Enter` 确认、`Esc` 关闭并精确归还触发元素焦点。

### 2. Motion Grammar & Signature Engines（精密动效规范）
- **通用基准参数**：
  - 按压反馈：`active:scale-[0.96]`，`120–150ms`
  - 浮层/状态展开：`200–300ms`，`cubic-bezier(0.22, 1, 0.36, 1)`
  - 浮层/状态收起：`140–180ms`，`cubic-bezier(0.4, 0, 1, 1)`（比展开快 30%–40%）
  - 精密快弹簧（`SPRING_SNAPPY`）：`stiffness: 460, damping: 34, mass: 0.85`
  - 柔阻尼弹簧（`SPRING_GENTLE`）：`stiffness: 360, damping: 30`
  - 3D 连续物理倾斜上限：`≤ 3.5°`
- **昼夜切换 — `Cue Prism Iris`**（`src/lib/motion/theme-transitions.ts`）：View Transitions API + WebGL2 实时光学色散光圈波纹，`900ms cubic-bezier(0.28, 0.02, 0.36, 1)`，`36px → 164px` 羽化软边遮罩，无 WebGL2 时自动降级 Canvas 2D。
- **中英切换 — `Cue Optical Focus`**（`src/hooks/use-language-transition.ts`）：由语言按钮向外 `0–130ms` 空间辐射，剥离容器底色做 `1.6px` 柔焦叠化，按钮与胶囊通过 WAAPI `440ms` 宽度 FLIP 补间杜绝双层边框重影。
- **浏览器默认面定制**：文本选区（`::selection`）、输入光标（`caret-color`）、滚动条与焦点环全部接入中性色板令牌。

### 3. Open-Source Component Constitution（124+ 组件本体六大工程宪法）
1. **语义令牌零硬编码**：`registry/components/<slug>/index.tsx` 只能用语义令牌（`bg-card` / `bg-muted` / `text-foreground` / `border-border`），天生兼容亮/暗双主题。
2. **标准 React 双模式 API**：交互控件必须同时支持受控（`value` + `onValueChange` / `checked` + `onCheckedChange`）与非受控（`defaultValue` / `defaultChecked`），禁止写死假网络请求或不可覆盖文案。
3. **单目录自包含**：仅依赖 `react` / `motion/react` / `lucide-react` 等已声明外部包，严禁引用站点内部 `@/` 工具。
4. **1:1 `compact` 展示契约**：`demo.tsx` 必须区分 `compact=true`（列表纯净 1:1 真实尺寸展示、零调试按钮、严禁 `scale()` 缩小）与 `compact=false`（详情页完整交互试玩）。
5. **无障碍与减弱动效**：完整键盘操作、语义 ARIA、对比度达标（正文 ≥ 4.5:1），并严格响应 `prefers-reduced-motion: reduce`（关闭位移、循环粒子与 3D 倾斜，保留清晰状态反馈）。
6. **60/120fps 与资源卫生**：连续动画必须走 `requestAnimationFrame` + GPU 合成属性（`transform` / `opacity`）或实测 `width`；禁止 `setInterval` 驱动动画、禁止每帧重算 CSS `filter: blur()`、禁止在带文字胶囊上用 Framer `layout` 拉伸字体；卸载时 100% 清理定时器/Observer/Canvas，视口外自动休眠。

---

## Do's and Don'ts

### Do:
- **Do** 使用统一的语义圆角令牌，并将全站矩形容器圆角封顶在 `20px`（外框 `20px` + 内边距 `8px` + 内嵌展台 `12px`）。
- **Do** 让 95% 画面保持 OKLCH 中性灰阶，仅用 `emerald / sky / amber / rose` 表达明确语义状态。
- **Do** 对所有计数、帧号、耗时、百分比和步骤号应用 `Barlow` + `tabular-nums`。
- **Do** 用实测宽度过渡或光学柔焦处理尺寸与文案变化，确保文字不拉伸、不闪跳。
- **Do** 在桌面（1440px）、平板（768px）和极窄手机（320px）的亮/暗 × 中/英组合下验证零溢出、零裁切、零报错。
- **Do** 把浏览器选区、光标与焦点环纳入统一中性色板。

### Don't:
- **Don't** 在页面代码中手写任意像素圆角（如 `rounded-[27px]`、`rounded-[35px]`、`rounded-[39px]`）或把三层嵌套圆角层层相加滚成气泡大圆角。
- **Don't** 混用散落半像素字号（如 `10.5px`、`11.5px`、`12.5px` 正文、`13.5px`、`15.5px`）——严格归拢进 9 阶字阶表。
- **Don't** 在暗色列表、下拉或命令面板中用整条纯白高亮块作为选中态。
- **Don't** 把首页取景器的螺丝、刻度与拉丝铝厚金属外壳复制到普通列表卡片或文档页。
- **Don't** 在常规卡片上同时叠加粗黑描边与大面积扩散黑阴影（ghost card）。
- **Don't** 在无意义场景使用彩虹渐变、装饰性玻璃拟态、emoji 替代图标或硬编码 `#fff`/`#000`/`gray-*`。
- **Don't** 在通栏卡片或页头副标题上生搬英文 `65ch` / `max-w-lg` 限宽，造成中文刚过一半就折行、右侧空出大片死白。
- **Don't** 让样式变量（`src/index.css`）与 `DESIGN.md` 数值漂移；任何 Token 调整必须同步更新两处并通过静态扫描校验。

---

## Governance & Rollout Checklist（v2.0 规范已落地）

> 以下 v2.0 对齐项已全部完成并接入构建期静态门禁（`npm run check:design` → `scripts/check-design-tokens.mjs`）：

1. **[x] 修正 `src/index.css` 圆角令牌**：统一 `--radius-xs..2xl`（`4 / 6 / 8 / 10 / 12 / 16px`）+ `--radius-frame: 20px`，与 `DESIGN.md` Frontmatter 100% 一致，并补齐 `::selection` 与 `caret-color` 浏览器默认面定制。
2. **[x] 清除 `src/` 全部 17 种任意像素圆角与半栏中文截断**：统一 `gallery-tile`、`home-page`、`component-detail`、`feed-stage-card`、`workflow-page`、`optical-viewfinder-hero`、`code-block`、`agent-finder-demo`、`workflow-showcase` 为语义令牌（外框 `20px` / 内嵌舞台 `12px`，取景器 `20 / 16 / 12px`），并移除 `catalog-page`、`workflow-page` 页头副标题的 `max-w-lg` / `max-w-xl` 半栏截断。
3. **[x] 接入静态防漂移门禁**：`npm run build` 自动执行 `node scripts/check-design-tokens.mjs`，校验 `DESIGN.md ↔ src/index.css` 数值一致，拦截 `src/` 内非标 `rounded-[*px]` / `rounded-3xl` 及 `<p>` 上的 `max-w-lg` / `max-w-[*ch]`。
