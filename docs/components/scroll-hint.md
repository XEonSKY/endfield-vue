---
title: 滚动提示 ScrollHint
description: 只在确实还能往下滚、并且还没开始滚时出现的下坠提示；纯装饰，滚动即淡出。
---

<script setup>
import { ref } from "vue";

const box = ref(null);
const box2 = ref(null);
const box3 = ref(null);
const box4 = ref(null);
</script>

# 滚动提示 ScrollHint

只在确实还能往下滚、并且还没开始滚的时候出现，滚动开始后淡出。纯装饰，对读屏隐藏。

## 细竖线加光点

默认看整个页面；`target` 可以指定某个滚动容器。位置由使用方定（首屏底部居中或右下）。

下面把 `target` 指向一个 160px 高的框：开头能看到细线与下方的小光点，往下滚一点就淡出，回到顶部又出现。

<Demo label="细竖线与光点">
    <div style="display: flex; flex-direction: column; align-items: center; gap: 12px; width: 100%;">
        <div
            ref="box"
            style="width: 100%; max-width: 420px; height: 160px; overflow: auto; padding: 16px; border: 1px solid var(--ef-line); background: var(--ef-surface-raised);"
        >
            <p style="margin: 0 0 12px;">向下滚动这块区域，提示会淡出；回到顶部又会回来。</p>
            <div style="height: 420px; background: repeating-linear-gradient(-45deg, color-mix(in srgb, var(--ef-ink) 4%, transparent) 0 6px, transparent 6px 12px);" />
        </div>
        <EfScrollHint :target="box" />
    </div>
</Demo>

## 折线箭头

`variant="chevron"` 是一个下坠的折线箭头，窄屏用；`label` 换上方的小字。

箭头是强调色，循环下坠；同样用这个框的滚动位置判断显示。

<Demo label="折线箭头">
    <div style="display: flex; flex-direction: column; align-items: center; gap: 12px; width: 100%;">
        <div
            ref="box2"
            style="width: 100%; max-width: 420px; height: 160px; overflow: auto; padding: 16px; border: 1px solid var(--ef-line); background: var(--ef-surface-raised);"
        >
            <p style="margin: 0 0 12px;">窄屏上箭头比细线看得清。</p>
            <div style="height: 420px;" />
        </div>
        <EfScrollHint
            :target="box2"
            variant="chevron"
            label="下滑"
        />
    </div>
</Demo>

## 内容不够时不出

内容本身没有溢出时 `room` 为 0，提示完全不出现——它只在「确实还能往下滚」时才有意义。

<Demo label="不溢出">
    <div style="display: flex; flex-direction: column; align-items: center; gap: 12px; width: 100%;">
        <div
            ref="box3"
            style="width: 100%; max-width: 420px; height: 160px; overflow: auto; padding: 16px; border: 1px solid var(--ef-line); background: var(--ef-surface-raised);"
        >
            <p style="margin: 0;">只有一行，滚不动，所以下面没有任何提示。</p>
        </div>
        <EfScrollHint :target="box3" />
    </div>
</Demo>

## 调整阈值

`threshold` 同时是「还能滚多少」与「已经滚过多少」的门槛。调大后，轻微滚动不会立刻把它收起。

<Demo label="阈值 48px">
    <div style="display: flex; flex-direction: column; align-items: center; gap: 12px; width: 100%;">
        <div
            ref="box4"
            style="width: 100%; max-width: 420px; height: 160px; overflow: auto; padding: 16px; border: 1px solid var(--ef-line); background: var(--ef-surface-raised);"
        >
            <p style="margin: 0 0 12px;">向下滚动超过 48px，提示才完全收起。</p>
            <div style="height: 420px; background: repeating-linear-gradient(-45deg, color-mix(in srgb, var(--ef-ink) 4%, transparent) 0 6px, transparent 6px 12px);" />
        </div>
        <EfScrollHint
            :target="box4"
            :threshold="48"
            variant="chevron"
            label="继续"
        />
    </div>
</Demo>

## 用法

```vue
<script setup lang="ts">
import { ref } from "vue";
import { EfScrollHint } from "endfield-vue";

const frame = ref<HTMLElement | null>(null);
</script>

<template>
    <div ref="frame" class="scroll-frame">
        <slot />
    </div>
    <EfScrollHint :target="frame" />
</template>
```

## API

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `label` | `string` | `"SCROLL"` | 上方的小字 |
| `variant` | `"line" \| "chevron"` | `"line"` | 细竖线加光点 / 折线箭头 |
| `target` | `HTMLElement \| null` | `null` | 看哪个滚动容器；不传就是整个页面 |
| `threshold` | `number` | `8` | 滚过多少像素算"已经开始滚动" |

### Slots

无。

## 两种画法

| `variant` | 画法 | 适合 |
| --- | --- | --- |
| `line` | 40px 细竖线 + 6px 光点从线上落下 | 桌面、宽屏；安静，不抢内容 |
| `chevron` | 16px 折线箭头循环下坠 | 窄屏、深色大图上；比细线更醒目 |

位置由使用方给：常见是首屏底部居中，或右下角避开主按钮。一个视口里只放一个。

## 状态与交互

| 状态 | 表现 |
| --- | --- |
| 还能滚且未滚动 | `opacity: 1`，光点 / 箭头循环 |
| 内容不够 | 不显示，也不占布局（`opacity: 0`） |
| 滚动超过 `threshold` | 淡出 300ms，不再出现，直到滚回顶部 |
| 剩余不足 `threshold` | 视为到底，提前淡出 |
| `target` 变化 | 解绑旧容器、绑定新容器并立刻重新量测 |
| 悬停 / 焦点 | 没有：`pointer-events: none`，不挡点击、不进 `Tab` |

## 无障碍

- 根节点 `aria-hidden="true"`：它是纯装饰，读屏不读，也不该成为「还有内容」的唯一提示。
- 不能只靠它表达关键操作（如「继续」按钮）：需要可操作的入口时，用真实按钮。
- 减少动态效果时循环动画被全局降级规则压掉，但显示 / 淡出仍然有效。
- 它不监听键盘：用户按空格、方向键滚动时，滚动事件照样会让它淡出。

## 设计说明

- **只在能滚时出现**：内容不够长、滚不动时不显示，避免暗示还有内容。
- **滚动开始就淡出**：它只负责"第一眼"；用户一旦动了就撤。
- **纯装饰**：`aria-hidden="true"` 且 `pointer-events: none`，不挡点击、不进读屏。
- **减少动态效果**：光点与箭头的循环动画由全局降级规则压掉。
- **几何。** 竖线 1px × 40px，光点 6px 骑在线上（向左偏 2.5px）；箭头 16px；小字 `--text-micro`、字距 `--tracking-label`。
- **动效。** 显隐 `opacity` `--duration-base`（300ms）+ `--ease-standard`；光点与箭头 1.6s 循环。
- **令牌。** 小字与线用 `--ef-ink-secondary` / `--ef-line-strong`，光点与箭头 `--ef-accent-ink`。

## 相关

- [滚动区域](/components/scroll-area)：容器自己画滚动条；提示挂在它的 `target` 上。
- [返回顶部](/components/back-to-top)：用户已经滚下去之后，用它在长页面里回到开头。
- [页内目录](/components/toc)：长文档里同时给出"还有多少"的另一种做法。
