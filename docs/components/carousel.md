---
title: 轮播 Carousel
description: 一次看一张的大幅媒体，原生滚动吸附加前后翻页；支持比例、短横 / 圆点、方向键与 Home/End、触摸滑动，自动播放可关闭并会在悬停或聚焦时暂停。
---

<script setup>
import { ref } from "vue";

const slide = ref(0);
</script>

# 轮播 Carousel

一次看一张的大幅媒体，前后翻。轨道是原生横向滚动加滚动吸附，触屏滑动、惯性和吸附都交给浏览器。一组媒体只放一个轮播，不要用它轮播正文。

## 前后翻页

直接在 `EfCarousel` 里放 `EfCarouselSlide`。标题与说明写在幻灯片上，由轮播统一画在媒体下方；不传 `loop` 时，到头的那个翻页钮会禁用。

<Demo label="按钮 + 进度短横">
    <EfCarousel
        label="玩法介绍"
        indicator
        class="demo-carousel"
    >
        <EfCarouselSlide
            title="进入荒原"
            description="从北段管廊出发，沿途回收低温样本。"
        >
            <svg
                class="demo-media"
                viewBox="0 0 16 9"
                preserveAspectRatio="xMidYMid slice"
                role="img"
                aria-label="荒原示意图"
            >
                <rect
                    width="16"
                    height="9"
                    fill="var(--ef-surface-sunken)"
                />
                <path
                    d="M0 9L16 0M3 9V5h5V2"
                    fill="none"
                    stroke="var(--ef-line-strong)"
                    stroke-width="0.15"
                />
                <circle
                    cx="11"
                    cy="6"
                    r="0.8"
                    fill="var(--color-signal)"
                />
            </svg>
        </EfCarouselSlide>
        <EfCarouselSlide
            title="第三检查点"
            description="通过北段管廊后转入地下层，信号会短暂中断。"
        >
            <svg
                class="demo-media"
                viewBox="0 0 16 9"
                preserveAspectRatio="xMidYMid slice"
                role="img"
                aria-label="检查点示意图"
            >
                <rect
                    width="16"
                    height="9"
                    fill="var(--ef-surface-muted)"
                />
                <path
                    d="M0 6h16M6 0v9M10 0v9"
                    fill="none"
                    stroke="var(--ef-line-strong)"
                    stroke-width="0.15"
                />
                <rect
                    x="6.5"
                    y="3.5"
                    width="3"
                    height="2"
                    fill="var(--color-notice)"
                />
            </svg>
        </EfCarouselSlide>
        <EfCarouselSlide
            title="抵达第七区"
            description="转入 02 号冷库，等待签收。"
        >
            <svg
                class="demo-media"
                viewBox="0 0 16 9"
                preserveAspectRatio="xMidYMid slice"
                role="img"
                aria-label="冷库示意图"
            >
                <rect
                    width="16"
                    height="9"
                    fill="var(--ef-surface-sunken)"
                />
                <path
                    d="M2 7h12M4 7V4h8v3"
                    fill="none"
                    stroke="var(--color-data)"
                    stroke-width="0.25"
                />
            </svg>
        </EfCarouselSlide>
    </EfCarousel>
</Demo>

## 圆点与循环

`dots` 换成可点的圆点，`loop` 让两头接上。自动播放默认关闭，需要时再开 `autoplay`：悬停、键盘焦点落在轮播里、或系统要求减少动态效果时都会暂停。间隔小于 1000ms 会按 1000ms 执行，避免变成闪烁。

