---
title: 媒体卡 MediaCard
description: 图片、微标行与标题三段式的媒体卡，支持 16:9 / 4:3 / 1:1 / 3:4，可整卡作为链接
---

# 媒体卡 MediaCard

图片 + 微标行 + 标题。标题与标签都在图片之外，不压在图上。

## 基本

媒体区默认 16:9，放一张图、一段视频封面或任意占位图形。类别前会加 `//`，与日期之间留一个全角空格。

下面两张卡：第一张只有类目与日期，第二张加 `video`，媒体区左下角多一个播放记号。

<Demo label="图片与微标行">
    <div class="demo-card">
        <EfMediaCard
            title="北段管廊完成检修"
            category="公告"
            date="10.08"
            tag="PV"
        >
            <svg
                class="demo-media"
                viewBox="0 0 16 9"
                preserveAspectRatio="xMidYMid slice"
                role="img"
                aria-label="管廊示意图"
            >
                <rect
                    width="16"
                    height="9"
                    fill="var(--ef-surface-sunken)"
                />
                <path
                    d="M0 7h16M3 9V4h10v5"
                    fill="none"
                    stroke="var(--ef-line-strong)"
                    stroke-width="0.15"
                />
                <circle
                    cx="12"
                    cy="2.5"
                    r="0.7"
                    fill="var(--color-signal)"
                />
            </svg>
        </EfMediaCard>
    </div>
    <div class="demo-card">
        <EfMediaCard
            title="现场影像：三号机组"
            category="影像"
            date="10.07"
            video
        >
            <svg
                class="demo-media"
                viewBox="0 0 16 9"
                preserveAspectRatio="xMidYMid slice"
                role="img"
                aria-label="机组示意图"
            >
                <rect
                    width="16"
                    height="9"
                    fill="var(--ef-surface-muted)"
                />
                <path
                    d="M2 7h12M5 7V4h6v3M8 4V2"
                    fill="none"
                    stroke="var(--ef-ink-secondary)"
                    stroke-width="0.2"
                />
            </svg>
        </EfMediaCard>
    </div>
</Demo>

## 比例与链接

`ratio` 换成 4:3、1:1 或 3:4。传了 `href` 整卡可点：标题是链接，点击范围铺满整张卡；悬停时媒体区底边充出一条强调线。

两张卡都是链接态，宽度分别由外层给成 280px 与 200px：把鼠标移到卡片上，或按 `Tab` 聚焦标题，底边线会从左侧充出。

<Demo label="4:3 与 3:4 的整卡链接">
    <div class="demo-card">
        <EfMediaCard
            title="联合行动阶段二开启"
            category="活动"
            date="10.09"
            ratio="4/3"
            href="#"
        >
            <svg
                class="demo-media"
                viewBox="0 0 4 3"
                preserveAspectRatio="xMidYMid slice"
                role="img"
                aria-label="活动示意图"
            >
                <rect
                    width="4"
                    height="3"
                    fill="var(--ef-surface-sunken)"
                />
                <path
                    d="M0 3L4 0"
                    stroke="var(--ef-line-strong)"
                    stroke-width="0.06"
                />
            </svg>
        </EfMediaCard>
    </div>
    <div class="demo-card demo-card--narrow">
        <EfMediaCard
            title="档案：低温样本"
            category="档案"
            date="10.06"
            ratio="3/4"
            href="#"
        >
            <svg
                class="demo-media"
                viewBox="0 0 3 4"
                preserveAspectRatio="xMidYMid slice"
                role="img"
                aria-label="档案示意图"
            >
                <rect
                    width="3"
                    height="4"
                    fill="var(--ef-surface-muted)"
                />
                <circle
                    cx="1.5"
                    cy="2"
                    r="0.7"
                    fill="none"
                    stroke="var(--color-data)"
                    stroke-width="0.08"
                />
            </svg>
        </EfMediaCard>
    </div>
</Demo>

## 插槽与长标题

四个文字位都能换成任意节点；标题再长也只在卡片宽度内换行，不撑破网格。

