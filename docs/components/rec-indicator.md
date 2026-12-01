---
title: 录制指示 RecIndicator
description: 一个红点加方括号里的 REC/LIVE：只在确有「进行中」语义时使用的实时指示，支持常亮。
---

# 录制指示 RecIndicator

一个红点 + `[ REC ]`。只在确有"进行中"语义时用：正在录制、直播中、实时数据。红色在这套语言里属于危险与紧急，不要拿它当氛围装饰。

## 基础

红点硬切明灭，方括号与文字跟主题走。

两个默认形态：左边是 `REC`，右边把 `label` 换成 `LIVE`；红点每秒亮灭一次，方括号是纯装饰。

<Demo label="录制与直播">
    <EfRecIndicator />
    <EfRecIndicator label="LIVE" />
</Demo>

## 常亮与自定义文字

`:blink="false"` 让红点常亮，适合截图、录屏或无动态效果的环境。

两个都是一直亮着：系统开启「减少动态效果」时，即使不传 `blink=false` 也会自动常亮。

<Demo label="常亮">
    <EfRecIndicator :blink="false" />
    <EfRecIndicator
        label="LIVE"
        :blink="false"
    />
</Demo>

## 放在状态条里

和状态字、时间码并排时，它负责「正在发生」，其余信息负责「发生了什么」。

这一段左边 2px 竖线、浅底、技术字体，都是使用方自己的排版；组件只负责红点与方括号。

<Demo label="状态条">
    <div style="display: inline-flex; align-items: center; gap: 12px; padding: 8px 12px; background: var(--ef-surface-sunken); border-left: 2px solid var(--ef-line-strong);">
        <EfRecIndicator label="REC" />
        <span style="font-family: var(--font-tech); font-size: 12px; color: var(--ef-ink-secondary);">00:42:17</span>
        <span style="font-size: 12px; color: var(--ef-ink-tertiary);">荒原站 · 东侧观测点</span>
    </div>
</Demo>

## 大小写与空标签

整块文字会转成大写，`label="live"` 显示为 `LIVE`；中文不受影响。`label` 传空串时只剩一对空方括号，一般不该这么用。

<Demo label="大小写与空标签">
    <div style="display: flex; flex-direction: column; gap: 12px; align-items: flex-start;">
        <EfRecIndicator label="live" />
        <EfRecIndicator label="实时" />
        <EfRecIndicator label="" />
    </div>
</Demo>

## 与其他标签并排

它只是一个指示，不承担排版：和状态标签、时间码并排时，外边距与分割线都由使用方给。

<Demo label="与状态标签并排">
    <div style="display: flex; align-items: center; gap: 10px;">
        <EfRecIndicator label="REC" />
        <EfTag
            variant="outline"
            size="sm"
        >
            东侧观测点
        </EfTag>
        <span style="font-family: var(--font-tech); font-size: 12px; color: var(--ef-ink-secondary);">
            00:42:17
        </span>
    </div>
</Demo>

## 用法

```vue
<script setup lang="ts">
import { EfRecIndicator } from "endfield-vue";
</script>

<template>
    <!-- 正在录制 -->
    <EfRecIndicator />

    <!-- 直播中，红点常亮 -->
    <EfRecIndicator
        label="LIVE"
        :blink="false"
    />
</template>
```

## API

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `label` | `string` | `"REC"` | 方括号里的字，直播、实时数据可写 `LIVE` |
| `blink` | `boolean` | `true` | 红点硬切明灭；关掉后常亮 |

### Emits

无。

### Slots

无。

## 状态与交互

| 状态 | 表现 |
| --- | --- |
| 默认（`blink`） | 红点 1s 一次、`step-end` 硬切明灭；文字与方括号不动 |
| `blink=false` | 红点常亮 |
| 减少动态效果 | 红点常亮，动画不播 |
| 悬停 / 按下 / 焦点 | 没有：它不可交互，也不进入 `Tab` 序列 |
| 禁用 | 没有禁用态；不再「进行中」时应直接移除它 |

## 无障碍

- 根节点是一个 `<span>`，没有 `role`；方括号与红点都是 `aria-hidden="true"`，读屏只读到 `label` 的文字。
- 由于读屏只听到 `REC` / `LIVE`，含义必须由上下文补齐（如「正在录制」）。需要完整句子时，在组件旁放可读文字或给包裹元素 `aria-label`。
- 红色是语义色（危险 / 紧急），不要拿它做氛围装饰；页面上同时存在错误提示时，注意两者不要混淆。
- 高对比模式下红点改用 `CanvasText`，保证点仍然可见。

## 设计说明

- **红点是角色色**：用 `--color-alert` 的实心圆，有意不随主题翻转——录制中的红在任何底色上都是红。
- **硬切明灭**：`step-end` 让红点像真实的录制灯那样开关，而不是呼吸式渐隐。
- **方括号是母题**：与 HUD 里的括号标题、分节记号同源，纯装饰，对读屏隐藏。
- **减少动态效果**：系统开启"减少动态效果"时红点常亮。
- **文字大小写**：整块 `text-transform: uppercase`，`label` 传小写也会显示为大写。
- **几何。** 红点 8px，右侧额外留 2px；方括号与文字用 `--text-xs`；整块行高 1，与 12px 的时间码并排时对齐基线上缘。
- **动效。** 明灭周期 1s、`step-end`，没有渐变；减少动态效果时停住。
- **令牌。** 红点 `--color-alert`，有意不随主题翻转；方括号 `--ef-ink-tertiary`、文字 `--ef-ink`，字体 `--font-tech`。

## 相关

- [标签](/components/tag)：并排的归档信息用它，`RecIndicator` 只表示「正在发生」。
- [倒计时](/components/countdown)：同样是时间语义，倒计时负责剩余量，它负责状态。
- [徽标](/components/badge)：需要一个小圆点计数或状态角标时用徽标，不要复用红点。
