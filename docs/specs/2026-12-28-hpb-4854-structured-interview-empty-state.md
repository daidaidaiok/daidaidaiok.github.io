# HPB-4854：结构化面试题库空态补充说明与下一步导航

## 背景

在 `app/gongkao/structured-interview/page.tsx` 中，当 `getCoreStructuredInterviews(allStructuredInterviews)` 返回空数组时，页面仅展示「当前题目数 0」与「最近更新 暂无」，列表区域渲染为空白，缺少空态说明与后续导航入口。

## 搜索先行结论

- 已搜索 `components/` 与 `app/gongkao/`，仓库内没有现成的通用 `EmptyState` 组件。
- 本需求仅影响单一页面，按最小改动原则直接复用现有 `Link` 组件以及本页已有的 `neo-surface`、`neo-inset` 样式类，不额外抽象组件。

## 方案

推荐方案：在列表 `<section>` 内增加 `interviews.length === 0` 分支，渲染一张与题目卡片视觉一致的 `neo-surface` 空态卡片：

- 标题（`h2`）：`暂无练习题`
- 说明（`p`）：`当前题库尚未同步结构化面试真题。你可以先浏览其他文章，或返回首页继续阅读。`
- 下一步链接：
  - `浏览文章列表`（`href="/blog"`）
  - `返回首页`（`href="/"`）

非空时（`interviews.length > 0`）完全保持现有列表渲染与结构不变。

## 验收标准

- [ ] 空数据时展示「暂无练习题」及简短说明。
- [ ] 空数据时提供指向 `/blog` 与 `/` 的可访问下一步链接。
- [ ] 非空数据时保持现有卡片列表、题目数与最近更新展示不变。
- [ ] 新增单元测试覆盖空态与非空态，满足 diff coverage 要求。
