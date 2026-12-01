---
title: "侧轨 SideRail"
description: 桌面端贴在左边的主导航：展开 224px、可收起成 64px 图标窄轨，二级栏目就地折叠或弹出菜单，并提供 brand / tools / action / footer 四段插槽。
---

# 侧轨 SideRail

桌面端贴在左边的主导航：标志、导航项、工具组、主行动块、次要入口自上而下排。收起后只剩图标，窄屏请换成 `EfTopBar` + `EfNavMenu`。

<script setup>
import { ref } from "vue";
import { Crosshair, Lock, StatusInfo } from "endfield-vue";

const subOpen = ref(false);
</script>

## 基础用法

展开时 224px，图标加文字；当前项加粗、左缘一条短竖条。带二级的栏目点父项就地折叠。

<Demo label="展开的侧轨">
    <div style="display: flex; width: 100%; height: 380px; overflow: hidden; border: 1px solid var(--ef-line);">
        <EfSideRail style="height: 380px; position: static;">
            <template #brand>
                <strong style="letter-spacing: 0.08em;">SEVENTH</strong>
            </template>
            <EfSideRailGroup label="总览">
                <EfSideRailItem
                    current
                    label="控制台"
                >
                    <template #icon>
                        <StatusInfo />
                    </template>
                </EfSideRailItem>
                <EfSideRailItem label="档案">
                    <template #icon>
                        <Lock />
                    </template>
                </EfSideRailItem>
            </EfSideRailGroup>
            <EfSideRailSub label="采集">
                <template #icon>
                    <Crosshair />
                </template>
                <EfSideRailSubItem current>
                    站点
                </EfSideRailSubItem>
                <EfSideRailSubItem>
                    样本
                </EfSideRailSubItem>
            </EfSideRailSub>
            <template #action>
                <EfNavAction>前往控制台</EfNavAction>
            </template>
            <template #footer>
                <span>v0.1 · 离线</span>
            </template>
        </EfSideRail>
        <div style="flex: 1; padding: 24px; color: var(--ef-ink-secondary);">
            内容区。侧轨在这里只占左侧一列。
        </div>
    </div>
</Demo>

## 收起

`collapsed` 收起成 64px：图标居中，悬停或键盘聚焦会在右侧浮出栏目名；带二级的栏目改成弹出菜单，鼠标移上去就展开，`Esc` 或点击外部收起。

<Demo label="收起的侧轨">
    <div style="display: flex; width: 100%; height: 320px; overflow: hidden; border: 1px solid var(--ef-line);">
        <EfSideRail
            collapsed
            style="height: 320px; position: static;"
        >
            <template #brand>
                <strong>EF</strong>
            </template>
            <EfSideRailItem
                current
                label="控制台"
            >
                <template #icon>
                    <StatusInfo />
                </template>
            </EfSideRailItem>
            <EfSideRailItem label="档案">
                <template #icon>
                    <Lock />
                </template>
            </EfSideRailItem>
            <EfSideRailSub label="采集">
                <template #icon>
                    <Crosshair />
                </template>
                <EfSideRailSubItem current>
                    站点
                </EfSideRailSubItem>
                <EfSideRailSubItem>
                    样本
                </EfSideRailSubItem>
            </EfSideRailSub>
            <template #action>
                <EfNavAction>控制台</EfNavAction>
            </template>
        </EfSideRail>
        <div style="flex: 1; padding: 24px; color: var(--ef-ink-secondary);">
            内容区。
        </div>
    </div>
</Demo>

## 行尾补充与禁用项

`#end` 放在栏目名的右侧，适合计数与状态角标；它整块在链接里面，不要再放可聚焦的控件。禁用项保留在列表里但点不动，读屏仍能读到它，让人知道"这里有这个入口，只是现在不可用"。

<Demo label="行尾计数与禁用项">
    <div style="display: flex; width: 100%; height: 300px; overflow: hidden; border: 1px solid var(--ef-line);">
        <EfSideRail style="height: 300px; position: static;">
            <EfSideRailItem label="待办">
                <template #icon>
                    <StatusInfo />
                </template>
                <template #end>
                    <span style="color: var(--ef-ink-tertiary); font-family: var(--font-tech); font-size: var(--text-xs);">
                        12
                    </span>
                </template>
            </EfSideRailItem>
            <EfSideRailItem
                label="档案"
                disabled
            >
                <template #icon>
                    <Lock />
                </template>
            </EfSideRailItem>
            <EfSideRailSub label="采集">
                <template #icon>
                    <Crosshair />
                </template>
                <EfSideRailSubItem current>
                    站点
                </EfSideRailSubItem>
                <EfSideRailSubItem disabled>
                    样本
                </EfSideRailSubItem>
            </EfSideRailSub>
        </EfSideRail>
        <div style="flex: 1; padding: 24px; color: var(--ef-ink-secondary);">
            内容区。
        </div>
    </div>
</Demo>

