---
title: 进度 Progress
description: 灰轨 + 信号黄填充的线性与环形进度；支持分段、不确定进度、自定义最大值与读数插槽。
---

# 进度 Progress

表示"完成了多少"：灰轨 + 信号黄填充。不确定总量的等待用它或 `EfSpinner`，整块内容未到用 `EfSkeleton`。

## 线性进度

不传 `value` 即不确定进度：一段色块在轨道上往返。

四行分别覆盖 0、45、100 与细条：0 不画填充，100 铺满轨道，右侧读数随 `show-value` 出现。

<Demo label="取值">
    <div style="display: grid; gap: 16px; width: 100%; max-width: 520px;">
        <EfProgress
            :value="0"
            show-value
        />
        <EfProgress
            :value="45"
            show-value
        />
        <EfProgress
            :value="100"
            show-value
        />
        <EfProgress
            :value="62"
            size="sm"
        />
    </div>
</Demo>

## 分段进度

步骤数明确时把轨道切成等长小段，`value` 是已完成的段数；右侧读数变成 `3 / 6`。

下面 6 段、已完成 4 段：段与段之间留 4px，已完成的段用行动色，读屏读的是「4 / 6」而不是百分比。

<Demo label="分段">
    <div style="width: 100%; max-width: 520px;">
        <EfProgress
            :value="4"
            :segments="6"
            show-value
        />
    </div>
</Demo>

## 不确定进度

不知道总进度时不要伪造百分比。

这一段色块在轨道上往返，没有 `aria-valuenow`；系统开启「减少动态效果」时它会停在中段，不会被误读成某个固定进度。

<Demo label="不确定">
    <div style="width: 100%; max-width: 520px;">
        <EfProgress />
    </div>
</Demo>

## 环形进度

环形用于紧凑的位置，或围住一个数值、图标。弧从 12 点方向顺时针增长；不确定时一段弧匀速旋转。

四个环分别是：带读数的 68%、无读数的 32%、不确定态，以及用默认插槽放「✓」的 80%。

<Demo label="环形进度">
    <EfProgressRing
        :value="68"
        :size="64"
        show-value
    />
    <EfProgressRing
        :value="32"
        :size="48"
    />
    <EfProgressRing :size="56" />
    <EfProgressRing
        :value="80"
        :size="56"
    >
        <span style="font-family: var(--font-tech); font-size: 12px; font-weight: 700;">✓</span>
    </EfProgressRing>
</Demo>

## 自定义最大值与读数

`max` 不是 100 时，读数与 `aria-valuenow` 都按实际值换算；`#value` 插槽拿到 `value` / `max` / `percent`，可以换成任意写法。

<Demo label="自定义最大值与读数">
    <div style="display: grid; gap: 16px; width: 100%; max-width: 520px;">
        <EfProgress
            :value="3"
            :max="5"
            show-value
        >
            <template #value="{ value, max, percent }">
                {{ value }} / {{ max }}（{{ percent }}%）
            </template>
        </EfProgress>
        <EfProgress
            :value="12"
            :max="20"
            size="sm"
            show-value
        />
    </div>
</Demo>

## 边界：0、满格与越界

`value` 会被夹到 `0..max`：0 不画弧、100% 画满一整圈；超过 `max` 也只画满。环的 `thickness` 缺省是直径的 9%。

<Demo label="环的边界与线宽">
    <EfProgressRing
        :value="0"
        :size="48"
    />
    <EfProgressRing
        :value="100"
        :size="48"
    />
    <EfProgressRing
        :value="180"
        :size="48"
    />
    <EfProgressRing
        :value="64"
        :size="80"
        :thickness="6"
        show-value
    />
</Demo>

## 用法

```vue
<script setup lang="ts">
import { EfProgress, EfProgressRing } from "endfield-vue";
</script>

<template>
    <EfProgress
        :value="4"
        :segments="6"
        show-value
    />

    <EfProgress :value="62" />

    <EfProgressRing
        :value="68"
        :size="64"
        show-value
    />
</template>
```

## API

### Props（EfProgress）

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `value` | `number` | — | 当前值；不传即不确定进度 |
| `max` | `number` | `100`，分段时等于段数 | 最大值 |
| `segments` | `number` | — | 切成多少等长小段 |
| `size` | `"sm" \| "md"` | `"md"` | 4px 细条或 8px 标准条 |
| `showValue` | `boolean` | `false` | 右侧显示数值 |
| `animate` | `boolean` | `false` | 入场时从左侧充填一次 |

