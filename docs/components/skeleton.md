---
title: 骨架 Skeleton
description: 内容未到时的占位色块：多行文字、矩形与圆形，可轻微脉动，对读屏隐藏，由外层 aria-busy 表达加载状态。
---

# 骨架 Skeleton

内容未到时的占位：只画大块、不画细节。整块区域加载中时给外层加 `aria-busy="true"`，骨架自身对读屏隐藏。

## 文本段落

`lines` 控制行数，多于一行时最后一行短一截，看起来更像自然段落。行高是 `0.9em` 加 `0.6em` 间距，所以给容器一个 `font-size` 就能让骨架和正文对得上。

<Demo label="文本段落">
    <div style="display: grid; gap: 24px; width: 100%; max-width: 560px;">
        <EfSkeleton
            variant="text"
            :lines="2"
            style="font-size: 14px;"
        />
        <EfSkeleton
            variant="text"
            :lines="4"
            style="font-size: 16px;"
        />
    </div>
</Demo>

## 矩形与圆形

矩形配合 `style` 给定尺寸，用来占卡片、图片、图表的位置；圆形用于头像与图标。

<Demo label="矩形与圆形">
    <div style="display: flex; gap: 16px; align-items: center; width: 100%;">
        <EfSkeleton variant="circle" />
        <div style="flex: 1; display: grid; gap: 10px;">
            <EfSkeleton style="height: 16px; width: 40%;" />
            <EfSkeleton
                variant="text"
                :lines="2"
            />
        </div>
    </div>
</Demo>

## 脉动与加载卡片

`pulse` 是很轻的明度往返（2s 一轮）；默认静止，避免满屏都在闪。

<Demo label="脉动：卡片加载">
    <div style="display: grid; gap: 12px; width: 100%; max-width: 360px;">
        <EfSkeleton
            variant="block"
            pulse
            style="height: 120px;"
        />
        <EfSkeleton
            variant="text"
            :lines="3"
            pulse
        />
    </div>
</Demo>

## 组合成列表项

把圆形、文字、尾部矩形拼成一条，加载完成后的版式与真实列表一致，内容到达时不会跳一下。下面三条共用同一套尺寸。

<Demo label="列表项骨架">
    <div style="display: grid; gap: 20px; width: 100%; max-width: 480px;">
        <div
            v-for="index in 3"
            :key="index"
            style="display: flex; align-items: center; gap: 12px;"
        >
            <EfSkeleton
                variant="circle"
                style="width: 32px; height: 32px;"
            />
            <div style="flex: 1; display: grid; gap: 8px;">
                <EfSkeleton style="height: 12px; width: 45%;" />
                <EfSkeleton style="height: 10px; width: 70%;" />
            </div>
            <EfSkeleton style="width: 56px; height: 24px;" />
        </div>
    </div>
</Demo>

## 行数与尺寸

`lines="1"` 就是一行文字占位，适合标题与表格单元格；矩形没有尺寸属性，宽高一律由 `style` 或 class 给，默认 `100% × 4rem`。

<Demo label="单行与自定义尺寸">
    <div style="display: grid; gap: 16px; width: 100%; max-width: 420px;">
        <EfSkeleton
            variant="text"
            :lines="1"
            style="font-size: 20px;"
        />
        <EfSkeleton style="height: 8px; width: 100%;" />
        <EfSkeleton
            variant="circle"
            style="width: 48px; height: 48px;"
        />
        <EfSkeleton
            variant="text"
            :lines="5"
            style="font-size: 13px;"
        />
    </div>
</Demo>

## 用法

```vue
<script setup lang="ts">
import { EfSkeleton } from "endfield-vue";
</script>

<template>
    <section
        aria-busy="true"
        aria-label="配装方案加载中"
    >
        <div class="row">
            <EfSkeleton variant="circle" />
            <EfSkeleton
                variant="text"
                :lines="2"
            />
        </div>
        <EfSkeleton
            variant="block"
            pulse
            style="height: 160px;"
        />
    </section>
</template>
```

## API

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| variant | `"block" \| "rect" \| "text" \| "circle"` | `"block"` | 矩形色块 / 多行文字 / 圆形头像；`"rect"` 是旧别名，等价于 `"block"` |
| lines | `number` | `3` | `text` 的行数，至少 1；最后一行宽 60% |
| pulse | `boolean` | `false` | 很轻的明度往返，2s 一轮 |

### Emits

无。

### Slots

无。

`class` 与 `style` 落在根元素上；组件 `inheritAttrs` 默认为真，所以自定义事件属性与 `data-*` 也会透传。

## 状态与交互

| 状态 | 表现 |
| --- | --- |
| 默认 | 静止的 `--ef-surface-muted` 色块 |
| pulse | 明度在 2s 内往返，缓动 `--ease-emphasis` |
| 减少动态效果 | 系统开启 `prefers-reduced-motion` 时停止脉动，只留静态色块 |
| 高对比模式 | 底色被系统换掉，改画 1px `GrayText` 内描边，仍能看出"这里有东西但还没到" |
| 加载完成 | 组件自己不知道何时结束，由使用方用 `v-if` 换成真实内容 |

骨架不可聚焦、不可点击，也没有 hover / active / disabled 状态——它只是占位，任何交互都应该落在外层容器或真实控件上。

## 无障碍

- 根元素固定 `aria-hidden="true"`，读屏完全跳过；不要往里面塞有意义的文字。
- "正在加载"由外层区域的 `aria-busy="true"` 表达，并给这块区域一个有意义的名称（`aria-label` 或可见标题）。
- 加载完成后记得把 `aria-busy` 改回 `false`；如果加载会改变页面结构，用 `aria-live="polite"` 的区域播报结果。
- 视觉上要能看出"还在等"：静态骨架没有动画，靠色块形状本身表达，不要只靠脉动。

## 设计说明

- **只画大块**：骨架不模拟每一行字、每一个按钮，细节越多越像"假内容"。
- **尺寸交给使用方**：矩形默认 `100% × 4rem`，用 `style` 或 class 给定真实占位尺寸，避免加载完成后版式跳动；圆形默认 40px，也可以覆写。
- **几何**：圆角为 0，与整体直角语言一致；文字行 `0.9em` 高、行距 `0.6em`，最后一行 60% 宽，模拟段落收尾。
- **动效**：只做明度往返，不做位移与缩放；2s 一轮，比常见的 1.5s 更慢，降低"整页在闪"的压迫感。
- **令牌**：`--ef-surface-muted`、`--ease-emphasis`；高对比模式下用系统色 `GrayText`。
- **兜底**：`forced-colors` 下改用系统色，`prefers-reduced-motion` 下停掉明度往返。

## 相关

- [加载指示 Spinner](/components/spinner)：行内的小等待，放在按钮或文字旁；整块内容用骨架。
- [加载页 Loader](/components/loader)：整页等待、还不知道要画什么版式时用它。
- [空状态 EmptyState](/components/empty-state)：加载已经结束、但结果确实是空的时候，换成空状态而不是继续骨架。
