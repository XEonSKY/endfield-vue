---
title: "导航菜单 NavMenu"
description: 全屏导航菜单：打开时锁页面滚动、把焦点锁在面板里，Esc 关闭并归还焦点
---

<script setup>
import { ref } from "vue";

const menuOpen = ref(false);
const lastItem = ref("未选择");
</script>

# 导航菜单 NavMenu

窄屏上顶栏的菜单钮打开的一整屏栏目。打开时背景不可滚动、焦点锁在面板里，Esc 关闭并把焦点还给菜单钮。

## 基础用法

`#trigger` 里放菜单钮；点栏目后菜单自动收起。

下面点开菜单：当前项是黄底、加粗并带左缘竖条；最后一项禁用，点了不会收起。`Esc` 或右上角关闭都能退出。

<Demo label="全屏菜单">
    <EfNavMenu title="第七勘探区">
        <template #trigger>
            <EfButton>打开菜单</EfButton>
        </template>
        <EfNavMenuItem current>
            总览
        </EfNavMenuItem>
        <EfNavMenuItem>档案</EfNavMenuItem>
        <EfNavMenuItem>站点</EfNavMenuItem>
        <EfNavMenuItem disabled>
            维护中
        </EfNavMenuItem>
    </EfNavMenu>
</Demo>

## 标志、工具与底部行动

最上面一行可以放标志；栏目下面是工具组；底部通宽的按钮放 `EfNavAction`；`ghost` 是背景底部的镂空巨字。

打开后注意三处：左上角是自定义标志而不是标题，栏目下面是两个小工具钮，底部是通宽的行动块。

<Demo label="标志、工具与底部行动">
    <EfNavMenu
        title="第七勘探区"
        ghost="ENDFIELD"
    >
        <template #brand>
            <strong style="letter-spacing: 0.08em;">SEVENTH</strong>
        </template>
        <template #trigger>
            <EfButton>打开完整菜单</EfButton>
        </template>
        <EfNavMenuItem current>
            总览
        </EfNavMenuItem>
        <EfNavMenuItem>档案</EfNavMenuItem>
        <EfNavMenuItem>设置</EfNavMenuItem>
        <template #tools>
            <EfButton size="sm">搜索</EfButton>
            <EfButton size="sm">通知</EfButton>
        </template>
        <template #footer>
            <EfNavAction>前往控制台</EfNavAction>
        </template>
    </EfNavMenu>
</Demo>

## 受控开合

`v-model:open` 把开合交给外层；下面的状态文字跟着菜单走，适合需要在打开时暂停轮询、埋点的场景。

<Demo label="受控开合">
    <div style="display: flex; flex-direction: column; gap: 8px; align-items: flex-start;">
        <EfNavMenu
            v-model:open="menuOpen"
            title="第七勘探区"
        >
            <template #trigger>
                <EfButton>打开菜单</EfButton>
            </template>
            <EfNavMenuItem current>
                总览
            </EfNavMenuItem>
            <EfNavMenuItem>档案</EfNavMenuItem>
        </EfNavMenu>
        <span style="font-size: 12px; color: var(--ef-ink-secondary);">
            当前状态：{{ menuOpen ? "已打开" : "已关闭" }}
        </span>
    </div>
</Demo>

## 图标与点击不收起

栏目可以带 `#icon`，图标后会自动补一条竖分隔线；`close-on-click="false"` 的栏目点完仍留在菜单里，适合"切换筛选后再继续选"的场景。

<Demo label="图标与点击不收起">
    <EfNavMenu title="归档">
        <template #trigger>
            <EfButton>打开归档菜单</EfButton>
        </template>
        <EfNavMenuItem @click="lastItem = '总览'">
            <template #icon>
                <Menu />
            </template>
            总览
        </EfNavMenuItem>
        <EfNavMenuItem
            :close-on-click="false"
            @click="lastItem = '筛选'"
        >
            <template #icon>
                <Crosshair />
            </template>
            筛选（点了不收起）
        </EfNavMenuItem>
        <EfNavMenuItem disabled>
            <template #icon>
                <Lock />
            </template>
            维护中
        </EfNavMenuItem>
        <template #footer>
            <span style="font-size: 12px; color: var(--ef-ink-secondary);">上次点击：{{ lastItem }}</span>
        </template>
    </EfNavMenu>
</Demo>

## 用法

```vue
<script setup lang="ts">
import { ref } from "vue";
import { EfButton, EfNavAction, EfNavMenu, EfNavMenuItem } from "endfield-vue";

const open = ref(false);
</script>

<template>
    <EfNavMenu
        v-model:open="open"
        title="第七勘探区"
        ghost="ENDFIELD"
    >
        <template #trigger>
            <EfButton>菜单</EfButton>
        </template>
        <EfNavMenuItem current>总览</EfNavMenuItem>
        <EfNavMenuItem href="/archive">档案</EfNavMenuItem>
        <template #footer>
            <EfNavAction href="/console">前往控制台</EfNavAction>
        </template>
    </EfNavMenu>
</template>
```

## API

### NavMenu Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| open | `boolean` | — | 受控的打开状态，配合 `v-model:open` |
| defaultOpen | `boolean` | `false` | 非受控时的初始状态 |
| title | `string` | `""` | 菜单的名称，读屏打开时读它；没有 `brand` 时也显示在顶栏左侧 |
| ghost | `string` | — | 背景底部的镂空巨字，纯装饰 |
| navLabel | `string` | `"主导航"` | 里面那组栏目的名称 |
| closeLabel | `string` | `"关闭菜单"` | 关闭钮的可访问名称 |