<Demo label="插槽自定义与长标题">
    <div class="demo-card">
        <EfMediaCard ratio="1/1">
            <template #media>
                <div class="demo-swatch" />
            </template>
            <template #tag>
                <EfTag
                    variant="outline"
                    size="sm"
                >
                    档案
                </EfTag>
            </template>
            <template #category>
                第七勘探区
            </template>
            <template #date>
                2041.10.08
            </template>
            <template #title>
                <span style="color: var(--ef-accent-ink);">低温样本</span> 已入库
            </template>
        </EfMediaCard>
    </div>
    <div class="demo-card">
        <EfMediaCard
            title="一份标题很长、需要换行的现场记录：北段管廊三号检修口的连续观测结果"
            category="记录"
            date="10.08"
            ratio="4/3"
        >
            <div class="demo-swatch demo-swatch--line" />
        </EfMediaCard>
    </div>
</Demo>

## 无媒体与不可点

媒体槽为空时仍保留比例占位，避免同一排卡片的标题错位；不传 `href` 时整卡不可点，标题只是标题元素。

<Demo label="空媒体与不可点">
    <div class="demo-card">
        <EfMediaCard
            title="待补充影像"
            category="占位"
            date="10.08"
        />
    </div>
    <div class="demo-card">
        <EfMediaCard
            title="只有文字的记录"
            category="速记"
            date="10.07"
            ratio="1/1"
        >
            <div class="demo-swatch demo-swatch--empty" />
        </EfMediaCard>
    </div>
</Demo>

## 用法

```vue
<script setup lang="ts">
import { EfMediaCard } from "endfield-vue";
</script>

<template>
    <EfMediaCard
        title="北段管廊完成检修"
        category="公告"
        date="10.08"
        tag="PV"
        ratio="16/9"
        video
        href="/news/2041"
    >
        <img
            src="/news/2041.jpg"
            alt="北段管廊"
        />
    </EfMediaCard>
</template>
```

## API

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `title` | `string` | — | 标题文字；要复杂结构用 `title` 插槽 |
| `category` | `string` | — | 微标行里的类目，组件在前面加 `//` |
| `date` | `string` | — | 微标行里的日期 |
| `tag` | `string` | — | 类型标签（如 `PV`），放在图片下方，不叠在图上 |
| `ratio` | `"16/9" \| "4/3" \| "1/1" \| "3/4"` | `"16/9"` | 媒体区的宽高比 |
| `video` | `boolean` | `false` | 媒体区左下角多一个播放记号 |
| `videoLabel` | `string` | `"视频"` | `video` 时读屏在标题前听到的词 |
| `href` | `string` | — | 传了就整卡可点 |
| `target` | `string` | — | 链接的 `target` |
| `rel` | `string` | — | 链接的 `rel` |
| `linkComponent` | `string \| Component` | `"a"` | 用路由库的链接组件代替 `<a>`，组件会把 `href` / `target` / `rel` 传给它 |
| `level` | `2 \| 3 \| 4 \| 5 \| 6` | `3` | 标题的层级 |

### Emits

没有自定义事件；链接的点击是原生行为。

### Slots

| 插槽 | 说明 |
| --- | --- |
| `default` | 媒体；与 `media` 插槽等价 |
| `media` | 媒体，优先于默认插槽 |
| `tag` | 类型标签，优先于 `tag` 属性 |
| `category` | 类目，优先于 `category` 属性 |
| `date` | 日期，优先于 `date` 属性 |
| `title` | 标题，优先于 `title` 属性 |

## 比例对照

| `ratio` | 视觉 | 适合 | 不要用于 |
| --- | --- | --- | --- |
| `16/9` | 横幅 | 新闻头图、视频封面、公告 | 竖构图的档案 |
| `4/3` | 略方的横幅 | 图文混排的活动卡、列表缩略图 | 铺满一屏的主视觉 |
| `1/1` | 方图 | 物品、头像式档案、网格卡片 | 横构图的视频 |
| `3/4` | 竖图 | 人物、档案封面、窄侧栏 | 一排横卡的常规位置 |

`ratio` 只影响媒体区；类型标签、微标行与标题始终在图片之外，不叠加在图上。

