---
title: 抽屉 Drawer
description: 从屏幕一侧滑入的面板：四向、三档宽度、accent 行动条、焦点锁定与滚动锁定。
---

<script setup lang="ts">
import { ref } from "vue";

const rightOpen = ref(false);
const bottomOpen = ref(false);
const leftOpen = ref(false);
const topOpen = ref(false);
const longOpen = ref(false);
</script>

# 抽屉 Drawer

不离开当前页面查看或编辑一个条目时，从屏幕一侧滑入的面板。

## 右侧抽屉

默认从右侧进入，宽度 400px，焦点移入正文。`accent` 在靠页面内容的一侧加一条 4px 行动色细条。

<Demo label="右侧抽屉">
    <EfDrawer
        v-model:open="rightOpen"
        title="终端详情"
        description="荒原站 · 03 号机组"
        accent
    >
        <template #trigger>
            <EfButton variant="control">查看详情</EfButton>
        </template>
        <p>输出 1.2 MW，负载 64%。上一次巡检由第七勘察队完成。</p>
        <template #footer>
            <EfDialogClose>
                <EfButton variant="light">关闭</EfButton>
            </EfDialogClose>
            <EfButton @click="rightOpen = false">编辑</EfButton>
        </template>
    </EfDrawer>
</Demo>

## 底部操作菜单

`side="bottom"` 通宽、最高 85dvh，标题带里多一根拖动把手，适合移动端把操作推到拇指附近。

<Demo label="底部操作菜单">
    <EfDrawer
        v-model:open="bottomOpen"
        side="bottom"
        title="选择操作"
    >
        <template #trigger>
            <EfButton variant="light">更多操作</EfButton>
        </template>
        <p>底部抽屉用于移动端的操作菜单，标题带里带一根拖动把手。</p>
        <template #footer>
            <EfDialogClose>
                <EfButton variant="light">取消</EfButton>
            </EfDialogClose>
            <EfButton @click="bottomOpen = false">确认</EfButton>
        </template>
    </EfDrawer>
</Demo>

## 左侧导航

`side="left"` 从左侧进入，`size="sm"` 收窄到 320px；靠页面内容的一侧同样可以加行动条。适合二级导航，不适合长表单。

<Demo label="左侧窄抽屉">
    <EfDrawer
        v-model:open="leftOpen"
        side="left"
        size="sm"
        title="档案分类"
        accent
    >
        <template #trigger>
            <EfButton variant="light">切换分类</EfButton>
        </template>
        <ul class="dr-nav">
            <li class="dr-nav__item is-current">
                全部记录
            </li>
            <li class="dr-nav__item">
                管廊测绘
            </li>
            <li class="dr-nav__item">
                供电巡检
            </li>
            <li class="dr-nav__item">
                未归档
            </li>
        </ul>
        <template #footer>
            <EfDialogClose>
                <EfButton variant="light">关闭</EfButton>
            </EfDialogClose>
        </template>
    </EfDrawer>
</Demo>

## 顶部筛选

`side="top"` 用于筛选条、通知列表：它把页面往下压一点，但不占满全屏。高度按内容走，最高 85dvh。

<Demo label="顶部筛选">
    <EfDrawer
        v-model:open="topOpen"
        side="top"
        title="筛选行动记录"
    >
        <template #trigger>
            <EfButton variant="control">筛选</EfButton>
        </template>
        <div class="dr-filter">
            <EfField label="区域" help="留空表示全部区域。">
                <EfInput placeholder="荒原站 · 北段" />
            </EfField>
            <EfField label="关键字" help="匹配标题与说明。">
                <EfInput placeholder="管廊" />
            </EfField>
        </div>
        <template #footer>
            <EfDialogClose>
                <EfButton variant="light">重置</EfButton>
            </EfDialogClose>
            <EfButton
                variant="action"
                @click="topOpen = false"
            >
                应用筛选
            </EfButton>
        </template>
    </EfDrawer>
</Demo>

## 长内容与固定行动区

正文超出高度时只有正文滚动，标题带与行动区钉住。关闭按钮、`Esc`、点遮罩三种关闭方式始终可用。

