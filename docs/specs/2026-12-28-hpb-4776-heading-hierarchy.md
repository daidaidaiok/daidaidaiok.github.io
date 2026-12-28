# HPB-4776: ListLayoutWithTags 桌面标题层级修复

## 背景

Linear 工单 `HPB-4776` 报告 `layouts/ListLayoutWithTags.tsx:86-110` 存在可访问性标题层级问题：

- 页面唯一的 `<h1>` 在 `sm` 及以上断点使用 `sm:hidden` 隐藏，导致桌面端辅助技术无页面级 `h1`。
- 桌面侧栏直接使用 `<h3>` 作为“全部文章”及当前激活标签的标题，导致桌面端标题树从无 `h1`（或逻辑上的 `h1`）跳级到 `h3`。

## 方案

采用推荐方案（最小改动、复用现有 Tailwind 工具类与组件结构）：

1. 将 `layouts/ListLayoutWithTags.tsx` 中 `<h1>` 的 `sm:hidden` 改为 `sm:sr-only`，确保在所有断点（含 375/768/1024/1440）都保留可访问的页面级 `h1`，同时维持桌面视觉布局不变。
2. 将侧栏“全部文章”（`/blog` 路由下非链接状态）从 `<h3>` 调整为 `<h2>`，与文章列表项的 `<h2>` 保持一致的二级层级，避免 `h1 → h3` 跳级。
3. 将侧栏当前激活标签项（`/tags/<tag>` 路由下）从 `<h3>` 调整为 `<span aria-current="page">`，不再对单个标签项使用 heading 语义，保留原有视觉样式。

### search-first 结论

- **Adopt/Extend**：本仓已在 `layouts/ListLayout.tsx`、`layouts/PostLayout.tsx`、`layouts/PostSimple.tsx`、`components/social-icons/index.tsx` 等多处复用 Tailwind `sr-only` 工具类，且 `layouts/ListLayoutWithTags.test.tsx` 已存在对应单测，直接扩展现有组件与测试即可，无需新增依赖或抽象。