## 受控的二级栏目

`EfSideRailSub` 的 `open` 一旦传入，展开状态就交给外部，组件只发 `update:open` 与 `change`。适合"从别处点进来就展开某一组"或"同时只允许开一组"。

<Demo label="受控展开二级栏目">
    <div style="display: flex; width: 100%; height: 320px; overflow: hidden; border: 1px solid var(--ef-line);">
        <EfSideRail style="height: 320px; position: static;">
            <EfSideRailSub
                v-model:open="subOpen"
                label="采集"
            >
                <template #icon>
                    <Crosshair />
                </template>
                <EfSideRailSubItem current>
                    站点
                </EfSideRailSubItem>
                <EfSideRailSubItem>
                    样本
                </EfSideRailSubItem>
            </EfSideRailSub>
            <template #footer>
                <EfButton
                    size="sm"
                    variant="light"
                    @click="subOpen = !subOpen"
                >
                    {{ subOpen ? "收起采集" : "展开采集" }}
                </EfButton>
            </template>
        </EfSideRail>
        <div style="flex: 1; padding: 24px; color: var(--ef-ink-secondary);">
            外部按钮与父项共享同一个展开状态。
        </div>
    </div>
</Demo>

## 用法

```vue
<script setup lang="ts">
import { Crosshair, EfNavAction, EfSideRail, EfSideRailItem, EfSideRailSub, EfSideRailSubItem, Lock } from "endfield-vue";
</script>

<template>
    <EfSideRail collapsed>
        <template #brand>
            <strong>EF</strong>
        </template>
        <EfSideRailItem
            href="/console"
            current
            label="控制台"
        >
            <template #icon>
                <Lock />
            </template>
        </EfSideRailItem>
        <EfSideRailSub label="采集">
            <template #icon>
                <Crosshair />
            </template>
            <EfSideRailSubItem href="/sites" current>站点</EfSideRailSubItem>
            <EfSideRailSubItem href="/samples">样本</EfSideRailSubItem>
        </EfSideRailSub>
        <template #action>
            <EfNavAction href="/console">控制台</EfNavAction>
        </template>
    </EfSideRail>
</template>
```

## API

### Props（EfSideRail）

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| collapsed | `boolean` | `false` | 收起成 64px 的图标窄轨；展开时 224px |

### Slots（EfSideRail）

| 插槽 | 说明 |
| --- | --- |
| brand | 最上面的标志；收起时居中 |
| default | 放 `EfSideRailItem` / `EfSideRailGroup` / `EfSideRailSub`，它们渲染成 `<li>`，必须直接落在侧轨的 `<ul>` 里 |
| tools | 导航项下面的一组图标按钮，收起时竖排 |
| action | 主行动块，放一个 `EfNavAction`；收起时它自动变成竖排小方块 |
| footer | 最下面的次要入口，带一条上边线 |

### Props（EfSideRailItem）

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| label | `string` | — | 栏目名称；也可用默认插槽 |
| current | `boolean` | `false` | 当前栏目，输出 `aria-current="page"` |
| active | `boolean` | `false` | `current` 的兼容别名 |
| disabled | `boolean` | `false` | 禁用：按钮不可点，链接去掉地址 |
| href | `string` | — | 传了就渲染成 `<a>`，否则是 `<button type="button">` |
| target / rel | `string` | — | 仅在渲染成链接时输出 |

### Emits（EfSideRailItem）

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| click | `MouseEvent` | 点击时发出；禁用态不会发 |

### Slots（EfSideRailItem）

| 插槽 | 说明 |
| --- | --- |
| icon | 图标；收起时只剩它，尺寸被约束为 20px |
| default | 栏目名称，优先于 `label` |
| end | 行尾的补充：计数、角标；收起时不显示 |

### Props（EfSideRailGroup）

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| label | `string` | — | 这一组的小标题（必填），渲染为 `// 标题`；收起时换成一条短线 |

### Slots（EfSideRailGroup）

| 插槽 | 说明 |
| --- | --- |
| default | 组内的 `EfSideRailItem` |

### Props（EfSideRailSub）

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| label | `string` | — | 父项上的文字（必填），也是子列表与弹出菜单的可访问名称 |
| open | `boolean` | — | 受控的展开状态，配合 `v-model:open` |
| defaultOpen | `boolean` | `false` | 非受控时的初始状态；当前项在里面时组件会自己展开 |

### Emits（EfSideRailSub）

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| update:open | `boolean` | 展开状态变化，配合 `v-model:open` |
| change | `boolean` | 与 `update:open` 同一时刻抛出 |

### Slots（EfSideRailSub）

| 插槽 | 说明 |
| --- | --- |
| icon | 父项图标 |
| default | 组内的 `EfSideRailSubItem` |

