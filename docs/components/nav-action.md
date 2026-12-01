---
title: "导航动作 NavAction"
description: 整个产品最主要去处的反转色行动块，三种摆法
---

<script setup>
import { ref } from "vue";

const clicks = ref(0);
</script>

# 导航动作 NavAction

整个产品最主要的那一个去处（"前往控制台"）。反转的一整块，悬停时变成信号黄；一个界面里只放一个。

## 横排

默认的 `inline` 摆法，40px 高，适合顶栏：实心三角、一条竖分隔线与行动文字，悬停时整块从墨底变成信号黄。

<Demo label="横排">
    <EfNavAction>前往控制台</EfNavAction>
</Demo>

## 通宽与竖排

展开的侧轨和全屏菜单底部用 `block`；收起的侧轨用 `stacked`，文字竖排、最小高度 96px。

左侧是 48px 高的通宽条，右侧是 48px 宽的一列；`stacked` 的分隔线也会从竖线转成横线。

<Demo label="通宽与竖排">
    <div style="display: flex; align-items: flex-start; gap: 24px;">
        <div style="width: 240px;">
            <EfNavAction layout="block">
                前往控制台
            </EfNavAction>
        </div>
        <EfNavAction layout="stacked">
            前往控制台
        </EfNavAction>
    </div>
</Demo>

## 链接与禁用

传 `href` 渲染成链接；禁用时按钮不可点，链接去掉地址但仍读出"不可用"。

三个并排：链接态可用 `Tab` 聚焦、`Enter` 跳转；禁用的按钮保留 `disabled`，禁用的链接没有 `href`，因此不进入 `Tab` 序列。

<Demo label="链接与禁用">
    <div style="display: flex; align-items: center; gap: 16px;">
        <EfNavAction href="#console">
            前往控制台
        </EfNavAction>
        <EfNavAction disabled>
            维护中
        </EfNavAction>
    </div>
</Demo>

## 自定义图标与点击

`#icon` 换掉默认的实心三角；不传 `href` 时是原生 `<button>`，点击交给 `@click`。下面点一次计一次数。

<Demo label="自定义图标与点击">
    <div style="display: flex; flex-direction: column; gap: 12px; align-items: flex-start;">
        <EfNavAction @click="clicks += 1">
            <template #icon>
                <ArrowRight />
            </template>
            打开调度台
        </EfNavAction>
        <span style="font-size: 12px; color: var(--ef-ink-secondary);">
            已触发 {{ clicks }} 次
        </span>
    </div>
</Demo>

## 禁用的链接

禁用链接去掉 `href`、保留 `role="link"` 与 `aria-disabled="true"`，读屏仍报"不可用"，但浏览器不会再跳转。

<Demo label="禁用链接">
    <EfNavAction
        href="#console"
        disabled
    >
        前往控制台
    </EfNavAction>
</Demo>

## 用法

```vue
<script setup lang="ts">
import { EfNavAction } from "endfield-vue";
</script>

<template>
    <EfNavAction href="/console">
        前往控制台
    </EfNavAction>
</template>
```

## API

### Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| layout | `"inline" \| "block" \| "stacked"` | 继承外层 | 摆法；放在顶栏、侧轨、菜单里时由容器决定 |
| href | `string` | — | 传了就渲染成链接 |
| `target` | `string` | — | 链接的 `target`，只在 `href` 存在时输出 |
| `rel` | `string` | — | 链接的 `rel`，只在 `href` 存在时输出 |
| disabled | `boolean` | `false` | 禁用 |
| type | `"button" \| "submit" \| "reset"` | `"button"` | 原生按钮类型 |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| click | `MouseEvent` | 点击；禁用时不触发 |

### Slots

| 插槽 | 说明 |
| --- | --- |
| default | 行动文字 |
| icon | 换掉默认的实心三角 |

## 摆法对照

| `layout` | 尺寸 | 用在哪 | 注意 |
| --- | --- | --- | --- |
| `inline` | 40px 高，内边距 16px | 顶栏右侧 | 一行只放一个；空间不足时先收字，不要再塞第二个 |
| `block` | 48px 高、100% 宽 | 展开的侧轨、全屏菜单底部 | 父容器宽度要确定，否则通宽没有意义 |
| `stacked` | 48px 宽、最小 96px 高 | 收起的侧轨 | 文字用 `writing-mode: vertical-rl` 竖排，不要把标签拆成单字 |

不传 `layout` 时按外层容器给的上下文取值（顶栏、侧轨、菜单），都没有才退回 `inline`。

## 状态与交互

| 状态 | 表现 |
| --- | --- |
| 默认 | `--ef-surface-inverse` 底、`--ef-ink-inverse` 字、500 字重 |
| 悬停 | 底色换 `--ef-action`、文字换 `--ef-on-action`，`--duration-fast`（200ms） |
| 按下 | 底色再深一档，用 `--ef-action-pressed` |
| 焦点-可见 | `2px var(--ef-focus)`，`offset: 2px`；竖排时焦点环跟着整块走 |
| 禁用 | `--ef-disabled` 底 + `--ef-on-disabled` 字，`cursor: not-allowed`，悬停不再变色 |
| 加载 / 选中 / 展开 | 没有这些状态：它只表示"去某个地方"，不承载进度 |

## 键盘与无障碍

- 按钮态：`Tab` 聚焦，`Enter` 与 `Space` 触发原生 click；禁用按钮带 `disabled`，不进入 `Tab` 序列。
- 链接态：`Tab` 聚焦，`Enter` 跳转（`Space` 不触发链接，这是浏览器行为）。
- 禁用链接没有 `href`，因此不可聚焦；这换来了"不会误跳转"，代价是键盘用户要靠前后文字知道这里有一个不可用入口。需要它仍可聚焦时，别用 `disabled`，改成不带 `href` 的按钮。
- 图标与分隔线都是 `aria-hidden="true"`；可访问名称完全来自文字。
- `stacked` 的竖排只改书写方向，读屏按正常语序朗读。

## 设计说明

- **图标与文字之间一条细线**：线跟着字色走、30% 透明，竖排时自动转成横线。
- **悬停变信号黄**：墨底是常态，指上去才亮；按下再深一档，和按钮的 `action` 变体同一套颜色。
- **一个界面只放一个**：信号黄代表"当前唯一行动"，放两个就失去意义。
- 无障碍：链接与按钮都是原生元素；禁用链接去掉 `href`、保留 link 角色与 `aria-disabled`。
- **几何。** `inline` 40px 高、左右 16px、图标与文字间距 10px；`block` 48px 高、左右 16px、间距 12px；`stacked` 48px 宽、上下 12px、间距 8px；圆角 `--radius-sm`（4px）。
- **动效。** 只过渡 `background-color` 与 `color`，`--duration-fast`（200ms）+ `--ease-standard`，不做位移或缩放。
- **令牌。** 常态 `--ef-surface-inverse` / `--ef-ink-inverse`；悬停 `--ef-action` / `--ef-on-action`；按下 `--ef-action-pressed`；禁用 `--ef-disabled` / `--ef-on-disabled`；分隔线是 `currentColor` 的 30%。

## 相关

- [导航菜单](/components/nav-menu)：全屏菜单底部的通宽行动块就是它，菜单会向下提供 `block` 摆法。
- [顶栏](/components/top-bar)：顶栏右侧的"前往控制台"用的是默认 `inline`。
- [侧轨](/components/side-rail)：展开与收起两种宽度分别对应 `block` 与 `stacked`。
