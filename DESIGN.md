# CueKit 界面与动效设计规范

本规范是 CueKit 展示站（画廊外壳）与组件本体的视觉、令牌与动效真源。品牌主张：**「让每一次 AI 响应，都有恰到好处的反馈。」**（`Tactile cues for AI interfaces.`）

## 1. 画廊中性色板（OKLCH 无色偏灰阶）

- **亮色模式**：纯白画布 `oklch(1 0 0)`，极浅灰演示台 `oklch(0.968 0 0)`，主文字 `oklch(0.145 0 0)`，次级文字 `oklch(0.52 0 0)`，极细描边 `oklch(0.915 0 0)`。
- **暗色模式**：深炭画布 `oklch(0.145 0 0)`，抬升卡片 `oklch(0.185 0 0)`，主文字 `oklch(0.985 0 0)`，次级文字 `oklch(0.68 0 0)`，半透明描边 `oklch(1 0 0 / 10%)`。
- **代码高亮四阶单色板（Shiki 构建期预渲染）**：
  - 亮色：`strong #0a0a0a` / `base #404040` / `muted #737373` / `faint #a3a3a3`
  - 暗色：`strong #fafafa` / `base #b3b3b3` / `muted #8a8a8a` / `faint #595959`

## 2. 昼夜主题切换 — Cue Iris 光圈脉冲

实现位于 [theme-transitions.ts](src/lib/motion/theme-transitions.ts)（100% 原创，零 WebGL 依赖）：
- 主题按钮与 `D` 快捷键触发原生 View Transitions API。
- 以主题按钮中心为圆心，在 `520ms cubic-bezier(0.22, 1, 0.36, 1)` 内以圆形 `clip-path` 光圈平滑揭开新主题，并叠加一道极细单色脉冲光环（`cue-iris-ring`）。
- 开启 `prefers-reduced-motion`、页面隐藏或浏览器不支持 `startViewTransition` 时自动降级为瞬时切换。

## 3. 中英切换 — Vertical Slot 机械微距纵滑

实现位于 [use-language-transition.ts](src/hooks/use-language-transition.ts)（GSAP + Web Animations API，无模糊）：
- 切换前克隆视口内可见文本至固定幽灵层，`flushSync` 提交新语言后按从上到下 `0..100ms` 轻微错峰：
  - 旧文本：向上微移 `-8px` 并 `220ms power2.in` 利落淡出。
  - 新文本：延迟 `100ms`，从下方 `+8px` 以 `300ms power3.out` 清晰上浮到位。
  - 受高度变化影响的板块：以 `420ms power3.inOut` 做 FLIP 平滑补位。
- 任意滚动、点击、按键或窗口缩放立即安全收尾，绝不阻塞操作。

## 4. 全站精密阻尼曲线（CueKit 原创节奏）

- **侧栏分类折叠**（[docs-category-panel.tsx](src/components/docs/docs-category-panel.tsx)）：展开 `360ms power3.out`，收起 `260ms power2.inOut`，文字 `-6px -> 0`（`280ms`），快速连续点选无缝反向。
- **顶栏滚动隐藏与滑回**（[scroll-hide-header.tsx](src/components/shell/scroll-hide-header.tsx)）：下滚 > 24px 隐藏让位，上滚 > 6px 以 `280ms power3.out` 干脆滑回，菜单展开或键盘聚焦时锁定显示。
- **通用下拉浮层**（[motion-config.ts](src/lib/motion-config.ts)）：展开 `220ms cubic-bezier(0.22, 1, 0.36, 1)`，收起 `140ms cubic-bezier(0.4, 0, 1, 1)`。
- **画廊卡片 1:1 原则**：首页与组件列表采用 2 列满宽网格，卡片内始终 1:1 原始像素渲染组件纯净预览（`compact`），严禁 `scale()` 压小失真，严禁将详情页调试按钮放入卡片。