<Demo label="圆点 + 循环 + 自动播放">
    <EfCarousel
        label="现场影像"
        ratio="4/3"
        dots
        loop
        autoplay
        :interval="4000"
        class="demo-carousel"
    >
        <EfCarouselSlide
            title="装配线"
            description="三号机组的输出稳定在 1.2 MW。"
        >
            <svg
                class="demo-media"
                viewBox="0 0 4 3"
                preserveAspectRatio="xMidYMid slice"
                role="img"
                aria-label="装配线示意图"
            >
                <rect
                    width="4"
                    height="3"
                    fill="var(--ef-surface-muted)"
                />
                <path
                    d="M0 2.2h4M1.2 2.2V1h1.6v1.2"
                    fill="none"
                    stroke="var(--ef-ink)"
                    stroke-width="0.06"
                />
            </svg>
        </EfCarouselSlide>
        <EfCarouselSlide
            title="冷却回路"
            description="回路压力 0.84 MPa，冷却液 62%。"
        >
            <svg
                class="demo-media"
                viewBox="0 0 4 3"
                preserveAspectRatio="xMidYMid slice"
                role="img"
                aria-label="冷却回路示意图"
            >
                <rect
                    width="4"
                    height="3"
                    fill="var(--ef-surface-sunken)"
                />
                <circle
                    cx="2"
                    cy="1.5"
                    r="0.8"
                    fill="none"
                    stroke="var(--ef-info)"
                    stroke-width="0.08"
                />
            </svg>
        </EfCarouselSlide>
        <EfCarouselSlide
            title="遥测终端"
            description="数据每 30 秒回传一次。"
        >
            <svg
                class="demo-media"
                viewBox="0 0 4 3"
                preserveAspectRatio="xMidYMid slice"
                role="img"
                aria-label="遥测终端示意图"
            >
                <rect
                    width="4"
                    height="3"
                    fill="var(--ef-surface-muted)"
                />
                <path
                    d="M1 2.4l0.5-0.8 0.5 0.5 0.5-1 0.5 0.3"
                    fill="none"
                    stroke="var(--color-gain)"
                    stroke-width="0.1"
                />
            </svg>
        </EfCarouselSlide>
    </EfCarousel>
</Demo>

## 受控下标

`v-model:index` 把"现在第几张"交给外部：外部改下标，轨道滚过去；用户滑动或按键，事件再写回。适合和缩略图、目录或外部按钮联动。

<Demo label="受控：外部按钮翻页" column>
    <EfCarousel
        v-model:index="slide"
        label="受控示例"
        indicator
        class="demo-carousel"
    >
        <EfCarouselSlide
            title="第一张"
            description="下标为 0，左侧翻页钮禁用。"
        >
            <div class="demo-slide demo-slide--one" />
        </EfCarouselSlide>
        <EfCarouselSlide
            title="第二张"
            description="下标为 1，两端都可翻。"
        >
            <div class="demo-slide demo-slide--two" />
        </EfCarouselSlide>
        <EfCarouselSlide
            title="第三张"
            description="下标为 2，右侧翻页钮禁用。"
        >
            <div class="demo-slide demo-slide--three" />
        </EfCarouselSlide>
    </EfCarousel>
    <div style="display: flex; align-items: center; gap: 8px; margin-top: 12px;">
        <EfButton
            size="sm"
            variant="light"
            :disabled="slide <= 0"
            @click="slide -= 1"
        >
            上一张
        </EfButton>
        <EfButton
            size="sm"
            variant="light"
            :disabled="slide >= 2"
            @click="slide += 1"
        >
            下一张
        </EfButton>
        <span style="color: var(--ef-ink-tertiary); font-size: var(--text-sm);">
            当前下标 {{ slide }}
        </span>
    </div>
</Demo>

## 单张与无标题

只有一张时不显示圆点，两个翻页钮都禁用，轨道仍可聚焦但没有可翻的内容。幻灯片也可以只给媒体、不写标题：说明区只保留给读屏的"第 1 张，共 1 张"。

<Demo label="单张：竖版比例、无翻页" align="center">
    <EfCarousel
        label="单张竖版媒体"
        ratio="3/4"
        dots
        class="demo-carousel demo-carousel--narrow"
    >
        <EfCarouselSlide>
            <div class="demo-slide demo-slide--three" />
        </EfCarouselSlide>
    </EfCarousel>