### NavMenu Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| update:open | `boolean` | 打开状态变化，配合 `v-model:open` |
| change | `boolean` | 同上，语义化别名 |

### NavMenu Slots

| 插槽 | 说明 |
| --- | --- |
| trigger | 菜单钮；作用域参数有 `open` 与 `toggle` |
| brand | 最上面一行的标志 |
| default | 若干 `EfNavMenuItem` |
| tools | 栏目下面的一组工具钮 |
| footer | 底部的通宽按钮，放 `EfNavAction` |

### NavMenuItem Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| current | `boolean` | `false` | 当前栏目：黄底、加粗、左缘竖条，输出 `aria-current="page"` |
| disabled | `boolean` | `false` | 禁用；链接去掉地址但仍读出"不可用" |
| closeOnClick | `boolean` | `true` | 点了之后是否收起菜单 |
| href | `string` | — | 传了就渲染成链接 |
| `target` | `string` | — | 链接的 `target`，只在 `href` 存在时输出 |
| `rel` | `string` | — | 链接的 `rel`，只在 `href` 存在时输出 |

### NavMenuItem Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| click | `MouseEvent` | 点击；禁用时不触发。默认随后收起菜单，`closeOnClick` 为 `false` 时只发事件 |

### NavMenuItem Slots

| 插槽 | 说明 |
| --- | --- |
| icon | 项首图标，后面自动跟一条竖向分隔线；图标本身是装饰，名称仍靠文字 |
| default | 栏目名称 |

## 结构

| 位置 | 插槽 | 内容 |
| --- | --- | --- |
| 顶栏 | `brand` | 标志；不传时显示 `title` |
| 右上角 | — | 关闭钮，可访问名称取 `closeLabel` |
| 主体 | `default` | 若干 `EfNavMenuItem`，包在 `<nav>` + `<ul>` 里 |
| 主体下方 | `tools` | 一组小工具钮，横向排列，窄屏自动换行 |
| 底部留白 | — | `ghost` 巨字，纯装饰 |
| 最底部 | `footer` | 通宽的 `EfNavAction` |

## 状态与交互

| 状态 | 表现 |
| --- | --- |
| 关闭 | 面板不渲染；页面滚动与焦点都不受影响 |
| 打开 | 整层 200ms 淡入，栏目逐条从左 8px 滑入；同时锁页面滚动、焦点落到第一个栏目 |
| 当前项 | `--ef-action` 底 + `--ef-on-action` 字、700 字重、左缘 4px 竖条，输出 `aria-current="page"` |
| 悬停 | 非当前项底色升到 `--ef-surface-muted` |
| 按下 | 非当前项底色到 `--ef-line` |
| 焦点-可见 | `2px var(--ef-focus)`，`offset: -4px`；当前项的焦点环换成墨色，压在黄底上仍看得见 |
| 禁用 | `--ef-ink-disabled` 字、`not-allowed`；菜单项不响应点击 |

## 键盘

| 按键 | 行为 |
| --- | --- |
| `Tab` / `Shift+Tab` | 在面板内循环，到末尾后回到第一个可聚焦元素，不会跑到页面后面 |
| `Enter` / `Space` | 触发当前聚焦的按钮或链接 |
| `Esc` | 关闭菜单，焦点回到打开它的菜单钮 |

没有自定义的方向键导航：菜单是一列普通链接/按钮，按 `Tab` 逐项走即可。

## 无障碍

- 面板是 `role="dialog"` + `aria-modal="true"`，可访问名称取 `title`；打开后页面其余部分是 `inert` 的等效状态（焦点锁 + 滚动锁）。
- 栏目组是 `<nav aria-label="…">`，名称取 `navLabel`，默认"主导航"。
- 每一项都是原生 `<a>` 或 `<button>`；当前项输出 `aria-current="page"`，不只靠颜色区分。
- 关闭钮是纯图标按钮，必须有 `closeLabel`；图标、分隔线、`ghost` 巨字全部 `aria-hidden`。

## 设计说明

- **整层淡入，栏目逐条滑入**：第一项等层淡入过半，之后每项晚 50ms，第六项起一起到；只动位置和透明度，焦点一打开就在第一项上。
- **当前项不只靠颜色**：信号黄和旁边的浅灰明度接近，所以另加粗体与左缘竖条；黄底上的焦点环换成墨色。
- **焦点与滚动**：打开时锁页面滚动、焦点锁在面板里；关闭后焦点回到打开它的菜单钮。
- 无障碍：面板是 `role="dialog"` + `aria-modal="true"`；栏目是真实的链接或按钮，禁用链接保留 link 角色。
- **几何。** 顶栏 56px 高、左右 16px；每个栏目 56px 高、左右 16px、图标与文字间距 12px；关闭钮 40px 见方；列表内边距 16px、项间距 4px；圆角 `--radius-sm`。
- **动效。** 整层 `opacity` 200ms；栏目 `--duration-base`（300ms）+ `--ease-exit`，第一项延迟 100ms，之后每项加 50ms，第六项起统一 350ms；只动位移与透明度。
- **令牌。** 面板 `--ef-surface`，条目 `--ef-surface-sunken`；当前项 `--ef-action` / `--ef-on-action`；遮罩层用 `--z-overlay`。

## 相关

- [导航动作](/components/nav-action)：菜单底部的通宽行动块；打开菜单时容器会给它 `block` 摆法。
- [顶栏](/components/top-bar)：窄屏上由顶栏的菜单钮打开这一层，关闭后焦点回到同一个按钮。
- [侧轨](/components/side-rail)：宽屏用侧轨常驻导航，窄屏才退回全屏菜单。
