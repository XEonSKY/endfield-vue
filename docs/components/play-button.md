---
title: 播放按钮 PlayButton
description: 播放钮与播放记号：同一个黄色小方块 + 墨色三角，按钮可点、记号只做标示，三档尺寸
---

<script setup>
import { ref } from "vue";

const plays = ref(0);
</script>

# 播放按钮 PlayButton

面覆盖着的封面用播放钮，已经是一整块链接的卡片用播放记号。两者是同一个画法：黄色小方块 + 墨色三角。

## 三档尺寸

24 / 32 / 40px，三角占一半。小号的有效点击区用伪元素补到 40px，视觉尺寸不变。

一行里依次是按钮的四档（含禁用）与记号的三个尺寸：按钮可聚焦、可点，记号只是图形。

<Demo label="三档尺寸">
    <EfPlayButton
        size="sm"
        aria-label="播放预告片"
    />
    <EfPlayButton aria-label="播放正片" />
    <EfPlayButton
        size="lg"
        aria-label="播放大屏影像"
    />
    <EfPlayButton
        size="lg"
        disabled
        aria-label="播放（暂不可用）"
    />
    <EfPlayMark size="sm" />
    <EfPlayMark />
    <EfPlayMark size="lg" />
</Demo>

## 压在封面上

播放钮自己不带定位，放在封面的哪个角由外层决定。悬停或按下时三角向右让 2px。

把鼠标移到左下角的播放钮上，或按 `Tab` 聚焦它：三角右移 2px，方块底色在按下时深一档。

<Demo label="压在封面上">
    <div class="demo-cover">
        <svg
            class="demo-cover__image"
            viewBox="0 0 16 9"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
        >
            <rect
                width="16"
                height="9"
                fill="var(--ef-surface-sunken)"
            />
            <path
                d="M0 9L16 0M4 9V5h6V2"
                fill="none"
                stroke="var(--ef-line-strong)"
                stroke-width="0.15"
            />
        </svg>
        <EfPlayButton
            class="demo-cover__button"
            size="lg"
            aria-label="播放现场影像"
        />
    </div>
</Demo>

## 点击与禁用

不传 `href` 时它就是原生 `<button>`，点击交给 `@click`；禁用时原生 `disabled` 拦住点击，样式换到禁用色。

<Demo label="点击与禁用">
    <div style="display: flex; align-items: center; gap: 16px;">
        <EfPlayButton
            size="lg"
            aria-label="播放演示片段"
            @click="plays += 1"
        />
        <span style="font-size: 12px; color: var(--ef-ink-secondary);">
            已播放 {{ plays }} 次
        </span>
        <EfPlayButton
            disabled
            aria-label="暂不可播放"
        />
    </div>
</Demo>

## 与媒体卡组合

整卡已经是链接时用记号（避免链接里套按钮）；封面要自己打开播放器时用按钮。下面两张卡用的是同一条规则。

<Demo label="按钮与记号的选择">
    <div style="display: flex; gap: 24px; flex-wrap: wrap;">
        <div style="width: 240px;">
            <EfMediaCard
                title="现场影像"
                category="影像"
                date="10.08"
                video
            >
                <div class="demo-cover__plate" />
            </EfMediaCard>
        </div>
        <div style="position: relative; width: 240px; aspect-ratio: 16 / 9; overflow: clip; background: var(--ef-surface-sunken); border-radius: var(--radius-md);">
            <EfPlayButton
                size="lg"
                aria-label="播放现场影像"
                style="position: absolute; bottom: 12px; left: 12px;"
            />
        </div>
    </div>
</Demo>

## 用法

```vue
<script setup lang="ts">
import { EfMediaCard, EfPlayButton, EfPlayMark } from "endfield-vue";
</script>

<template>
    <!-- 封面自己会打开播放器：用按钮 -->
    <div class="cover">
        <img
            src="/video/cover.jpg"
            alt=""
        />
        <EfPlayButton
            size="lg"
            aria-label="播放现场影像"
            @click="play"
        />
    </div>

    <!-- 整张卡已经是一个链接：用记号 -->
    <EfMediaCard
        title="现场影像"
        video
        href="/video/2041"
    >
        <img
            src="/video/cover.jpg"
            alt=""
        />
    </EfMediaCard>

    <!-- 记号也可以单独摆在别的画面上 -->
    <EfPlayMark size="sm" />
</template>
```

## API

