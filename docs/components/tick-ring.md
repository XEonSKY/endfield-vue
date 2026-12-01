---
title: 刻度环 TickRing
description: 细内环、一圈刻度与两段不对称粗弧，围住一个主体；纯装饰，不承载数据，颜色继承文字。
---

# 刻度环 TickRing

细内环 + 一圈刻度 + 两段不对称的粗弧，围住一个主体（模型、头像、地图焦点）。纯装饰，不承载数据。

## 围住内容

刻度数、直径都可以调；中间的主体由默认插槽给，尺寸由内容自己决定，圆环只负责围住它。

<Demo label="240px / 40 根刻度">
    <EfTickRing>
        <div class="tr-center">
            <p class="tr-center__value">
                72%
            </p>
            <p class="tr-center__label">
                SIGNAL
            </p>
        </div>
    </EfTickRing>
    <EfTickRing
        :size="140"
        :ticks="24"
    >
        <div class="tr-center">
            <p class="tr-center__value tr-center__value--sm">
                3.4
            </p>
        </div>
    </EfTickRing>
</Demo>

## 缓慢旋转

`spin` 让整圈 60 秒转一圈——刻度多、转得慢，才像仪表而不是加载圈。系统开启"减少动态效果"时自动停下。

<Demo label="旋转：深色画面">
    <div class="tr-dark" data-theme="dark">
        <EfTickRing
            :size="180"
            :ticks="48"
            spin
        >
            <div class="tr-center">
                <p class="tr-center__label">
                    SCANNING
                </p>
            </div>
        </EfTickRing>
    </div>
</Demo>

## 围住头像

中间放图片或图标时，把主体尺寸控制在直径的 55% 左右，留出内环与刻度之间的呼吸；图片写好 `alt`，圆环本身对读屏隐藏。

<Demo label="围住头像与图标">
    <div style="display: flex; flex-wrap: wrap; gap: 24px; align-items: center;">
        <EfTickRing
            :size="160"
            :ticks="32"
        >
            <div class="tr-avatar">
                EF
            </div>
        </EfTickRing>
        <EfTickRing
            :size="120"
            :ticks="20"
        >
            <div class="tr-avatar tr-avatar--icon">
                <Crosshair />
            </div>
        </EfTickRing>
    </div>
</Demo>

## 直径按容器走

`size` 接受任意 CSS 长度：传 `"100%"` 或 `"12rem"` 时宽度跟容器走，高度由 `aspect-ratio: 1` 自动保持正方。下面这块容器宽 280px，环随它缩放。

<Demo label="百分比直径">
    <div style="width: 280px; max-width: 100%; padding: 16px; border: 1px solid var(--ef-line);">
        <EfTickRing
            size="100%"
            :ticks="36"
        >
            <div class="tr-center">
                <p class="tr-center__value tr-center__value--sm">
                    280
                </p>
                <p class="tr-center__label">
                    WIDTH
                </p>
            </div>
        </EfTickRing>
    </div>
</Demo>

## 用法

```vue
<script setup lang="ts">
import { EfTickRing } from "endfield-vue";
</script>

<template>
    <EfTickRing
        :size="240"
        :ticks="40"
    >
        <img
            src="/avatar.webp"
            alt="干员头像"
            width="160"
            height="160"
        >
    </EfTickRing>
</template>
```

## API

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| size | `number \| string` | `240` | 直径：数字按像素；也可以传 `"100%"` 这类长度，高度跟着宽度走 |
| ticks | `number` | `40` | 外圈刻度根数，至少 1（小数会四舍五入） |
| spin | `boolean` | `false` | 整体缓慢匀速旋转，60 秒一圈 |

### Emits

无。

### Slots

| 插槽 | 说明 |
| --- | --- |
| default | 被圆环围住的主体，居中；不传时只有圆环 |

`class` 与 `style` 落在最外层容器上；需要跟外部布局对齐时，优先用 `size` 传长度，不要另外写 `width`。

