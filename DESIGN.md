# CueKit 界面与动效设计规范

本规范是 CueKit 展示站（画廊外壳）与组件本体的视觉、令牌与动效真源。深度借鉴 LeiBox 的「纯中性美术馆白墙 + 顶级全站微交互引擎」设计哲学，并确保所有组件原生复用宿主的语义化 CSS 变量。

## 1. 画廊中性色板（OKLCH 无色偏灰阶）

- **亮色模式**：纯白画布 `oklch(1 0 0)`，极浅灰演示台 `oklch(0.968 0 0)`，主文字 `oklch(0.145 0 0)`，次级文字 `oklch(0.52 0 0)`，极细描边 `oklch(0.915 0 0)`。
- **暗色模式**：深炭画布 `oklch(0.145 0 0)`，抬升卡片 `oklch(0.185 0 0)`，主文字 `oklch(0.985 0 0)`，次级文字 `oklch(0.68 0 0)`，半透明描边 `oklch(1 0 0 / 10%)`。
- **代码高亮四阶单色板（Shiki 构建期预渲染）**：
  - 亮色：`strong #0a0a0a` / `base #404040` / `muted #737373` / `faint #a3a3a3`
  - 暗色：`strong #fafafa` / `base #b3b3b3` / `muted #8a8a8a` / `faint #595959`

## 2. 昼夜主题扫屏切换（MIT Liquid Glass 引擎）

主题按钮与 `D` 快捷键共用 Liquid Glass 原版扫屏引擎（`src/lib/liquid-glass/`，MIT License，保留原作者 Bilal Abdullah Gürşen 署名）：
- 先朝按钮中心收拢蓄力 `620ms`，随后以 `440ms` 冲击、`220ms` 释放、`2700ms` 彩色余弦光带从顶部扫向底部揭开新主题。
- 切深色为橙红紫靛余弦配色，切浅色为青蓝靛余弦配色。
- 开启 `prefers-reduced-motion`、页面隐藏或浏览器缺少 WebGL2 / View Transitions API 时自动降级为立即切换。

## 3. 中英切换「重力聚焦模糊转场」

实现位于 `src/hooks/use-language-transition.ts`（GSAP + Web Animations API）：
- 切换前捕获视口内可见文本节点克隆为固定定位幽灵层；`flushSync` 提交新语言后：
  - 旧文本：沿位移方向微移并 `0.35s power1.inOut` 模糊（`blur(1px)`）淡出。
  - 新文本：延迟 `0.15s`，从反向微移 + `blur(1px)` 以 `0.5s power2.out` 聚焦显现。
  - 受高度变化影响的下方板块：以 `550ms power3.inOut` 做 FLIP 平滑补位。
- 任意滚动、点击、按键或窗口缩放立即安全收尾，绝不阻塞操作。

## 4. 左侧分类栏与顶栏动效

- **桌面左侧悬浮栏**：宽 `240px`，`rounded-2xl`，细边框半透明背景。二级分类使用 `DocsCategoryPanel`（GSAP 实现）：
  - 展开高度：`620ms`，`back.out(1.2)`（轻微 5.3% 弹性回弹后恢复 `height: auto`）
  - 内容入场：`430ms`，`power3.out`，`y: -7px -> 0`，`opacity: 0 -> 1`
  - 收起高度：`484ms`，`power2.inOut`；内容退场：`220ms`，`power3.out`
  - 快速连续点击可从当前中断姿态无缝反向。
- **顶栏滚动隐藏与回弹**：`ScrollHideHeader`（GSAP），向下滚动 > 24px 平滑隐藏，向上滚动 > 6px 滑回且内部控件带 `0.45s back.out(1.5)` 轻弹；菜单展开或键盘聚焦时锁定显示。

## 5. 通用浮层与画廊卡片规则

- **下拉浮层（「复制给 AI」等）**：展开 `280ms cubic-bezier(0.34, 1.56, 0.64, 1)`（从 `opacity: 0, y: -4px, scale: 0.96` 轻弹）；收起 `160ms cubic-bezier(0.4, 0, 1, 1)`。
- **画廊卡片 1:1 原则**：首页与组件列表采用 2 列满宽网格，卡片内始终 1:1 原始像素渲染组件纯净预览（`compact`），严禁 `scale()` 压小失真，严禁将详情页调试按钮放入卡片。
