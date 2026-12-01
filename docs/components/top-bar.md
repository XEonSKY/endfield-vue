---
title: 顶栏 TopBar
description: 窄屏主导航的顶栏容器：标志、工具、主行动与菜单各占一格，默认吸顶
---

# 顶栏 TopBar

窄屏上的主导航。它只管排版：标志、空白、工具钮、主行动、菜单钮从左到右各占一格，栏目本身收进全屏菜单。

## 完整顶栏

五格都放上：`#brand` 是标志，默认插槽放当前页名，`#tools` 放搜索，`#action` 放主行动，`#menu` 放打开全屏菜单的按钮。主行动会自动横排，不用再写 `layout`。

<Demo label="完整顶栏" column>
    <div style="width: 100%; border: 1px solid var(--ef-line);">
        <EfTopBar style="position: static;">
            <template #brand>
                <strong style="letter-spacing: 0.08em;">SEVENTH</strong>
            </template>
            第七勘探区
            <template #tools>
                <EfButton size="sm">搜索</EfButton>
            </template>
            <template #action>
                <EfNavAction>前往控制台</EfNavAction>
            </template>
            <template #menu>
                <EfButton size="sm">菜单</EfButton>
            </template>
        </EfTopBar>
    </div>
</Demo>

## 容器内吸顶

默认 `sticky`：顶栏贴住最近的滚动容器顶边。暗色页面上环境阴影看不出来，所以另有一条底线兜底。下面这个框高 200px，向下滚内容，顶栏会停在框顶。

<Demo label="容器内吸顶" column>
    <div style="height: 200px; overflow: auto; width: 100%; border: 1px solid var(--ef-line);">
        <EfTopBar>
            <template #brand>
                <strong>EF</strong>
            </template>
            归档
            <template #tools>
                <EfButton size="sm">筛选</EfButton>
            </template>
        </EfTopBar>
        <div style="height: 460px; padding: 16px; color: var(--ef-ink-secondary);">
            向下滚动，顶栏会贴在这个框的顶部。
        </div>
    </div>
</Demo>

## 不吸顶

`:sticky="false"` 适合放在弹窗、抽屉或一次性阅读页的顶部：顶栏跟着内容一起滚走，不占住视口。下面滚动时它会直接离开。

<Demo label="不吸顶" column>
    <div style="height: 180px; overflow: auto; width: 100%; border: 1px solid var(--ef-line);">
        <EfTopBar :sticky="false">
            <template #brand>
                <strong>EF</strong>
            </template>
            归档
        </EfTopBar>
        <div style="height: 420px; padding: 16px; color: var(--ef-ink-secondary);">
            向下滚动，顶栏会跟内容一起滚出去。
        </div>
    </div>
</Demo>

## 最小结构

除了默认插槽，其余四格都可省略。只有标志和页名时，中间的空白仍然撑满剩余宽度，排版不会塌。

<Demo label="最小结构" column>
    <div style="width: 100%; border: 1px solid var(--ef-line);">
        <EfTopBar :sticky="false" style="position: static;">
            <template #brand>
                <strong style="letter-spacing: 0.08em;">SEVENTH</strong>
            </template>
            第七勘探区
        </EfTopBar>
    </div>
</Demo>

## 暗色页面

顶栏所有颜色都走语义令牌，外层加 `data-theme="dark"` 就会整块换成暗色，不需要另配一套样式；暗色下阴影几乎看不见，由底线负责边界。

<Demo label="暗色页面" column>
    <div data-theme="dark" style="width: 100%; background-color: var(--ef-surface); border: 1px solid var(--ef-line);">
        <EfTopBar :sticky="false" style="position: static;">
            <template #brand>
                <strong>EF</strong>
            </template>
            第七勘探区
            <template #tools>
                <EfButton size="sm">搜索</EfButton>
            </template>
            <template #action>
                <EfNavAction>前往控制台</EfNavAction>
            </template>
            <template #menu>
                <EfButton size="sm">菜单</EfButton>
            </template>
        </EfTopBar>
    </div>
</Demo>

## 用法

```vue
<script setup lang="ts">
import { EfButton, EfNavAction, EfTopBar } from "endfield-vue";
</script>

<template>
    <EfTopBar>
        <template #brand>
            <img src="/logo.svg" alt="Endfield" height="24" />
        </template>
        第七勘探区
        <template #tools>
            <EfButton size="sm">搜索</EfButton>
        </template>
        <template #action>
            <EfNavAction href="/console">前往控制台</EfNavAction>
        </template>
        <template #menu>
            <EfButton size="sm">菜单</EfButton>
        </template>
    </EfTopBar>
</template>
```

