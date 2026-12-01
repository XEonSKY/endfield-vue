# AGENTS.md

本文件供 AI 助手（以及新成员）快速了解本仓库的结构、约定与工作方式。修改代码前请先阅读。

## 项目概览

Endfield Vue（`endfield-vue-monorepo`）——终末地风格的 **Vue 3** 组件库。
组件库**完全独立**：不基于任何 UI 组件库，交互与无障碍自己实现；
行为增强用 Vue 生态工具（`@vueuse/core`、`@floating-ui/dom`）。Bun 工作区管理。

| 目录 | 说明 | 技术栈 | 端口 |
|---|---|---|---|
| `packages/ui` | 组件库 `endfield-vue`，`Ef` 前缀组件、令牌与工具类 | Vue 3 `<script setup>` + TS + VueUse + Vite | - |
| `docs/` | VitePress 文档站（指南 / 设计 / 86 个组件页 / 展厅 / 示例） | VitePress | 3250 |
| `skill/` | 给 AI 助手的使用手册 | Markdown | - |
| `.github/workflows` | 文档发布（Pages）与 npm 发布 | GitHub Actions | - |

- 视觉语言参考自 endfield-ui；组件按 Vue 3 重写，并补齐键盘、读屏、主题与动效。
- **不要** import 或安装任何 UI 组件库；本库所有交互自己实现。

## 常用命令

```bash
bun install            # 安装全部工作区依赖
bun run dev            # 启动文档站（3250）
bun run build          # 构建组件库 + 文档站
bun run check          # lint + type-check，提交前必跑
bun run lint:fix       # 自动修复风格问题
```

局部验证：

```bash
cd packages/ui && bun run type-check
cd packages/ui && bun run build
```

## 代码风格（强制）

- **4 空格缩进、双引号、分号**；Vue 模板属性逐行书写。全部由 `eslint.config.ts`（含 `@stylistic`）约束，以 `bun run check` 为准，0 警告是底线。
- **注释一律简体中文**，关键函数、导出接口、非直观逻辑都要有 JSDoc：`@description` 说明职责与设计原因，`@param` / `@returns` 逐项说明。注释解释「为什么」，不逐行复述「做了什么」。
- 组件单文件（SFC），一个目录一个组件家族：`packages/ui/src/components/<kebab>/Ef<Name>.vue` + `index.ts`（+ 可选 `types.ts`）。
- 样式全部使用设计令牌：语义色 `var(--ef-*)`、原始色 `var(--color-*)`、字体 `var(--font-*)`、圆角 `var(--radius-*)`、阴影 `var(--shadow-*)`、动效 `var(--duration-*)` / `var(--ease-*)`。**禁止出现硬编码品牌色**；仅允许在令牌文件里定义。
- 不使用 Tailwind：按视觉语义写普通 CSS（scoped），公共母题用 `ef-hatch`、`ef-hazard`、`ef-cut-tr`、`ef-wedge`、`ef-corner-brackets`、`ef-dot-grid`、`ef-blueprint-grid`、`ef-ghost-outline`、`ef-marker-bar` 等工具类。
- 类名 `ef-<组件>__<部件>`，状态用 `is-*` 或 `data-*`；BEM 风格，避免层级过深。

### 命名

- 组件导出统一 `Ef` 前缀（`EfButton`、`EfInput`、`EfPanel`），文件名同名；组合式子组件用 `EfButtonGroup`、`EfTab`、`EfTabList`。
- Props 小驼峰；布尔默认 `false`；枚举用小写字面量联合类型；事件 `click`、`update:value`、`update:open` 等。
- 类型 `PascalCase` 并从 `types.ts` 或 SFC 导出；常量 `UPPER_SNAKE_CASE`。

### 组件约定