### Props（EfProgressRing）

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `value` | `number` | — | 当前值；不传即不确定进度 |
| `max` | `number` | `100` | 最大值 |
| `size` | `number` | `48` | 直径（px） |
| `thickness` | `number` | 直径的 9% | 线宽（px） |
| `showValue` | `boolean` | `false` | 中心显示整数百分比（不带 `%` 号） |

### Emits

无。

### Slots

| 组件 | 插槽 | 说明 |
| --- | --- | --- |
| `EfProgress` | `value` | 自定义右侧读数，作用域参数 `{ value, max, percent }` |
| `EfProgressRing` | `default` | 环形中心内容（图标、头像），优先于数值 |

## 三种进度

| 形态 | 何时用 | 不要用在哪 |
| --- | --- | --- |
| 线性 `EfProgress` | 页面里有一块明确的进度：上传、同步、任务条 | 一秒内就完成的操作，闪一下反而干扰 |
| 分段 `segments` | 步骤数固定、按段完成的流程 | 段数超过 12，段太细不如普通进度 |
| 环形 `EfProgressRing` | 紧凑位置、围住一个数值或图标 | 需要比较多条进度：环之间难对齐 |
| 不确定 | 真的不知道总量、只知道还在进行 | 明明有确切百分比时，不要伪装成不确定 |

整块内容尚未到达（骨架）用 `EfSkeleton`；只表示"正在处理"而不表达比例时用 `EfSpinner`。

## 状态与交互

| 状态 | 表现 |
| --- | --- |
| 数值变化 | 线性填充宽度、环形 `stroke-dashoffset` 过渡 `--duration-base`（300ms） |
| `animate` | 线性进度入场时从 0 充填一次，600ms `--ease-exit`；只在挂载时播 |
| 不确定 | 线性色块 1.2s 匀速往返；环形一段 1/4 弧 1s 匀速旋转 |
| 0% | 不画填充 / 不画弧，轨道仍在，读数为 0% |
| 满格 | 填充铺满、弧闭合成整圈 |
| 越界 | `value` 夹到 `0..max`；`max` 为 0 时按 0 处理 |
| 减少动态效果 | 往返色块停在中段、环换成虚线环；不做旋转与入场 |

## 无障碍

- 两者都是 `role="progressbar"`，输出 `aria-valuemin` / `aria-valuemax` / `aria-valuenow`；必须自己给 `aria-label`（如「同步进度」），否则读屏只有一个数字。
- 分段进度输出 `aria-valuetext="4 / 6"`，读屏不会念成百分比。
- 不确定进度没有 `aria-valuenow`，读屏据此知道"没有确定值"。
- `EfProgress` 把 `class` / `style` 留在外层，其余属性（含 `aria-label`）落到带 `role` 的轨道上；`EfProgressRing` 的 `role` 在根节点，属性直接写在组件上即可。
- 环形中心的数值是可见读数，`show-value` 时不需要再补隐藏文字。

## 设计说明

- **填充是纯色，不描边**：亮色界面上一圈墨色边框显得重；确切数值靠读数或旁边的文字给出。
- **分段是按"段"读的**：把 `value` 传成已完成段数，`aria-valuetext` 同步为 `3 / 6`，读屏不会念成百分比。
- **不确定进度不伪装成某个值**：没有 `aria-valuenow`，减少动态效果时停在中段，避免被看成"进度 40%"。
- **无障碍**：轨道是 `role="progressbar"`，其余属性（如 `aria-label`）直接落在轨道上；高对比模式下轨道留 1px 轮廓、填充改用系统选中色。
- **几何。** 线性轨道 4px（`sm`）/ 8px（`md`），与读数间距 12px，读数最少 4ch；分段间距 4px；环形线宽缺省为直径的 9%，最小 2px，中心字号为直径的 30%。
- **动效。** 数值变化 300ms `--ease-standard`；入场充填与不确定往返见上表；都只动宽度、描边偏移或位移，不改布局。
- **令牌。** 轨道 `--ef-line`、填充 `--ef-action`、读数字色 `--ef-ink` + `--font-tech`；高对比模式下填充改用 `Highlight`。

## 相关

- [加载器](/components/loader)：整页等待时用加载器，进度条只负责一块任务。
- [骨架屏](/components/skeleton)：内容还没到、但知道大概版式时用它，比进度条更稳。
- [统计块](/components/stat)：环形进度围住一个数时，读数的排布可参考统计块。