## 状态与交互

| 状态 | 表现 |
| --- | --- |
| 默认 | 静态圆环：内环 35% 不透明、刻度 50%、两段粗弧 55% |
| spin | 整圈 60s 匀速旋转；刻度越少转得越明显，太多会糊成一片 |
| 减少动态效果 | 停止旋转，保持静态刻度 |
| 颜色 | 全部 `currentColor`，跟随外层字色；深色画面给外层 `data-theme="dark"` |
| 尺寸变化 | 用 `aspect-ratio: 1` 保持正方，SVG 按 `viewBox` 等比缩放，刻度线性随之缩放 |
| 交互 | 无：不 hover、不聚焦、不点击、不接受键盘 |

刻度环不是进度条：两段弧的位置与长度固定，不会随数值变化。要表达进度请用 `EfProgressRing`。

## 无障碍

- 整个 SVG 是 `aria-hidden="true"`，并带 `focusable="false"`，不会进入 Tab 顺序，也不会被读成一张图。
- 中间的主体按自己的语义读屏：放头像是图片的 `alt`，放文字就是普通文本，不要给圆环补 `aria-label`。
- 圆环表达的"扫描中 / 在线"等状态必须由旁边的文字或 `aria-live` 区域说清楚，不能只靠转不转、刻度多少。
- 旋转是装饰性动效，不携带信息，所以"减少动态效果"下直接停住，不需要替代方案。

## 设计说明

- **几何**：SVG 的 240 网格：内环半径 96、35% 不透明；刻度环半径 114、线宽 8，用 `pathLength` 把周长归一化成"每根 10 个单位"，短线 1.5、间隔 8.5；两段粗弧线宽 5、55% 不透明。
- **不对称**：两段弧一长一短、摆放不对称：等长对称的两段会被看成加载指示。表示进度请用 `EfProgressRing`。
- **颜色**：全部继承 `currentColor`，取 `--ef-ink`。压在深色画面上时给外层加 `data-theme="dark"`，不要手写颜色。
- **尺寸**：容器 `inline-grid` + `place-items: center` + `aspect-ratio: 1`，主体自然居中；`size` 只设宽度，高度由比例算。
- **动效**：60s/圈、`linear`；慢到不容易被注意到，才不会抢走中间内容的注意力。
- **刻度算法**：240 网格上按 `pathLength` 归一化，每根刻度等长；两段弧一长一短、不对称摆放。

## 相关

- [进度 Progress](/components/progress)：真需要表达百分比时用 `EfProgress` 或 `EfProgressRing`，刻度环不承载数据。
- [头像 Avatar](/components/avatar)：圆环最常围住的主体，尺寸与裁切由 Avatar 自己管。
- [统计值 Stat](/components/stat)：数值加趋势的组合，不需要圆环时用 Stat 更直接。

<style scoped>
.tr-center {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 4px;
    text-align: center;
}

.tr-center__value {
    margin: 0;
    color: var(--ef-ink);
    font-family: var(--font-tech);
    font-size: var(--text-3xl);
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    line-height: 1;
}

.tr-center__value--sm {
    font-size: var(--text-xl);
}

.tr-center__label {
    margin: 0;
    color: var(--ef-ink-tertiary);
    font-family: var(--font-tech);
    font-size: var(--text-micro);
    letter-spacing: var(--tracking-label);
}

.tr-dark {
    display: inline-flex;
    padding: 16px;
    background-color: var(--ef-surface-inverse);
}

.tr-avatar {
    display: flex;
    width: 88px;
    height: 88px;
    align-items: center;
    justify-content: center;
    color: var(--ef-ink-inverse);
    font-family: var(--font-tech);
    font-size: var(--text-2xl);
    font-weight: 700;
    background-color: var(--ef-surface-inverse);
}

.tr-avatar--icon {
    width: 64px;
    height: 64px;
    color: var(--ef-ink);
    background-color: var(--ef-surface-muted);
}
</style>