<Demo label="长内容">
    <EfDrawer
        v-model:open="longOpen"
        size="lg"
        title="交接记录"
        description="N-07 · 最近 12 小时"
    >
        <template #trigger>
            <EfButton variant="light">查看交接记录</EfButton>
        </template>
        <ol class="dr-log">
            <li
                v-for="index in 14"
                :key="index"
                class="dr-log__item"
            >
                <span class="dr-log__time">{{ String(index).padStart(2, "0") }}:00</span>
                <span>巡检完成，链路稳定，未发现异常。</span>
            </li>
        </ol>
        <template #footer>
            <EfDialogClose>
                <EfButton variant="light">关闭</EfButton>
            </EfDialogClose>
            <EfButton @click="longOpen = false">导出记录</EfButton>
        </template>
    </EfDrawer>
</Demo>

## 用法

```vue
<script setup lang="ts">
import { ref } from "vue";

const open = ref(false);
</script>

<template>
    <EfDrawer
        v-model:open="open"
        side="right"
        size="md"
        title="终端详情"
        accent
    >
        <template #trigger>
            <EfButton>查看详情</EfButton>
        </template>
        <p>抽屉正文。</p>
        <template #footer>
            <EfDialogClose>
                <EfButton variant="light">取消</EfButton>
            </EfDialogClose>
            <EfButton @click="open = false">保存</EfButton>
        </template>
    </EfDrawer>
</template>
```

## 方向与尺寸

| `side` | 从哪进 | 典型用途 | 尺寸 | 不要用 |
| --- | --- | --- | --- | --- |
| `right`（默认） | 右侧 | 详情、编辑、设置 | `sm` / `md` / `lg` = 320 / 400 / 480px | 只有一句话的通知 |
| `left` | 左侧 | 二级导航、分类切换 | 同上 | 长表单，视线从右往左读很别扭 |
| `bottom` | 底部 | 移动端操作菜单、选择器 | 通宽、最高 85dvh | 桌面端的详情面板 |
| `top` | 顶部 | 筛选条、通知列表 | 通宽、最高 85dvh | 需要长时间停留的编辑 |

## API