</Demo>

单张时不要开 `autoplay`：没有第二张可翻，间隔计时器也不会启动。

## 用法

```vue
<script setup lang="ts">
import { ref } from "vue";

const index = ref(0);
</script>

<template>
    <EfCarousel
        v-model:index="index"
        label="玩法介绍"
        ratio="16/9"
        indicator
        loop
    >
        <EfCarouselSlide
            title="进入荒原"
            description="从北段管廊出发，沿途回收低温样本。"
        >
            <img
                src="/images/wilderness.jpg"
                alt="荒原"
            />
        </EfCarouselSlide>
        <EfCarouselSlide title="第三检查点">
            <img
                src="/images/checkpoint.jpg"
                alt="检查点"
            />
        </EfCarouselSlide>
    </EfCarousel>
</template>
```

## API

### EfCarousel Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `label` | `string` | 必填 | 这组媒体是什么；也是这一块的可访问名称 |
| `index` | `number` | `undefined` | 当前下标，从 0 起；配合 `v-model:index` |
| `defaultIndex` | `number` | `0` | 非受控时的初始下标 |
| `loop` | `boolean` | `false` | 到头之后绕回另一头；关闭时翻页钮到头禁用 |
| `ratio` | `"16/9" \| "4/3" \| "1/1" \| "3/4" \| "21/9"` | `"16/9"` | 媒体的宽高比 |
| `indicator` | `boolean` | `false` | 计数旁边加一排进度短横 |
| `dots` | `boolean` | `false` | 计数下面加一排可点的圆点 |
| `previousLabel` | `string` | `"上一张"` | 上一张按钮的可访问名称 |
| `nextLabel` | `string` | `"下一张"` | 下一张按钮的可访问名称 |
| `autoplay` | `boolean` | `false` | 自动播放；悬停、焦点进入或减少动效时暂停 |
| `interval` | `number` | `5000` | 自动播放间隔，毫秒，最小 1000 |

### EfCarousel Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:index` | `index: number` | 下标变化；`v-model:index` 直接可用 |

### EfCarousel Slots

| 插槽 | 说明 |
| --- | --- |
| `default` | 只放 `EfCarouselSlide` |

### EfCarouselSlide Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `title` | `string` | — | 标题，显示在媒体下方 |
| `description` | `string` | — | 标题下面的一段正文 |

### EfCarouselSlide Slots

| 插槽 | 说明 |
| --- | --- |
| `default` | 媒体：一张图或一段视频，铺满并裁切 |
| `title` | 标题，优先于 `title` 属性 |
| `description` | 说明，优先于 `description` 属性 |

## 状态与交互

| 状态 | 表现 |
| --- | --- |
| hover（翻页钮） | 白底 → `--color-neutral-200`；圆钮不变形 |
| hover（圆点） | 未选中的圆点由 `--ef-line-strong` 变 `--ef-ink-secondary` |
| active（翻页钮） | 再深一档 `--color-neutral-300` |
| focus-visible | 轨道用外置 2px 焦点环（偏移 2px，避免被幻灯片盖住）；翻页钮、圆点用标准焦点环 |
| disabled（翻页钮） | 到端点且未开 `loop`：字色 `--color-neutral-400`、原生 `disabled`、`cursor: not-allowed` |
| current（圆点） | 8px 实心圆，颜色 `--ef-accent-ink`，带 `aria-current` |
| 不在眼前（幻灯片） | `inert`：内部链接、视频控件、按钮都不可聚焦，读屏也跳过 |
| 自动播放 | 悬停、焦点进入、`prefers-reduced-motion` 命中或只剩一张时暂停；离开后恢复 |
| 触摸 | 原生横向滚动 + `scroll-snap-type: x mandatory`，松手吸附到最近一张 |

## 键盘

