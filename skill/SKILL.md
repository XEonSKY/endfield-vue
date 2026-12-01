---
name: endfield-vue
description: 在 Vue 3 项目里使用 endfield-vue（终末地风格组件库）时加载：安装、主题、组件选型、API 速查、动效与无障碍约定。
---

# endfield-vue 使用手册

`endfield-vue` 是一套**完全独立**的 Vue 3 组件库：不依赖任何 UI 组件库，只借助 `@vueuse/core` 与 `@floating-ui/dom`。
组件统一 `Ef` 前缀，86 个组件、一套 `--ef-*` 设计令牌、亮暗双主题。

## 何时用 / 不用

- 用：终端风后台、游戏 HUD、装备/物品界面、需要亮暗双主题与信号黄行动色的界面。
- 不用：需要 Ant Design / Element Plus 生态完整能力的项目；需要移动端原生观感的项目。

## 安装与接入

```bash
bun add endfield-vue
# 或 pnpm add endfield-vue / npm i endfield-vue
```

```ts
// main.ts
import { createApp } from "vue";
import EndfieldUI from "endfield-vue";
import "endfield-vue/styles.css";
import App from "./App.vue";

createApp(App).use(EndfieldUI).mount("#app");
```

按需引入：`import { EfButton, EfField, EfInput } from "endfield-vue";`

自动导入：`import { EndfieldVueResolver, EndfieldVueAutoImport } from "endfield-vue/resolver"`，
配 `unplugin-vue-components`（组件）与 `unplugin-auto-import`（useToast / useTheme / useFloating / useFocusTrap）。

| 入口 | 内容 |
| --- | --- |
| `endfield-vue` | 组件、图标、组合式函数与类型 |
| `endfield-vue/styles.css` | 令牌 + 基础样式 + 工具类（必须引一次） |
| `endfield-vue/theme.css` | 只引令牌变量 |
| `endfield-vue/utilities.css` | 只引 `ef-*` 工具类 |

主题：`document.documentElement.dataset.theme = "dark"`，或用 `useTheme()`（记住选择、跟随系统、整页交叉淡化）。
局部反转块：`<div data-theme="inverse">`。也识别 `.dark` 类。

### 主题与个性化（都用 EfConfigProvider）

```vue
<EfConfigProvider
    accent="#ff5c00"                       <!-- 主题色，自动选可读字色 -->
    :colors="{ surface: '#f7f2e6', ink: '#1d1a14' }"
    :dark-colors="{ surface: '#14120e', ink: '#f7f2e6' }"
    :fonts="{ sans: 'Georgia, serif' }"
    :radius="{ sm: 10, md: 12 }"
    :motion="{ fast: 400 }"
    :tokens="{ '--ef-focus': '#7b3ff2' }"
>
    <App />
</EfConfigProvider>
```

- `accent` / `onAccent`：换行动色，文字色按亮度自动黑/白。
- `colors` / `darkColors`：22 个语义色（surface、ink、line、control、danger 等），暗色可单独补。
- `fonts`、`radius`、`motion`：字体栈、圆角、过渡时长，数字分别按 px / ms 处理。
- `tokens`：任意 CSS 变量，优先级最高。
- 全局换色也可以直接改 `:root` 的 `--ef-action` 等变量。

## 硬性禁令

1. **不得引入任何 UI 组件库。** 缺控件就用现有 `Ef` 组件组合，或按仓库规范新增 SFC。
2. **不得硬编码颜色。** 只用 `var(--ef-*)` / `var(--color-*)`；品牌色只在令牌文件里定义。
3. **不得用 div 冒充控件。** 输入、按钮、复选必须是原生元素；纯图标按钮必须带 `aria-label`。
4. **不得一屏放多个 `variant="action"`。** 信号黄是「当前唯一行动」。
5. **不得改组件内部 DOM 来适配业务。** 换变体、换尺寸、包布局。

## 组件选型速查

