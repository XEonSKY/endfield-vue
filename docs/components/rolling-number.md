---
title: 滚动数字 RollingNumber
description: 进入视口时从 0 滚到终值，只滚一次；读屏只读终值，宽度由终值占着，值更新后直接换。
---

<script setup>
import { ref } from "vue";

const amount = ref(1280);
const percent = (value) => `${Math.round(value * 100)}%`;
const withUnit = (value) => `${value.toLocaleString("en-US")} 件`;
</script>

# 滚动数字 RollingNumber

数字从 0 滚到终值，进入视口时滚一次。放进 `EfStat` 的 `value` 里，或者任何"一个需要被一眼看到的数字"的地方。

## 基本用法

默认带千分位，小数位数跟着终值；滚动的那一份对读屏隐藏，终值一直在 DOM 里占着宽度。

三个数字分别覆盖千分位、小数与负数；滚动时位数不变，旁边的单位不会跟着抖。

<Demo label="基本用法">
    <div style="display: flex; flex-wrap: wrap; gap: 32px; align-items: baseline; font-family: var(--font-tech); font-size: var(--text-3xl); font-variant-numeric: tabular-nums;">
        <EfRollingNumber :value="1280" />
        <EfRollingNumber :value="42.5" />
        <EfRollingNumber :value="-320" />
    </div>
</Demo>

## 自定义写法与关闭动效

`format` 每一帧都会被调用；`animate="false"` 直接给终值。一页里不要到处都滚，留给统计块这类数字。

左边把 0.86 写成百分比（每帧调用 `format`），右边关掉动画直接给 1280。

<Demo label="自定义格式与关闭动效">
    <div style="display: flex; flex-wrap: wrap; gap: 32px; align-items: baseline; font-family: var(--font-tech); font-size: var(--text-3xl); font-variant-numeric: tabular-nums;">
        <EfRollingNumber
            :value="0.86"
            :format="percent"
        />
        <EfRollingNumber
            :value="1280"
            :animate="false"
        />
    </div>
</Demo>

## 值更新后不再滚动

入场动画只播一次；`value` 后来变了会直接换成新值。下面的按钮改同一个数，数字不再滚。

<Demo label="值更新">
    <div style="display: flex; align-items: center; gap: 16px; flex-wrap: wrap; font-family: var(--font-tech); font-size: var(--text-3xl); font-variant-numeric: tabular-nums;">
        <EfRollingNumber :value="amount" />
        <EfButton
            size="sm"
            @click="amount += 128"
        >
            +128
        </EfButton>
        <EfButton
            size="sm"
            variant="light"
            @click="amount = 0"
        >
            归零
        </EfButton>
    </div>
</Demo>

## 带单位与静态值

`format` 适合拼单位、百分号或前后缀；`animate="false"` 用于截图、打印或不希望数字移动的场合。

<Demo label="单位与静态值">
    <div style="display: flex; gap: 32px; align-items: baseline; flex-wrap: wrap; font-family: var(--font-tech); font-size: var(--text-2xl);">
        <EfRollingNumber
            :value="amount"
            :format="withUnit"
        />
        <EfRollingNumber
            :value="amount * 1000"
            :animate="false"
            :format="withUnit"
        />
    </div>
</Demo>

## 用法

```vue
<script setup lang="ts">
import { EfRollingNumber, EfStat } from "endfield-vue";
</script>

<template>
    <EfStat
        label="TOTAL"
        unit="件"
        delta="+6%"
    >
        <template #value>
            <EfRollingNumber :value="1280" />
        </template>
    </EfStat>
</template>
```

## API

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `value` | `number` | — | 终值 |
| `format` | `(value: number) => string` | 千分位，小数位跟随终值 | 把数值写成字，滚动过程中每一帧都调用 |
| `animate` | `boolean` | `true` | 进入视口时从 0 滚到终值 |

### Emits / Slots

无。

## 状态与交互

| 状态 | 表现 |
| --- | --- |
| 未进入视口 | 直接显示终值，不占动画 |
| 进入视口 | 从 0 滚到终值，600ms 先快后慢（三次缓出），只播一次 |
| 滚动中 | 终值 `opacity: 0` 但仍占宽度；滚动副本 `aria-hidden` |
| 值更新 | 已播过动画时直接换新值，不再滚；未播过时换终值，等进入视口再滚 |
| 减少动态效果 / 服务端渲染 / 打印 | 直接给终值 |
| 悬停 / 焦点 / 禁用 | 没有：它不可交互，也不进入 `Tab` 序列 |

## 无障碍

- 终值始终在 DOM 里，读屏读到的就是终值；滚动中的那一份 `aria-hidden="true"`。
- 宽度由终值占住，配合 `font-variant-numeric: tabular-nums`，刷新时数字不左右跳。
- 它只格式化数字，不提供单位语义：单位请放在可见文字里（如 `format` 或旁边的 `<span>`），不要只画在背景上。
- 打印时隐藏滚动副本、恢复终值，纸面上不会出现半截数字。

## 设计说明

- **读屏只读终值**：终值一直在 DOM 里，滚的时候只是 `opacity: 0`；滚动的那一份 `aria-hidden`。
- **宽度不跳**：终值占着位置，旁边的单位、增量签不动。
- **不显示错的数**：服务端渲染、打印、"减少动态效果"下都是终值；值后来变了直接换，不再滚。
- **时长**：读 `--duration-slower`（600ms），先快后慢、不带过冲；它是库里唯一用脚本一帧一帧算的动效，所以自己看「减少动态效果」。
- **几何。** 组件本身是 `inline-block`，不改字号、字重与颜色：尺寸完全继承外层，放进 `EfStat` 时由统计块给字号。
- **缓动。** `1 - (1 - p)³`，没有回弹；终值在最后一帧精确落位，不会停在 `1279`。
- **令牌。** 只读 `--duration-slower`，没有自己的颜色；数字字体由外层（通常是 `--font-tech`）决定。

## 相关

- [统计块](/components/stat)：滚动数字最常见的落点是统计块的 `#value` 插槽。
- [倒计时](/components/countdown)：同样是「会变的数字」，倒计时负责递减与归零。
- [迷你图](/components/sparkline)：数字旁边要给出趋势时用它，不要用滚动数字伪装趋势。
