# HPB-4828：公众号二维码弹窗改用 Headless UI Dialog 管理键盘焦点

## 意图与范围

修复 `components/WechatQrcode.tsx` 中手写二维码弹窗虽然声明了 `aria-modal="true"`，但打开时仅监听 `Escape` 键、未将焦点移入弹窗、未限制 `Tab` / `Shift+Tab` 离开弹窗且关闭后未恢复焦点到触发按钮的问题。

## 搜索结论（search-first）

- **本仓**：`package.json` 已安装 `@headlessui/react` `2.2.10`；`components/MobileNav.tsx` 已使用 `Dialog` / `DialogPanel`，`CLAUDE.md` 记录了基于 `mounted` 状态的 Headless UI 水合安全约定。
- **判定**：Adopt 现有 `@headlessui/react` 的 `Dialog`、`DialogBackdrop`、`DialogPanel`、`DialogTitle`，不新增依赖，不手写 focus trap。

## 方案对比

1. **推荐 — 改用 `@headlessui/react` `Dialog` + `DialogBackdrop` + `DialogPanel` + `DialogTitle`**：内置 `role="dialog"`、`aria-modal="true"`、初始焦点（`initialFocus` 指向关闭按钮）、焦点限制、背景 `inert`、`Escape` 关闭、遮罩点击关闭与焦点恢复；配合 `mounted` 状态避免 SSR/CSR hydration mismatch。
2. 保留手写弹窗并自行实现 focus trap 与 `inert`：重复造轮子，边界条件（如 Portal、嵌套、屏幕阅读器、Safari 焦点行为）易漏。
3. 仅用原生 `<dialog>.showModal()`：与仓库现有 Headless UI 规范不一致，且 jsdom 支持不完整、样式与测试成本更高。

选定方案 1。

## 非目标

- 不改二维码图片、文案、视觉尺寸和配色。
- 不改 `components/Footer.tsx` 的调用方式。
- 不引入额外动画依赖或新 UI 库。

## 验收标准

- [ ] 键盘或点击打开弹窗后，焦点进入弹窗（初始焦点在关闭按钮）。
- [ ] 打开期间背景内容对键盘焦点不可达，`Tab` / `Shift+Tab` 不会进入背景链接或按钮。
- [ ] 按 `Escape` 或点击遮罩可关闭弹窗，关闭后焦点恢复到触发按钮「微信公众号二维码」。
- [ ] 弹窗保留可访问名称（`人工石教育 微信公众号二维码`），且保持 `mounted` 守卫防止水合不一致。
- [ ] `components/WechatQrcode.test.tsx` 覆盖打开入焦、焦点限制/背景隔离、`Escape` 关闭与焦点恢复、点击遮罩与关闭按钮关闭；相关测试与静态检查通过。