## 状态与交互

| 状态 | 表现 |
| --- | --- |
| 默认 | 媒体区 `--ef-surface-muted` 底、`--radius-md` 圆角；标题 `--text-base` / 500 |
| 悬停（仅链接） | 媒体区底边充出一条 4px 的 `--ef-action` 线，从左侧展开 300ms；卡片不放大、不上浮 |
| 按下 | 无额外反馈，跳转交给浏览器 |
| 焦点（仅链接） | `2px var(--ef-focus)` 焦点环画在整张卡上，`offset: 2px` |
| 不可点 | 没有悬停线与焦点环，标题就是普通标题元素 |
| `video` | 左下角播放记号；读屏在标题前多读一句 `videoLabel`，其余不变 |

- 键盘：链接态整卡在 `Tab` 序列里只停一次，`Enter` 跳转；卡内不要再放可聚焦元素。
- 悬停线用 `:has()` 跟随标题链接的 `:focus-visible`，键盘聚焦时能看到同一根线。

## 无障碍

- 根节点是 `<article>`，标题按 `level` 输出 `h2`–`h6`，默认 `h3`；一页里的标题层级要连续。
- 媒体不提供替代文本：用 `<img alt="…">`，或带 `role="img"` 与 `aria-label` 的 `<svg>`；纯装饰图给 `alt=""`。
- `video` 的播放记号是 `aria-hidden="true"`，含义由标题前的隐藏文字承担；要播放器本身可点，用 `EfPlayButton` 叠在媒体区上。
- 链接态只有一个可聚焦元素（标题里的 `<a>`），点击范围由伪元素铺满，读屏只报一次链接。

## 设计说明

- **只有一处可点。** 整卡是一个链接时，只有标题是 `<a>`，点击范围用伪元素铺满；不要在里面再放按钮或链接。
- **微标行的高度固定。** 一排卡片里有的带类型标签、有的不带，标题仍然对齐。
- **播放记号不能点。** `video` 只加"这是影像"的信息，读屏在标题前听到"视频："；要它自己能播放，用 `EfPlayButton` 另行组合。
- **悬停与聚焦。** 底边强调线从左侧充出，焦点环画在整张卡上，不放大、不上浮。
- **颜色。** 媒体底色 `surface-muted`，圆角 `radius-md`；标题、微标都跟主题走。
- **几何。** 媒体区圆角 `--radius-md`（6px）；微标行与媒体区之间 12px，行高至少 20px；标题与微标行之间 6px，字号 `--text-base`；悬停线 4px。
- **动效。** 悬停线只动 `transform: scaleX()`，`--duration-base`（300ms）+ `--ease-standard`；不改布局、不做位移。
- **配图。** 媒体槽里的 `<img>` / `<video>` 由组件补 `width/height: 100%` 与 `object-fit: cover`，比例由 `ratio` 控制，图片自身别再写死高宽。

## 相关

- [播放按钮](/components/play-button)：封面需要"点了就地播放"时，把 `EfPlayButton` 叠在媒体区上。
- [轮播](/components/carousel)：一排放不下的媒体卡交给轮播，由它负责翻页与键盘。
- [骨架屏](/components/skeleton)：图片未到时先占住媒体区的比例，标题不会跳。

<style scoped>
.demo-swatch {
    width: 100%;
    height: 100%;
    background:
        repeating-linear-gradient(-45deg, color-mix(in srgb, var(--ef-ink) 6%, transparent) 0 6px, transparent 6px 12px),
        var(--ef-surface-sunken);
}

.demo-swatch--line {
    background:
        linear-gradient(135deg, transparent calc(50% - 1px), var(--ef-line-strong) 50%, transparent calc(50% + 1px)),
        var(--ef-surface-sunken);
}

.demo-swatch--empty {
    background-color: var(--ef-surface-sunken);
}

.demo-card {
    width: 280px;
    max-width: 100%;
}

.demo-card--narrow {
    width: 200px;
}

.demo-media {
    display: block;
    width: 100%;
    height: 100%;
}
</style>