| 需求 | 组件 |
| --- | --- |
| 主行动 | `EfButton variant="action"`（一屏一个） |
| 次要操作 | `EfButton variant="control"` / `light` / `text` |
| 返回上一级 | `EfButton variant="back"` |
| 危险操作 | `EfButton variant="danger"` |
| 纯图标 | `EfIconButton` + `aria-label`（`plain` / `floating` / `accent` / `inverse`） |
| 表单字段 | `EfField` 包 `EfInput` / `EfTextarea` / `EfSelect` / `EfDatePicker` |
| 开关与选择 | `EfSwitch`、`EfCheckbox`、`EfRadio` + `EfRadioGroup`、`EfSegmentedControl`、`EfSlider` |
| 弹窗 | `EfDialog`（`v-model:open` 或 `#trigger`） |
| 抽屉 | `EfDrawer`（四向、可拖动关闭） |
| 提示 | `EfTooltip` / `EfPopover` / `EfHoverCard` / `EfToastProvider` + `useToast` |
| 菜单 | `EfDropdownMenu` + `EfDropdownMenuItem`；右键用 `EfContextMenu` |
| 数据表 | `EfTable` + `EfTableHead` / `EfTableBody` / `EfTableRow` / `EfTableCell` |
| 键值列表 | `EfDataRowList` + `EfDataRow` |
| 容器 | `EfPanel`（标题条 + 内容） |
| 分节 | `EfSectionTitle latin="LATIN"` / `EfBracketTitle` |
| 页头 | `EfPageHeader` |
| 导航 | `EfSideRail` / `EfTopBar` / `EfNavMenu` / `EfTabs` / `EfSteps` / `EfPagination` / `EfBreadcrumb` |
| 空态与加载 | `EfEmptyState` / `EfSkeleton` / `EfSpinner` / `EfLoader` |
| 反馈 | `EfAlert` / `EfProgress` / `EfProgressRing` |
| 装饰 | `EfCornerBrackets`、`EfHatch`、`EfHazardStripe`、`EfTexture`、`EfGhostText`、`EfTickRing`、`EfViewfinder` |
| 图标 | `import { ChevronDown, Check, Close, Plus, Minus, ArrowRight } from "endfield-vue"` |

完整清单见文档的组件总览与 `/gallery` 实时展厅。

## API 约定

- 值绑定：表单 `v-model:value`；浮层 `v-model:open`；页签 / 分段 `v-model:value`。
- 事件：`@click`、`@update:value`、`@update:open`、`@change`；没有 `onXxx` prop。
- 插槽：kebab-case，如 `#icon-start`、`#icon-end`、`#trigger`、`#action`、`#footer`、`#default`。
- 尺寸：`sm | md | lg` 对应 32 / 40 / 56px；按钮变体：`control | action | light | back | text | danger`。
- 链接：传 `href` 渲染成 `<a>`；禁用时自动去掉地址并标 `aria-disabled`。
- 浮层：`panelClass` 透传到面板；`initialFocus` / `finalFocus` 接元素、面板内选择器或 `false`。
- 类型：每个组件导出 `<Component>Props` 与尺寸 / 变体联合类型。

## 动效与无障碍

- 过渡统一 120–300ms，走 `var(--duration-fast)` / `var(--duration-base)` 与 `var(--ease-standard)` / `var(--ease-exit)`。
- 只动 `transform` / `opacity` / 颜色，避免触发重排；系统开启「减少动态效果」时全部让路。
- 可交互元素必须可键盘聚焦，焦点环用 `.ef-focus-ring`（2px `var(--ef-focus)`，offset 2px）。
- 浮层负责焦点锁定与恢复；纯图标按钮要求 `aria-label`。

## 最小页面模板

```vue
<script setup lang="ts">
import { ref } from "vue";
import {
    EfButton, EfConfigProvider, EfDataRow, EfDataRowList,
    EfPageHeader, EfPanel, EfSectionTitle, EfSideRail, EfSideRailItem, EfTopBar
} from "endfield-vue";

const power = ref("1.2 MW");
</script>

<template>
    <EfConfigProvider theme="dark">
        <div class="shell">
            <EfSideRail>
                <EfSideRailItem label="总览" active />
                <EfSideRailItem label="档案" />
            </EfSideRail>
            <div class="main">
                <EfTopBar>SEVENTH SURVEY TEAM</EfTopBar>
                <main class="content">
                    <EfPageHeader title="供电系统" subtitle="荒原站 / 03 号机组">
                        <template #actions>
                            <EfButton variant="action">重启机组</EfButton>
                        </template>
                    </EfPageHeader>
                    <EfSectionTitle latin="Telemetry">遥测</EfSectionTitle>
                    <EfPanel>
                        <EfDataRowList>
                            <EfDataRow label="输出" :value="power" />
                        </EfDataRowList>
                    </EfPanel>
                </main>
            </div>
        </div>
    </EfConfigProvider>
</template>

<style scoped>
.shell { display: flex; min-height: 100vh; background: var(--ef-surface); }
.main { display: flex; flex: 1; flex-direction: column; min-width: 0; }
.content { width: 100%; max-width: 1280px; padding: 24px 16px 64px; margin: 0 auto; }
</style>
```

## 验收清单

- [ ] 亮色与暗色都看过
- [ ] 键盘可达（Tab / Shift+Tab / 方向键 / Esc）
- [ ] 纯图标控件有 `aria-label`
- [ ] 没有硬编码颜色
- [ ] 一屏最多一个 `action`
- [ ] 动效尊重「减少动态效果」
