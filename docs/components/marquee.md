---
title: 跑马灯 Marquee
description: 巨字与过长单行文字的横向滚动：内容复制一份首尾相接，走到 80% 停顿再循环，可悬停或受控暂停。
---

<script setup>
import { ref } from "vue";

const paused = ref(false);
</script>

# 跑马灯 Marquee

巨字与过长单行文字的横向滚动。内容复制一份首尾相接，匀速走完一份后停顿一下再循环。

## 巨字

一程默认 20 秒，内容越长给得越大，速度才不会变快。鼠标悬停或焦点落到里面时暂停；键盘和触屏用户靠外面的按钮。

<Demo label="巨字">
    <div style="display: grid; gap: 16px; width: 100%;">
        <EfMarquee
            :duration="18"
            :paused="paused"
            aria-hidden="true"
            style="font-family: var(--font-display); font-size: var(--text-6xl); font-weight: 700; letter-spacing: -0.04em; line-height: 1;"
        >
            OVER THE FRONTIER / INTO THE FRONT
        </EfMarquee>
        <EfButton
            variant="control"
            size="sm"
            style="justify-self: start;"
            @click="paused = !paused"
        >
            {{ paused ? "继续滚动" : "暂停滚动" }}
        </EfButton>
    </div>
</Demo>

## 只在该动时动

`overflowOnly`：内容放得下就是一行普通的文字，放不下才动起来；容器宽度变了会重新判断。

<Demo label="按需滚动">
    <div style="display: grid; gap: 16px; width: 100%; max-width: 420px;">
        <EfMarquee
            overflow-only
            gap="1.5rem"
            style="font-size: var(--text-base);"
        >
            短句：放得下就静止
        </EfMarquee>
        <EfMarquee
            overflow-only
            gap="1.5rem"
            style="font-size: var(--text-base); white-space: nowrap;"
        >
            这段文字比容器宽，所以它会动起来，并在末尾停顿一下再从头开始。
        </EfMarquee>
    </div>
</Demo>

## 悬停暂停的开关

`pauseOnHover` 默认开：指针停在上面或焦点进入时停住。把它关掉，滚动就不会被读者的手打断——只适合纯装饰、不承载信息的背景字。

<Demo label="不响应悬停">
    <EfMarquee
        :pause-on-hover="false"
        :duration="24"
        aria-hidden="true"
        style="font-family: var(--font-tech); font-size: var(--text-sm); letter-spacing: 0.2em; width: 100%;"
    >
        SECTOR 07 / SIGNAL STABLE / RELAY ONLINE / NO ANOMALY DETECTED
    </EfMarquee>
</Demo>

## 可暂停的普通文字

内容本身是正文时，旁边要给一个能停下来的控件；不要只依赖悬停，键盘与触屏用户摸不到它。

<Demo label="受控暂停">
    <div style="display: grid; gap: 12px; width: 100%;">
        <EfMarquee
            :paused="paused"
            :duration="16"
            gap="2rem"
            style="font-size: var(--text-base); border: 1px solid var(--ef-line); padding: 10px 12px;"
        >
            第七勘察队已抵达北段管廊，正在等待地面站回传校验数据。
        </EfMarquee>
        <EfButton
            variant="control"
            size="sm"
            style="justify-self: start;"
            @click="paused = !paused"
        >
            {{ paused ? "继续滚动" : "暂停滚动" }}
        </EfButton>
    </div>
</Demo>

## 用法

```vue
<template>
    <EfMarquee
        :duration="24"
        gap="2rem"
    >
        <span class="big-word">ENDFIELD</span>
    </EfMarquee>
</template>
```

## API

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `duration` | `number` | `20` | 走完一程的秒数，内容越长给得越大 |
| `gap` | `string` | `"2rem"` | 首尾两份内容之间的间隔，任意 CSS 长度 |
| `pauseOnHover` | `boolean` | `true` | 鼠标悬停或焦点落到里面时暂停 |
| `paused` | `boolean` | `false` | 由使用方控制的暂停 |
| `overflowOnly` | `boolean` | `false` | 只在内容放不下时才动 |

### Emits

无。

### Slots

| 插槽 | 说明 |
| --- | --- |
| `default` | 内容，会被复制一份用于首尾相接 |

## 状态与交互

| 状态 | 表现 |
| --- | --- |
| 默认 | 轨道以 `--marquee-duration` 匀速左移，走到 80% 后停住，80% – 100% 保持，循环 |
| 悬停 / 内部聚焦 | `pauseOnHover` 为真时停住；移开后从原处继续 |
| `paused` | 与悬停同样停住，但仍显示副本，宽度不变 |
| `overflowOnly` | 内容宽度小于等于容器宽时完全静止，不渲染副本 |
| 容器变宽 / 变窄 | `ResizeObserver` 重新量一次，自动在静止与滚动之间切换 |
| 减少动态效果 | 不动、不显示副本，内容静止在起点，放不下的部分被裁掉 |

## 无障碍

- 第二份内容带 `aria-hidden="true"` 与 `inert`，读屏只读到第一份内容、也跳不进副本。
- 纯装饰的巨字要自己加 `aria-hidden="true"`，不要让它成为读屏的噪音。
- 必须提供暂停的办法：键盘和触屏用户摸不到"悬停"，用 `paused` 加一个真实按钮。
- 滚动中的文字不要承载唯一的关键信息（进度、错误）；它们应另有一份静态说明。

## 设计说明

- **要能停下来**：悬停暂停默认开；键盘和触屏用户靠 `paused` 加旁边的按钮。
- **节奏。** 动画关键帧是 `0% → 80%` 平移 `-50%`、`80% → 100%` 保持不动，所以是"走完一程—停顿—接上"，不是无缝匀速。
- **量宽在前。** `overflowOnly` 先假设放得下（静止），挂载后量一次；先静止再动，比先动一下再停住自然。
- **副本对读屏隐藏**：第二份 `aria-hidden` 且 `inert`。
- **减少动态效果**：不动、不显示副本，内容静止在起点，放不下的部分被裁掉。

## 相关

- [镂空字 GhostText](/components/ghost-text)：不动的背景巨字，通常比跑马灯更适合做版面底。
- [滚动提示 ScrollHint](/components/scroll-hint)：提示"还能往这边滚"，与跑马灯不是同一件事。
- [加载页 Loader](/components/loader)：等待时的整页遮罩，动效更克制。

<style scoped>
:deep(.ef-marquee) {
    max-width: 100%;
}
</style>