- `Tab`：依次经过翻页钮、轨道（`tabindex="0"`）、每个圆点；没有圆点时只有前两者。
- `←` / `→`：上一张 / 下一张；在轨道上、翻页钮所在容器上、圆点组上都有效。
- `Home` / `End`：第一张 / 最后一张。
- `Enter` / `Space`：激活当前聚焦的翻页钮或圆点。
- 焦点在幻灯片内部的控件上时，方向键交给那个控件（例如视频进度），不会被轮播抢走。
- 翻到端点后，刚按的翻页钮即将禁用，焦点自动交回轨道，可以立刻用方向键翻回去。

## 无障碍

- 外层是 `role="group"` + `aria-roledescription="轮播"`，名称来自必填的 `label`。
- 每张幻灯片是 `role="group"` + `aria-roledescription="幻灯片"`，`aria-label` 为"第 x 张，共 n 张"；不在眼前时 `inert`。
- 可见的计数、进度短横与圆点对读屏隐藏；说明区 `aria-live="polite"`，翻页后播报位置与当前标题、说明。
- 翻页钮是纯图标按钮，名称来自 `previousLabel` / `nextLabel`；圆点各有"第 n 张"的名称，选中项带 `aria-current`。
- 高对比模式下翻页钮补一圈 `ButtonText` 线，圆点改用 `CanvasText` / `Highlight`，不依赖品牌色。

## 设计说明

- **比例靠容器，媒体铺满。** 轨道用 `aspect-ratio` 定高，每张幻灯片 `flex: 0 0 100%`；直接子元素一律撑满，图片与视频再用 `object-fit: cover` 裁切。
- **翻页就是滚动。** 位置和下标互相跟：下标变了轨道滚过去；用户自己滑的时候等滚动停稳（120ms）再定下标，滚动途中不改。宽度变化时立刻对回当前这张，不做动画。
- **不在眼前的幻灯片是 `inert` 的。** 里面的链接、视频控件 Tab 走不进去，读屏也读不到。
- **键盘。** 轨道自己能聚焦，左右方向键翻页，`Home` / `End` 到首尾。焦点在翻页钮上时同样响应；到头后按钮即将禁用，焦点交回轨道，不会掉进页面。
- **自动播放默认关闭。** 开启后悬停、焦点进入、系统开启"减少动态效果"时都暂停；它不是理解内容的唯一途径。
- **播报。** 看得见的计数、短横与圆点对读屏隐藏；标题区是 `aria-live="polite"`，翻页时读出"第 x 张，共 n 张"和当前标题。
- **颜色。** 翻页钮有意不随主题翻转：白底 + 环境阴影，压在任意一张图上都认得出。

## 相关

- [图片查看器 ImageViewer](/components/image-viewer)：需要放大、逐张细看时用它；轮播只负责"扫一眼"。
- [媒体卡片 MediaCard](/components/media-card)：列表里的单张封面与标题，比轮播更轻。
- [播放按钮 PlayButton](/components/play-button)：轮播里的视频封面需要一个明确的播放入口。

<style scoped>
.demo-carousel {
    width: 100%;
    max-width: 560px;
}

.demo-carousel--narrow {
    max-width: 260px;
}

.demo-media {
    display: block;
    width: 100%;
    height: 100%;
}

/* 新示例的占位媒体：用令牌画三个可区分的块，不依赖外部图片 */
.demo-slide {
    display: block;
    width: 100%;
    height: 100%;
    background-color: var(--ef-surface-sunken);
    background-image:
        linear-gradient(135deg, transparent 46%, var(--ef-line-strong) 46% 54%, transparent 54%),
        linear-gradient(45deg, transparent 46%, color-mix(in srgb, var(--ef-ink) 12%, transparent) 46% 54%, transparent 54%);
    background-size: 32px 32px, 96px 96px;
}

.demo-slide--one {
    background-color: var(--ef-surface-muted);
}

.demo-slide--two {
    background-color: var(--ef-surface-sunken);
}

.demo-slide--three {
    background-color: var(--ef-surface-raised);
}
</style>
