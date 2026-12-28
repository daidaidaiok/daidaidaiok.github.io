# HPB-4775: 清理失效的 `next@16.4.4` npm override

## 背景

Linear issue [HPB-4775](https://linear.app/paperx/issue/HPB-4775) 在每日代码审查中指出：

- `package.json` 当前依赖已升级至 `next: "16.5.3"`。
- `package.json` 的 `overrides` 仍保留仅匹配 `next@16.4.4` 的死配置：
  ```json
  "next@16.4.4": {
    "postcss": "8.5.35"
  }
  ```
- 通用 `"next"` override 已包含 `"postcss": "$postcss"`，且根依赖 `postcss`、`resolutions['**/postcss']` 与 `overrides.postcss` 均已对齐到 `8.5.35`。

## Search-First 结论

- 现有 `scripts/testing/dependency-gates.test.ts` 已负责校验 PostCSS 在 `next`、`vite`、`@tailwindcss/postcss` 与锁文件中的对齐契约（**Extend**）。
- `git grep -n "16\.4\.4"` 确认除历史归档文档外，仅 `package.json` 存在该失效选择器。
- 无需新增依赖、脚本或新测试文件。

## 方案选择

1. **删除失效 override + 扩展现有契约测试（推荐，采用）**
   - 从 `package.json` 删除 `"next@16.4.4"` 三行。
   - 在 `scripts/testing/dependency-gates.test.ts` 增加断言，确保 `overrides` 中不存在与当前 `dependencies.next` 不匹配的 `next@*` 历史覆盖。
   - 保持 `package-lock.json` 与 `yarn.lock` 不变（因为 `next@16.4.4` 无消费者，实际依赖解析行为不变；通过 `npm audit` / `yarn audit:yarn-high` / 测试校验验证）。
2. **仅删除 override，不加契约测试**
   - 无法满足 TDD RED-GREEN 流程，且未来升级 Next 时仍可能遗留同类死配置。

## 验收标准

- `package.json` 的 `overrides` 不再包含 `"next@16.4.4"`。
- 通用 `"next"` override（含 `postcss: "$postcss"` 与 `sharp: "0.35.5"`）保留不变。
- `scripts/testing/dependency-gates.test.ts` 覆盖“不存在失效 `next@*` override”断言，并先红后绿。
- 锁文件解析行为不变；`yarn test`、`yarn lint`、`npx prettier --check` 与 `yarn build` 均通过。