### EfDrawer

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `open` | `boolean` | `undefined` | 受控展开状态，支持 `v-model:open` |
| `defaultOpen` | `boolean` | `false` | 非受控时的初始状态 |
| `title` | `string` | — | 标题，深色标题带里左对齐，也是抽屉的可访问名称 |
| `description` | `string` | — | 标题下的一段说明，关联给读屏 |
| `side` | `"right" \| "left" \| "top" \| "bottom"` | `"right"` | 从哪一边滑入 |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | 左右抽屉宽度 320 / 400 / 480px；上下抽屉不用 |
| `accent` | `boolean` | `false` | 靠页面内容的一侧加一条 4px 行动色细条 |
| `closeLabel` | `string` | `"关闭"` | 关闭图标的可访问名称 |
| `showClose` | `boolean` | `true` | 是否显示关闭图标 |
| `closeOnOverlay` | `boolean` | `true` | 点遮罩是否关闭 |
| `closeOnEsc` | `boolean` | `true` | 是否响应 Esc |
| `initialFocus` | `HTMLElement \| string \| false` | — | 打开后焦点落点：元素、面板内选择器，或 `false` 不抢焦点；不传按「正文 → 行动区 → 关闭钮」 |
| `finalFocus` | `HTMLElement \| string \| false` | — | 关闭后焦点落点：元素、面板内选择器，或 `false` 不恢复；不传回到触发元素 |
| `panelClass` | `string` | — | 追加到抽屉面板上的 class，只做局部覆盖，不改变默认样式 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:open` | `(open: boolean)` | 展开状态变化，配合 `v-model:open` |
| `open` | — | 打开之后 |
| `close` | — | 关闭之后 |

| 插槽 | 说明 |
| --- | --- |
| `trigger` | 触发按钮；点击后打开，并自动补上 `aria-haspopup` / `aria-expanded` |
| `default` | 正文，内容过长时自己滚动 |
| `title` | 富文本标题，覆盖 `title` 属性 |
| `description` | 富文本说明，覆盖 `description` 属性 |
| `footer` | 行动区，不随内容滚动；不传就没有这一段 |

## 状态与交互

| 状态 | 表现 |
| --- | --- |
| 打开 | 整块从所在边缘滑入，300ms、`ease-exit`；遮罩淡入 200ms |
| 关闭 | 沿原路滑出，同时遮罩淡出 |
| 悬停关闭图标 | 图标旋转 90° |
| 悬停遮罩 | 不变色，遮罩只负责"点外面关" |
| `accent` | 4px 行动色条总在靠页面内容的一侧（右抽屉在左、左抽屉在右、底抽屉在上、顶抽屉在下） |
| 底部抽屉 | 标题带里居中一根 32×4px 的拖动把手 |
| 拖动关闭 | 按住把手或面板向关闭方向拖动，超过 80px 或面板尺寸 25%（取更易触发者）松手即关闭，否则回弹；只沿当前 `side` 的关闭方向生效，拖动过程中不会误触内部按钮。减少动态效果时仍然可拖动，只是回弹不做过渡 |

## 键盘

| 按键 | 行为 |
| --- | --- |
| `Tab` | 在抽屉内循环 |
| `Shift + Tab` | 反向循环 |
| `Esc` | 关闭（`closeOnEsc` 为 `true` 时） |
| `Enter` / `Space` | 触发当前聚焦的按钮 |

打开时焦点落在正文第一个可聚焦元素，没有时落到行动区第一个按钮，再没有才留在关闭图标上；关闭后回到触发元素；背景锁定滚动。

## 无障碍

- 角色 `role="dialog"` + `aria-modal="true"`；没有 `alertdialog` 变体——抽屉不适合做破坏性确认。
- 名称来自 `title` 或 `title` 插槽（`aria-labelledby`），描述用 `aria-describedby`；**没有标题时读屏只会报"对话框"**。
- 关闭图标是纯图标按钮，`aria-label` 取 `closeLabel`。
- 遮罩 `aria-hidden="true"`，不进入无障碍树；焦点锁定保证 Tab 不会走到背后的页面。
- 空抽屉不合适：正文至少有一句说明或一个字段，否则用户不知道为什么打开了它。

## 设计说明

- **标题带**与弹窗同源：固定的深色 + 斜纹，最小高 48px，标题左对齐、`--text-lg`、常规字重；关闭图标悬停旋转 90°。
- **宽度与高度**：左右抽屉三档上限（`20rem` / `25rem` / `30rem`），窄屏通宽；上下抽屉通宽，最高 `85dvh`。`accent` 的 4px 行动色条总在靠页面内容的那一侧。
- **内容区** 内边距 16px、`overscroll-behavior: contain`；行动区上边一条 1px 线，不随内容滚动。
- **动效**：进出都是整块沿所在边缘滑动，300ms、`ease-exit`；遮罩只做透明度，没有缩放。
- **和弹窗的分工**：需要用户停下来做决定用弹窗；只是想看一个条目的详情、或者筛选条件很多，用抽屉。

## 相关

- [弹窗 Dialog](/components/dialog)：模态确认与破坏性操作，带 `alert` 角色。
- [弹出层 Popover](/components/popover)：不需要遮罩、不锁滚动的小浮层。
- [面板 Panel](/components/panel)：内容不长、可以一直留在页面里时，用面板而不是抽屉。

<style scoped>
.dr-nav {
    display: grid;
    gap: 2px;
    padding: 0;
    margin: 0;
    list-style: none;
}

.dr-nav__item {
    padding: 8px 12px;
    color: var(--ef-ink-secondary);
    font-size: var(--text-sm);
    border-left: 3px solid transparent;
}

.dr-nav__item.is-current {
    color: var(--ef-ink);
    font-weight: 500;
    background-color: var(--ef-surface-muted);
    border-left-color: var(--ef-action);
}

.dr-filter {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 16px;
}

@media (max-width: 640px) {
    .dr-filter {
        grid-template-columns: minmax(0, 1fr);
    }
}

.dr-log {
    display: grid;
    gap: 1px;
    padding: 0;
    margin: 0;
    list-style: none;
    background-color: var(--ef-line);
    border: 1px solid var(--ef-line);
}

.dr-log__item {
    display: flex;
    gap: 12px;
    padding: 8px 12px;
    color: var(--ef-ink-secondary);
    font-size: var(--text-sm);
    background-color: var(--ef-surface-raised);
}

.dr-log__time {
    color: var(--ef-ink-tertiary);
    font-family: var(--font-tech);
    font-size: var(--text-xs);
    letter-spacing: 0.06em;
}
</style>
