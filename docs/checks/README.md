# 检查日志索引

每份日志的字段固定为 `AC | 项 | 期望 | 实测 | 结果 | 证据`，最后一行是汇总。日志全部由仓库内脚本在本机实跑生成，没有手写数字。

| AC | 验收条款 | 生成命令 | 日志 | 截图证据 |
| --- | --- | --- | --- | --- |
| AC1 | 6 个组件各至少展示 2 种状态（Storybook，附截图） | `npm run build-storybook` 后 `node scripts/shots.mjs` | `ac1-stories.log` | `docs/evidence/ac1-01..22-*.png`（22 张） |
| AC2 | 375px 下汉堡菜单可打开，按 Esc 关闭（自动化测试） | `npx vitest run src/components/SiteHeader` 与 `node scripts/hamburger-check.mjs` | `test.log`、`ac2-hamburger.log` | `ac2-01-closed-375.png`、`ac2-02-open-375.png`、`ac2-03-escaped-375.png` |
| AC3 | 修改 `--color-primary` 后所有 primary 按钮变色（前后对比） | `node scripts/token-swap-shots.mjs` | `ac3-token-swap.log` | `ac3-before-desktop.png`、`ac3-after-desktop.png`、`ac3-before-mobile.png`、`ac3-after-mobile.png` |
| AC4 | 页脚版权年份取当年，单元测试用假时钟验证 | `npx vitest run src/components/SiteFooter` | `ac4-footer-year.log` | 文本日志（页脚截图见 `ac1-13`、`ac1-14`） |

## 运行环境与全流程日志

| 文件 | 内容 |
| --- | --- |
| `env.log` | node / npm / git / 操作系统版本与运行时间 |
| `install.log` | `npm ci` 原始输出与 `EXIT=0` |
| `typecheck.log` | `npm run typecheck`（tsc --noEmit）与 `EXIT=0` |
| `test.log` | 全量单元测试 8 个文件 33 个用例与 `EXIT=0` |
| `build.log` | `npm run build` 产物与 `EXIT=0` |
| `storybook-build.log` | `npm run build-storybook` 产物与 `EXIT=0` |
| `ac1-stories-run.log`、`ac2-hamburger-run.log`、`ac3-token-swap-run.log` | 三个取证脚本的标准输出（汇总行） |

## 复跑顺序

```bash
npm ci
npm run typecheck
npm test
npm run build
npm run build-storybook
node scripts/shots.mjs
node scripts/hamburger-check.mjs
node scripts/token-swap-shots.mjs
npx vitest run src/components/SiteFooter/SiteFooter.test.tsx --reporter=verbose
```

三个取证脚本会自动创建 `docs/evidence/` 与 `docs/checks/` 并覆盖同名文件；`token-swap-shots.mjs` 在结束时把 `src/styles/tokens.css` 还原成运行前的原文，跑完 `git status` 应为干净。

## 反向对照（证明检查会变红，而不是恒定通过）

- AC1：`scripts/shots.mjs` 用同一个 `auditStoryGroups` 判定函数喂入「某组件只有 1 个状态」的模拟数据，日志中该行结果为 `FAIL` 才算通过（见 `ac1-stories.log` 末段）。
- AC2：同一次实机检查在 1280px 视口下断言汉堡按钮 `display: none`、导航常显，说明折叠只在窄视口出现。
- AC3：`src/styles/tokens.test.ts` 把 `#ff0000` 与 `rgba(1, 2, 3, 0.5)` 塞进示例样式串，扫描器必须命中，说明写死颜色会被判红；同时 ghost 按钮与 secondary 边框在换色前后分别保持透明、随主色变化，用 computed style 记录。
- AC4：假时钟 2035 与 2036 两次渲染分别得到 2035、2036，说明年份不是写死的常量。