### EfPlayButton Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `ariaLabel` | `string` | `"播放"` | 可访问名称；一页有好几个时写明播的是什么 |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | 24 / 32 / 40px |
| `disabled` | `boolean` | `false` | 禁用 |
| `type` | `"button" \| "submit" \| "reset"` | `"button"` | 原生按钮类型 |

### EfPlayButton Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `click` | `event: MouseEvent` | 点击；禁用时不触发 |

### EfPlayButton Slots

没有插槽：三角由组件画。

### EfPlayMark Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | 24 / 32 / 40px |

### EfPlayMark Slots

没有插槽；整个记号对读屏隐藏，含义由旁边的标题承担。

## 尺寸对照

| `size` | 方块 | 三角 | 有效点击区 | 适合 |
| --- | --- | --- | --- | --- |
| `sm` | 24px | 12px | 40px（伪元素外扩 8px） | 小缩略图、列表行内 |
| `md` | 32px | 16px | 32px | 默认；卡片封面 |
| `lg` | 40px | 20px | 40px | 大图、首屏视频 |

`sm` 的视觉尺寸小于触屏建议的 40px，所以点击区用伪元素补到 40px；不要把两个小号按钮挨着放，点击区会重叠。

## 状态与交互

| 状态 | 表现 |
| --- | --- |
| 默认 | `--ef-action` 底 + `--ef-on-action` 三角，圆角 `--radius-xs` |
| 悬停（按钮） | 三角右移 2px，300ms；底色不变 |
| 按下 | 底色换 `--ef-action-pressed`，三角同样右移 |
| 焦点-可见 | `2px var(--ef-focus)`，`offset: 2px`，画在方块外 |
| 禁用 | `--ef-disabled` 底 + `--ef-on-disabled` 三角，`not-allowed`，悬停不右移 |
| 记号 | 没有交互状态，`aria-hidden="true"`，不进入 `Tab` 序列 |

## 键盘与无障碍

- 按钮：`Tab` 聚焦，`Enter` / `Space` 触发；`aria-label` 是唯一名称来源，一页有多个时必须写明播的是什么。
- 模板里写 `aria-label` 会按驼峰映射到 `ariaLabel`，两种写法等价；组件内部只认这一个名称。
- 记号对读屏隐藏；它的含义由旁边的标题或卡片承担（媒体卡的 `video` 会补一句"视频："）。
- 按钮是纯图标，**不要**省略名称；禁用时也保留名称，读屏需要知道这里有一个"暂不可播放"的按钮。

## 设计说明

- **有意不随主题翻转。** 它压在图片上，亮暗两套主题下取值相同；黄色压在浅色图上边界不清楚时，认它靠的是里面的墨色三角。
- **记号与按钮同形。** 记号不是按钮、对读屏隐藏；整卡已经是一个链接时用它，避免链接里套按钮。
- **小号的点击区。** 24px 小于触屏建议的 40px，用伪元素向外补齐；视觉尺寸仍是 24px。
- **高对比模式。** 底色会被系统换掉，补一圈 `ButtonText` 的线保住按钮边界。
- **几何。** 24 / 32 / 40px 见方，三角占一半；圆角 `--radius-xs`（2px）；`sm` 的伪元素点击区外扩 8px。
- **动效。** 三角用 `translate` 右移 2px，`--duration-base`（300ms）+ `--ease-standard`；没有缩放与淡入。
- **令牌。** 底色 `--ef-action`、三角 `--ef-on-action`；按下 `--ef-action-pressed`；禁用 `--ef-disabled` / `--ef-on-disabled`；有意不随主题翻转。

## 相关

- [媒体卡](/components/media-card)：整卡可点时用 `video` 记号，不要在里面再放播放钮。
- [轮播](/components/carousel)：一叠封面需要翻页时交给轮播，播放钮只负责"播当前这张"。
- [图片查看器](/components/image-viewer)：点开大图后用查看器，播放钮留给真正的视频。

<style scoped>
.demo-cover__plate {
    width: 100%;
    height: 100%;
    background:
        repeating-linear-gradient(-45deg, color-mix(in srgb, var(--ef-ink) 6%, transparent) 0 6px, transparent 6px 12px),
        var(--ef-surface-sunken);
}

.demo-cover {
    position: relative;
    width: 320px;
    max-width: 100%;
    aspect-ratio: 16 / 9;
    overflow: clip;
    background-color: var(--ef-surface-sunken);
    border-radius: var(--radius-md);
}

.demo-cover__image {
    display: block;
    width: 100%;
    height: 100%;
}

.demo-cover__button {
    position: absolute;
    bottom: 12px;
    left: 12px;
}
</style>
