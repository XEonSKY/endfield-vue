---
title: 角标 Badge
description: 数字与点状通知角标，可压在被标记元素的四个角上；超过上限收敛为 max+，点状必须配 label 才有可读语义。
---

# 角标 Badge

<script setup>
import { ref } from "vue";

const unread = ref(12);
</script>

**一句话定位**：提醒与数量归橙色，不用来表示危险；数字角标会收敛，点状角标只表达"有新内容"。

## 单独使用

数字角标默认超过 99 收敛成 `99+`；`max` 可以改上限。`count` 为 0 默认不渲染，`showZero` 打开后才显示 0；点状角标没有数字，是一个 8px 的橙色菱形。

<Demo label="数字、上限、零值与点状">
    <EfBadge :count="3" />
    <EfBadge :count="12" />
    <EfBadge :count="120" />
    <EfBadge :count="12" :max="9" />
    <EfBadge :count="0" />
    <EfBadge :count="0" show-zero />
    <EfBadge dot label="有新消息" />
</Demo>

注意末尾两颗单独的点状角标：没有数字时，视觉上只剩一个菱形，必须用 `label` 给出"有新消息"这样的完整说明，否则读屏读不到任何东西。

## 压在被标记元素上

有默认插槽时，角标绝对定位在元素角上，并向外偏移半个自身，避免挡住内容。角标本身 `pointer-events: none`，点到的一直是下面的元素。

<Demo label="默认右上角，向外偏移半个自身">
    <EfBadge :count="5" label="5 条未读">
        <EfIconButton aria-label="消息">
            <Plus />
        </EfIconButton>
    </EfBadge>
    <EfBadge dot label="有待处理的任务">
        <EfIconButton aria-label="任务">
            <Plus />
        </EfIconButton>
    </EfBadge>
    <EfBadge :count="128" label="128 条待处理">
        <EfButton variant="light">待办</EfButton>
    </EfBadge>
    <EfBadge :count="0" label="数量为 0 时不显示">
        <EfButton variant="light">数量为 0</EfButton>
    </EfBadge>
</Demo>

## 四个角

`position` 决定压在宿主元素的哪个角；四个方向都以"半个自身"向外偏移，顶点正对角点。

<Demo label="四个角的定位">
    <EfBadge :count="7" position="top-right">
        <EfButton variant="light">右上</EfButton>
    </EfBadge>
    <EfBadge :count="7" position="top-left">
        <EfButton variant="light">左上</EfButton>
    </EfBadge>
    <EfBadge :count="7" position="bottom-right">
        <EfButton variant="light">右下</EfButton>
    </EfBadge>
    <EfBadge :count="7" position="bottom-left">
        <EfButton variant="light">左下</EfButton>
    </EfBadge>
</Demo>

## 边界值

`count` 是负数或 0、又没有 `showZero` 时一律不渲染；`max` 小于等于 0 时所有正数都会显示成 `max+`，通常不需要这样用。数字用等宽字形，1 位数与 3 位数切换时不会左右抖动。

<Demo label="边界：零、负数与上限">
    <EfBadge :count="-3" />
    <EfBadge :count="0" />
    <EfBadge :count="1" />
    <EfBadge :count="99" />
    <EfBadge :count="100" />
    <EfBadge :count="1000" :max="999" />
    <EfBadge :count="5" :max="0" />
</Demo>

## 组合：列表里的未读计数

角标与头像、列表行组合时，把计数写进 `label` 而不是让读屏去念角标里的裸数字；下面这一行会随按钮变化，`label` 也跟着变。

<Demo label="动态计数与完整读屏说明">
    <div style="display: flex; align-items: center; gap: 16px;">
        <EfBadge
            :count="unread"
            :label="unread > 0 ? unread + ' 条未读' : '没有未读'"
        >
            <EfAvatar
                name="林澈"
                alt=""
                size="lg"
                status="online"
                status-label="在线"
            />
        </EfBadge>
        <EfButtonGroup gap="sm">
            <EfButton
                size="sm"
                variant="light"
                @click="unread = Math.min(120, unread + 10)"
            >
                加 10 条
            </EfButton>
            <EfButton
                size="sm"
                variant="light"
                @click="unread = 0"
            >
                全部已读
            </EfButton>
        </EfButtonGroup>
    </div>