- `<script setup lang="ts">` + `defineProps` / `withDefaults` / `defineEmits`；插槽优先于 props 传节点。
- 表单类组件支持 `v-model`：值统一用 `value` + `update:value`。
- 无障碍：可交互元素必须可键盘聚焦，焦点环用 `.ef-focus-ring`（2px `var(--ef-focus)`，offset 2px）；纯图标按钮要求调用方传 `aria-label`。
- **浮层自己实现**：定位用 `@floating-ui/dom` 的 `computePosition` / `autoUpdate`（封装在 `src/composables/useFloating.ts`），点击外部关闭用 VueUse `onClickOutside`，滚动锁定用 `useScrollLock`，焦点锁定自己写（Tab 循环 + Esc 关闭 + 打开前记录并恢复焦点）。**不允许引入任何 UI 组件库**。
- 原生元素为基座：表单控件用真实 `<input>` / `<textarea>` / `<button>`，保证可提交、可聚焦、可被读屏识别；不要自己造一个 div 输入框。
- 亮 / 暗主题都由令牌自动适配；组件里不要写 `prefers-color-scheme` 分支，除非是「减少动态效果」。

### 构建与依赖

- `packages/ui` 的 `exports` 指向 `dist`（发布包入口）；文档站通过 `.vitepress/config.mts` 的 alias 直连 `src`，保留热更新。
- `vue`、`dayjs`、`@vueuse/core`、`@floating-ui/dom` 为外部依赖，不打包进产物。
- 新增组件后由维护者统一在 `packages/ui/src/index.ts` 追加导出与插件注册；子代理不要改这个文件。

## 文档站约定

- 每个组件一页：`docs/components/<kebab>.md`，frontmatter 至少含 `title` 与 `description`；新页面同时补进 `.vitepress/config.mts` 的 `componentGroups` 与 `docs/components/index.md`。
- 页面结构：一句话定位 → 实时示例（`<Demo>` 包裹真实组件）→ 用法代码块 → API 表（Props / Emits / Slots）→ 状态与交互 → 无障碍 → 设计说明 → 相关。
- `<Demo>` 是「预览 + 代码」一张卡片：紧跟其后的 ```vue 代码块会被当作这个示例的源码；不写时由 `.vitepress/plugins/demo-code.ts` 从示例正文自动截取。不要为同一个示例重复贴代码，也不要删掉「用法」小节的完整示例。
- 文档里的组件与 20 个图标已全局注册，直接写 `<EfButton>`、`<EfInput>`；示例要能在亮 / 暗主题下都成立。
- 文档正文简体中文；专有名词（Grid、HUD）保留英文。
- 组件展厅 `/gallery`、组合示例 `/playground`、主题实验室 `/theme-lab` 都是文档站页面，本体在 `.vitepress/theme/components/`（ShowcaseGallery / PlaygroundView / ThemeLab），页面只放一个壳。
- 文档站外壳在 `.vitepress/theme/Layout.vue`：侧栏进度（EfProgress）、404（EfEmptyState）与回到顶部（EfBackToTop）用库里的组件，其余交给 VitePress。

## 发布

- 文档：推送到 `main` 后由 `.github/workflows/docs-pages.yml` 构建并发布到 GitHub Pages，域名 `ef.xeonsky.com`（`docs/public/CNAME`）。
- 组件库：推 `v*` 标签（如 `v0.0.2`）触发 `.github/workflows/publish-npm.yml`，按标签版本发布到 npm；仓库需配置 `NODE_AUTH_TOKEN` secret。
- 两个工作流在 checkout 前都设置 `init.defaultObjectFormat=sha256`：仓库是 SHA-256 对象格式，不设置会让 checkout 报 `mismatched algorithms`。

## 工作习惯（重要）

- **改动最小化**：先读原文件再改，禁止顺手重写无关部分。
- 每个任务结束前跑对应包的 `type-check`；组件库改动还要跑 `build`。
- 不提交 `node_modules`、`dist`、`.vitepress/cache`。
- 参考第三方设计时不要直接搬运代码。