### Props（EfSideRailSubItem）

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| current | `boolean` | `false` | 当前页，输出 `aria-current="page"`；父项据此加粗并自动展开 |
| active | `boolean` | `false` | `current` 的兼容别名 |
| disabled | `boolean` | `false` | 禁用：按钮不可点，链接去掉地址 |
| href | `string` | — | 传了就渲染成链接 |
| target / rel | `string` | — | 仅在渲染成链接时输出 |

### Emits / Slots（EfSideRailSubItem）

| 类型 | 名称 | 说明 |
| --- | --- | --- |
| Emits | `click(MouseEvent)` | 点击时发出；禁用态不会发，收起侧轨时点完会顺带收起弹出菜单 |
| Slots | `default` | 条目文字 |
| Slots | `end` | 行尾补充，放在文字的右侧 |

## 状态与交互

| 状态 | 表现 |
| --- | --- |
| hover | 行底色叠 `--ef-surface-muted`，字色从 `--ef-ink-secondary` 提到 `--ef-ink`；收起时额外在右侧浮出栏目名 |
| active | 不单独做按下样式，点击立即折叠二级或触发跳转 |
| focus-visible | 2px `--ef-focus` 焦点环，`outline-offset: -2px` 贴在行内缘；收起时焦点也会浮出名字 |
| current | 字重 500 → 700，左缘 4px × 20px 墨条；二级项把引线这一段换成 3px 粗条 |
| disabled | 字色 `--ef-ink-disabled`、光标 `not-allowed`；链接去掉 `href`，按钮加 `disabled` |
| open（二级） | 箭头 0° → 90°，面板 `grid-template-rows` 从 `0fr` 到 `1fr` |
| 收起侧轨 | 宽度 224px → 64px，图标位置不动；二级从折叠列表换成右侧弹出菜单 |
| 滚动 | 导航段在中间区域独立滚动（`overscroll-behavior: contain`），brand / action / footer 固定 |

键盘：

- `Tab` / `Shift+Tab`：依次经过 brand、各栏目、工具组、主行动块、footer。
- `Enter` / `Space`：激活栏目或折叠二级；链接是 `<a>`，走原生跳转。
- `Esc`：收起收起态下的二级弹出菜单。
- 方向键不在侧轨里接管：这是一列普通导航，不是 listbox 或菜单，避免与读屏的浏览键冲突。

## 无障碍

- 根元素是带名称的 `<nav>`，内部导航项是 `<ul>` / `<li>` 结构；每个分组的 `<ul>` 用 `aria-label` 报出组名。
- 当前项输出 `aria-current="page"`，读屏会读成"当前页面"；不要只用加粗表达位置。
- 二级父项是原生 `<button>`，带 `aria-expanded`；收起态的弹出菜单用 `aria-haspopup="true"` 标明会弹层。
- 收起时可见文字换成 `ef-sr-only`，读屏读到的仍是完整栏目名；浮出的名字是 `aria-hidden` 的装饰，避免重复播报。
- 图标容器 `aria-hidden="true"`；纯图标场景由 `label` 提供名称，不要留空按钮。
- 禁用项在按钮上真的 `disabled`，链接则用 `aria-disabled` + 去掉 `href`：读屏知道不可用，Tab 仍能经过，用户可以理解这里有个入口。

## 设计说明

- **图标位置不动**：左内边距 20px 加 24px 的图标位，收起成 64px 时图标正好居中，展开收起时它不跑位。
- **几何**：展开宽 224px、收起 64px，标志区 64px 高；一级行 48px、二级行 40px，图标与文字间距 12px；分组标题内边距 `8px 20px 4px`。
- **引线**：二级列表在左起 32px 处画一条 1px `--ef-line` 竖线，当前项把自己的那一段换成 3px 墨条，替代另画一个圆点。
- **动效**：宽度与二级面板都用 `--duration-base`（200ms）+ `--ease-standard`；箭头旋转与悬停底色用 `--duration-fast`；浮出的名字从左向右用 `clip-path` 擦出。
- **浮层**：收起态的名字和二级菜单都 Teleport 到 `body`，位置由 `@floating-ui/dom` 算，侧轨自己的滚动与 `overflow: hidden` 裁不到它。
- **令牌**：`--ef-surface`、`--ef-surface-muted`、`--ef-line`、`--ef-line-strong`、`--ef-ink`、`--ef-ink-secondary`、`--ef-ink-tertiary`、`--ef-ink-disabled`、`--ef-focus`、`--shadow-rail`。
- **识别符号**：宽度档位、当前项的短竖条、分组标题的 `//` 前缀与二级引线；收起后的名字与二级菜单由 `@floating-ui/dom` 定位，没有引入 UI 库。

## 相关

- [顶栏 TopBar](/components/top-bar)：窄屏收起侧轨后，主导航改由顶栏承担。
- [导航动作 NavAction](/components/nav-action)：侧轨 `#action` 里放的就是它，收起时会自动变成竖排小方块。
- [导航菜单 NavMenu](/components/nav-menu)：顶栏里的下拉式导航，与侧轨二选一使用。