</Demo>

计数归零后角标自动消失，不需要额外的 `v-if`。

## 用法

```vue
<template>
    <!-- 数字角标：默认 99 封顶 -->
    <EfBadge :count="12" label="12 条未读">
        <EfIconButton aria-label="消息">
            <Bell />
        </EfIconButton>
    </EfBadge>

    <!-- 点状角标：没有数量 -->
    <EfBadge dot label="有新版本">
        <EfButton variant="light">更新日志</EfButton>
    </EfBadge>

    <!-- 单独显示，不依附元素 -->
    <EfBadge :count="3" />
</template>
```

## API

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `count` | `number` | `undefined` | 数量；`0` 与负数默认不显示 |
| `max` | `number` | `99` | 超过后显示为 `max+` |
| `showZero` | `boolean` | `false` | `count` 为 0 时是否仍然显示 |
| `dot` | `boolean` | `false` | 不带数字的橙色菱形；优先于数字 |
| `label` | `string` | `undefined` | 读屏说明，如"12 条未读"；提供后角标数字对读屏隐藏，改由这段文字播报 |
| `position` | `"top-right" \| "top-left" \| "bottom-right" \| "bottom-left"` | `"top-right"` | 相对宿主元素的位置；没有默认插槽时无影响 |

### Slots

| 插槽 | 说明 |
| --- | --- |
| `default` | 被标记的元素；不传时角标单独显示 |

### Emits

无。

## 状态与交互

| 状态 | 表现 |
| --- | --- |
| 默认 | 角标只是静态图形，不可聚焦、不可点击，也没有 hover / active / focus 样式 |
| 附着 | `position: absolute` + `translate(±50%, ±50%)`，`pointer-events: none`，不改变宿主的可点击区域 |
| 计数变化 | 不播放动画，直接换成新数字；宽度变化由等宽数字与最小宽度吸收 |
| 计数归零 | 整个 `indicator` 不渲染，宿主元素不位移 |

键盘：角标不进入 Tab 顺序，没有按键行为；需要打开列表时操作的是被它标记的那个按钮。

## 无障碍

- 角标是宿主元素之外的装饰性数字，**不应**单独承担唯一信息；给 `label`（"12 条未读"）后，数字本身 `aria-hidden`，由视觉隐藏的说明文字播报，读屏听到的是完整句子而不是一个孤零零的数字。
- `dot` 永远 `aria-hidden`，所以点状角标**必须**配 `label`，否则它对读屏完全不存在。
- 不要用角标表达错误或危险：橙色 `--color-notice` 在体系里只表示"有提醒"，危险语义请用 `EfAlert tone="danger"` 或 `EfButton variant="danger"`。

## 设计说明

- **几何**：数字块最小 18px 宽、18px 高（`min-width: 1.125rem`、`height: 1.125rem`），左右 4px 内边距，无圆角——与页面里的直角语言一致；点状是 8px × 8px 的正方形旋转 45° 得到的菱形。
- **数字排版**：字体 `--font-tech`、字号 `--text-xs`、字重 700、`font-variant-numeric: tabular-nums`，位数变化时不抖。
- **配色**：底色 `--color-notice`（橙），字色 `--color-neutral-900`，对比度足够；不提供别的色调，提醒就这一种颜色。
- **层级**：附着时 `z-index: var(--z-float)`，压在宿主内容之上但不拦截指针。
- **形状规则**：直角数字块与菱形点对应「直角、切角属于信息与行动」；提醒语义只用橙色，不扩展色调。

## 相关

- [头像 Avatar](/components/avatar)：未读消息压在人像角上是最常见的组合。
- [图标按钮 IconButton](/components/icon-button)：纯图标宿主必须自带 `aria-label`，角标再补数量说明。
- [标签 Tag](/components/tag)：需要带文字的状态（如"进行中""高风险"）用 Tag，角标只负责计数与提醒。