## API

### Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `sticky` | `boolean` | `true` | 是否贴住最近的滚动容器顶边 |

### Emits

无自定义事件；顶栏只负责排版，菜单开合等行为由使用方接管。

### Slots

| 插槽 | 说明 | 位置 |
| --- | --- | --- |
| `brand` | 最左边的标志；本库不带标志 | 左起第一格，宽度跟内容 |
| `default` | 中间的空白，通常放当前页名或搜索 | 撑满剩余宽度 |
| `tools` | 工具钮，右侧一组，间距 4px | 主行动左边 |
| `action` | 主行动，放一个 `EfNavAction`；自动横排 | 菜单钮左边 |
| `menu` | 最右边的菜单钮，通常是打开 `EfNavMenu` 的按钮 | 最右，原样渲染、不额外包一层 |

## 状态与交互

| 状态 | 表现 |
| --- | --- |
| 吸顶 | 顶栏 `position: sticky`，`top: 0`，层级 `--z-nav`；滚动内容从下面穿过 |
| 不吸顶 | 跟随文档流，随内容一起滚出视口 |
| hover / active / focus | 顶栏自身没有这些状态；反馈来自里面的按钮、链接与主行动 |
| disabled / invalid / loading | 不适用：顶栏是布局容器，没有禁用或校验 |
| 菜单开合 | 不由顶栏管理；`#menu` 里的按钮自己维护 `aria-expanded` 与全屏菜单状态 |
| 窄屏 | 五格始终横排；中间的默认插槽 `min-width: 0`、`flex: 1`，优先吃掉剩余空间，工具钮与主行动不参与压缩 |

## 键盘

顶栏没有自己的键盘逻辑，Tab 顺序就是 DOM 顺序：

1. `#brand` 里可聚焦的内容（通常没有）；
2. 默认插槽里的链接或输入框；
3. `#tools` 里的按钮；
4. `#action` 里的主行动；
5. `#menu` 里的菜单钮。

`Enter` / `Space` 由里面各自的原生控件处理；`Esc` 关闭全屏菜单是 `EfNavMenu` 的职责，不是顶栏。

## 无障碍

- 外层是 `<header>`，属于页面地标；不需要再给它 `role="banner"`。
- 顶栏不声明 `<nav>`：主导航在展开的全屏菜单里，由那里的 `nav` 承担。
- 纯图标按钮必须由调用方给 `aria-label`；打开菜单的按钮还应同步 `aria-expanded` / `aria-controls`。
- 主行动一块只有一个，且是页面最主要的去处；颜色对比在亮暗两个主题下都成立。
- 标志用 `<img>` 时给 `alt`，装饰性图形给空 `alt`。

## 设计说明

- **只管排版。** 顶栏不规定里面放什么，也不接管菜单开合；组合权留给使用方。五格用 flex 排：brand、main（`flex: 1`）、tools、action、menu。
- **主行动自动横排。** 顶栏向下提供 `inline` 布局，`EfNavAction` 不用再写 `layout`；放在侧轨或全屏菜单里时由那些容器改回 `block` / `stacked`。
- **高度固定 56px**（3.5rem），与全屏菜单的头部等高：打开菜单时，关闭钮正好落在右上角菜单钮的位置上。
- **间距。** 左右内边距 16px，格与格之间 8px，工具组内部 4px；主行动不参与压缩（`flex-shrink: 0`），菜单钮由调用方控制尺寸。
- **边线与阴影。** 底色 `--ef-surface`，底边 1px `--ef-line`，另加 `--shadow-lg`；暗色主题里阴影几乎看不见，底线是主要的边界。
- **吸顶层级。** `--z-nav` 高于内容、低于浮层，下拉与弹窗仍能盖住顶栏。
- **顶栏不接管菜单。** 五格顺序与内边距固定，主行动走 `inline` 布局；菜单的开合由调用方控制，顶栏只负责摆位。

## 相关

- [导航菜单 NavMenu](/components/nav-menu)：`#menu` 按钮打开的全屏栏目，顶栏与它的头部等高。
- [导航动作 NavAction](/components/nav-action)：`#action` 里那块反转配色的主行动，悬停变信号黄。
- [侧轨 SideRail](/components/side-rail)：宽屏下的对应导航形态，和顶栏是同一套栏目的两种摆法。
