---
title: 图片查看 ImageViewer
description: 一组缩略图，点开在整屏深色大图层里看：缩放、前后切换、键盘、焦点锁定与只渲染邻近的图。
---

<script setup lang="ts">
import { ref } from "vue";

const viewerOpen = ref(false);
const viewerIndex = ref(0);
</script>

# 图片查看 ImageViewer

一组缩略图，点一张放大到整屏看。大图层在亮暗两个主题下都是深色。

## 缩略图网格

`EfImageViewer` 里直接放 `EfImageViewerItem`。缩略图按钮的名称默认是"查看大图：标题"；没有文字标题时读第几张。

<Demo label="宽幅缩略图">
    <EfImageViewer
        label="现场照片"
        class="demo-viewer"
    >
        <EfImageViewerItem
            title="北段管廊"
            description="检修完成后第一次巡检，照明与通风都正常。"
        >
            <svg
                class="demo-media"
                viewBox="0 0 4 3"
                preserveAspectRatio="xMidYMid slice"
                role="img"
                aria-label="北段管廊"
            >
                <rect
                    width="4"
                    height="3"
                    fill="var(--ef-surface-sunken)"
                />
                <path
                    d="M0 2.4h4M1 3V1.2h2V3"
                    fill="none"
                    stroke="var(--ef-line-strong)"
                    stroke-width="0.06"
                />
            </svg>
        </EfImageViewerItem>
        <EfImageViewerItem
            title="三号机组"
            description="输出稳定在 1.2 MW。"
        >
            <svg
                class="demo-media"
                viewBox="0 0 4 3"
                preserveAspectRatio="xMidYMid slice"
                role="img"
                aria-label="三号机组"
            >
                <rect
                    width="4"
                    height="3"
                    fill="var(--ef-surface-muted)"
                />
                <circle
                    cx="2"
                    cy="1.5"
                    r="0.7"
                    fill="none"
                    stroke="var(--color-data)"
                    stroke-width="0.08"
                />
            </svg>
        </EfImageViewerItem>
        <EfImageViewerItem title="冷却回路">
            <svg
                class="demo-media"
                viewBox="0 0 4 3"
                preserveAspectRatio="xMidYMid slice"
                role="img"
                aria-label="冷却回路"
            >
                <rect
                    width="4"
                    height="3"
                    fill="var(--ef-surface-sunken)"
                />
                <path
                    d="M0.5 2.5l1-1 1 0.6 1-1.2"
                    fill="none"
                    stroke="var(--ef-info)"
                    stroke-width="0.08"
                />
            </svg>
        </EfImageViewerItem>
    </EfImageViewer>
</Demo>

## 方形缩略图与自定义小图

`ratio` 改缩略图的比例；大图不裁切，按原比例整张显示。`#thumbnail` 另给一张小图，大图层仍然用默认插槽。这一例还打开了 `loop`：到最后一张再点下一张会绕回第一张。

<Demo label="方形与自定义小图">
    <EfImageViewer
        label="档案照片"
        ratio="1/1"
        loop
        class="demo-viewer demo-viewer--narrow"
    >
        <EfImageViewerItem title="样本 A">
            <svg
                class="demo-media"
                viewBox="0 0 1 1"
                preserveAspectRatio="xMidYMid slice"
                role="img"
                aria-label="样本 A"
            >
                <rect
                    width="1"
                    height="1"
                    fill="var(--ef-surface-sunken)"
                />
                <circle
                    cx="0.5"
                    cy="0.5"
                    r="0.28"
                    fill="none"
                    stroke="var(--ef-ink)"
                    stroke-width="0.03"
                />
            </svg>
            <template #thumbnail>
                <svg
                    class="demo-media"
                    viewBox="0 0 1 1"
                    preserveAspectRatio="xMidYMid slice"
                    aria-hidden="true"
                >
                    <rect
                        width="1"
                        height="1"
                        fill="var(--ef-surface-muted)"
                    />
                    <path
                        d="M0.2 0.8L0.8 0.2"
                        stroke="var(--ef-ink-secondary)"
                        stroke-width="0.05"
                    />
                </svg>
            </template>
        </EfImageViewerItem>
        <EfImageViewerItem title="样本 B">
            <svg
                class="demo-media"
                viewBox="0 0 1 1"
                preserveAspectRatio="xMidYMid slice"
                role="img"
                aria-label="样本 B"
            >
                <rect
                    width="1"
                    height="1"
                    fill="var(--ef-surface-sunken)"
                />
                <rect
                    x="0.3"
                    y="0.3"
                    width="0.4"
                    height="0.4"
                    fill="var(--color-signal)"
                />
            </svg>
        </EfImageViewerItem>
        <EfImageViewerItem title="样本 C">
            <svg
                class="demo-media"
                viewBox="0 0 1 1"
                preserveAspectRatio="xMidYMid slice"
                role="img"
                aria-label="样本 C"
            >
                <rect
                    width="1"
                    height="1"
                    fill="var(--ef-surface-muted)"
                />
                <path
                    d="M0.2 0.5h0.6"
                    stroke="var(--ef-ink)"
                    stroke-width="0.05"
                />
            </svg>
        </EfImageViewerItem>
    </EfImageViewer>
</Demo>

## 只有一张

只有一张图时不画上一张 / 下一张，键盘的左右方向键也不再生效；`:zoomable="false"` 收掉缩放控件，适合本来就是原尺寸的截图。

<Demo label="单张且不可缩放">
    <EfImageViewer
        label="站点平面图"
        ratio="16/9"
        :zoomable="false"
        class="demo-viewer"
    >
        <EfImageViewerItem
            title="荒原站总平面"
            description="比例 1:2000，北向朝上。"
        >
            <svg
                class="demo-media"
                viewBox="0 0 16 9"
                preserveAspectRatio="xMidYMid slice"
                role="img"
                aria-label="荒原站总平面"
            >
                <rect
                    width="16"
                    height="9"
                    fill="var(--ef-surface-sunken)"
                />
                <path
                    d="M1 7h6V3h4v4h4M3 3h2v4"
                    fill="none"
                    stroke="var(--ef-line-strong)"
                    stroke-width="0.12"
                />
                <circle
                    cx="12"
                    cy="3"
                    r="0.5"
                    fill="var(--color-signal)"
                />
            </svg>
        </EfImageViewerItem>
    </EfImageViewer>
</Demo>

## 受控打开与下标

不点缩略图、从外部打开时，用 `v-model:open` 与 `v-model:index` 控制当前是哪一张；关闭后焦点回到打开前所在的那个按钮。

<Demo label="外部打开">
    <div class="iv-inline">
        <EfButton
            variant="control"
            @click="viewerIndex = 1; viewerOpen = true"
        >
            从第 2 张打开
        </EfButton>
        <span class="iv-state">
            状态：{{ viewerOpen ? "展开" : "收起" }} · 第 {{ viewerIndex + 1 }} 张
        </span>
        <EfImageViewer
            v-model:open="viewerOpen"
            v-model:index="viewerIndex"
            label="巡检抓拍"
            class="demo-viewer"
        >
            <EfImageViewerItem title="入口">
                <svg
                    class="demo-media"
                    viewBox="0 0 4 3"
                    preserveAspectRatio="xMidYMid slice"
                    role="img"
                    aria-label="入口"
                >
                    <rect
                        width="4"
                        height="3"
                        fill="var(--ef-surface-sunken)"
                    />
                    <path
                        d="M1 3V1h2v2"
                        fill="none"
                        stroke="var(--ef-ink-tertiary)"
                        stroke-width="0.08"
                    />
                </svg>
            </EfImageViewerItem>
            <EfImageViewerItem title="中段">
                <svg
                    class="demo-media"
                    viewBox="0 0 4 3"
                    preserveAspectRatio="xMidYMid slice"
                    role="img"
                    aria-label="中段"
                >
                    <rect
                        width="4"
                        height="3"
                        fill="var(--ef-surface-muted)"
                    />
                    <path
                        d="M0.6 1.5h2.8"
                        stroke="var(--ef-line-strong)"
                        stroke-width="0.1"
                    />
                </svg>
            </EfImageViewerItem>
            <EfImageViewerItem title="出口">
                <svg
                    class="demo-media"
                    viewBox="0 0 4 3"
                    preserveAspectRatio="xMidYMid slice"
                    role="img"
                    aria-label="出口"
                >
                    <rect
                        width="4"
                        height="3"
                        fill="var(--ef-surface-sunken)"
                    />
                    <path
                        d="M1 1l2 2M3 1l-2 2"
                        stroke="var(--ef-danger)"
                        stroke-width="0.08"
                    />
                </svg>
            </EfImageViewerItem>
        </EfImageViewer>
    </div>
</Demo>

## 用法

```vue
<script setup lang="ts">
import { ref } from "vue";

const open = ref(false);
const index = ref(0);
</script>

<template>
    <EfImageViewer
        v-model:open="open"
        v-model:index="index"
        label="现场照片"
        ratio="4/3"
        loop
    >
        <EfImageViewerItem
            title="北段管廊"
            description="检修完成后第一次巡检。"
        >
            <img
                src="/photos/2041.jpg"
                alt="北段管廊"
            />
        </EfImageViewerItem>
        <EfImageViewerItem title="三号机组">
            <img
                src="/photos/2042.jpg"
                alt="三号机组"
            />
        </EfImageViewerItem>
    </EfImageViewer>
</template>
```

## API

### EfImageViewer Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `label` | `string` | 必填 | 这组图是什么；缩略图列表与大图层都用它命名 |
| `open` | `boolean` | `undefined` | 大图层开没开；配合 `v-model:open` |
| `index` | `number` | `undefined` | 大图层当前下标，从 0 起；配合 `v-model:index` |
| `defaultIndex` | `number` | `0` | 非受控时的初始下标 |
| `loop` | `boolean` | `false` | 到头之后绕回另一头 |
| `ratio` | `"16/9" \| "4/3" \| "1/1" \| "3/4"` | `"4/3"` | 缩略图的宽高比；大图不裁切 |
| `viewLabel` | `string` | `"查看大图"` | 缩略图按钮名称的开头 |
| `previousLabel` | `string` | `"上一张"` | 上一张按钮的可访问名称 |
| `nextLabel` | `string` | `"下一张"` | 下一张按钮的可访问名称 |
| `closeLabel` | `string` | `"关闭"` | 关闭按钮的可访问名称 |
| `zoomable` | `boolean` | `true` | 大图层里可以缩放（1 – 3 倍） |

### EfImageViewer Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:open` | `open: boolean` | 大图层开关 |
| `update:index` | `index: number` | 当前下标变化 |

### EfImageViewer Slots

| 插槽 | 说明 |
| --- | --- |
| `default` | 只放 `EfImageViewerItem` |

### EfImageViewerItem Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `title` | `string` | — | 标题：显示在大图下面，也用来给缩略图按钮起名 |
| `description` | `string` | — | 标题下面的一段说明 |
| `ariaLabel` | `string` | — | 缩略图按钮的可访问名称，覆盖默认的"查看大图：标题" |

`EfImageViewerItem` 没有事件；它要直接放在 `EfImageViewer` 里，否则会抛错（需要父级的注册上下文）。

### EfImageViewerItem Slots

| 插槽 | 说明 |
| --- | --- |
| `default` | 图：一个 `<img>` 或 `<video>`；大图层按原比例整张显示 |
| `thumbnail` | 另给的小图；不传就用默认插槽 |
| `title` | 标题，优先于 `title` 属性 |
| `description` | 说明，优先于 `description` 属性 |

## 状态与交互

| 状态 | 表现 |
| --- | --- |
| 缩略图悬停 / 聚焦 | 底边充出一条 4px 行动色强调线，从左向右展开 300ms |
| 缩略图聚焦 | 2px 焦点环，向外 2px |
| 大图层打开 | 深色舞台淡入，焦点锁在舞台内；背景锁定滚动 |
| 图片未取到 | 透明；取到后淡入；取不到就露出替代文字 |
| 换一张 | 回到 1 倍；只渲染当前与左右各一张 |
| 放大后 | 图片按倍数铺开，用原生横向滚动平移，不再吸附翻页 |
| 点图片 | 不关闭；点图片以外的空处关闭 |

## 键盘

| 按键 | 行为 |
| --- | --- |
| `Tab` / `Shift + Tab` | 在大图层内循环（关闭、上一张、下一张、缩放） |
| `ArrowLeft` / `ArrowRight` | 上一张 / 下一张；`loop` 时首尾相接 |
| `Home` / `End` | 第一张 / 最后一张 |
| `+` / `-` | 放大 / 缩小，档位 1 → 1.5 → 2 → 3 倍 |
| `Esc` | 关闭，焦点回到刚才那张缩略图 |

焦点在播放控件或输入框里时，方向键不抢。

## 无障碍

- 大图层是 `role="dialog"` + `aria-modal="true"`，名称取 `label`；阶段内文字、按钮与焦点环都按深色取值。
- 缩略图是原生按钮，带 `aria-haspopup="dialog"`；名称是"查看大图：标题"，没有标题时读"第 N 张，共 M 张"。
- 缩略图列表是 `<ul>`，带 `aria-label`；每张在 `<li>` 里，只放一个可点击元素。
- 翻页区 `aria-roledescription="幻灯片"`，名称是"第 N 张，共 M 张"；缩放按钮是纯图标按钮，自带"放大 / 缩小 / 恢复原始大小"。
- 图片本身要有 `alt`（或 `aria-label`）；`#thumbnail` 只是替代小图时，可以 `aria-hidden="true"`。

## 设计说明

- **大图层恒为深色。** 舞台是局部 `data-theme="dark"`，图片成为唯一亮点；里面的文字、按钮、焦点环都按深色取值。
- **打开即锁。** 打开时焦点移入并锁在大图层里（Tab 循环），关闭后回到刚才那张缩略图；背景不可滚动。
- **缩放。** 档位 1 – 3 倍；放大后图片按倍数铺开、用原生横向滚动平移，不再滚动吸附翻页。换一张时回到 1 倍。
- **只取附近的图。** 大图层只渲染当前这张与左右各一张，二十张图不会一打开就全去请求；图片取到之前透明，取到后淡入，取不到也露出来（替代文字在那里）。
- **点空处关闭。** 点在图上不关，点在图片以外的空处关闭；点关闭钮或按 `Esc` 同样关闭。
- **悬停线。** 缩略图悬停或聚焦时，底边充出一条强调线；与媒体卡是同一种做法。缩略图圆角 6px（`--radius-md`）。

## 相关

- [轮播 Carousel](/components/carousel)：同一套滚动吸附轨道，但它不需要大图层。
- [媒体卡 MediaCard](/components/media-card)：缩略图与标题的常规卡片，点进详情页而不是大图层。
- [虚线指示 DashIndicator](/components/dash-indicator)：只需要"第几张"的极简指示时可以配它。

<style scoped>
.demo-viewer {
    width: 100%;
    max-width: 460px;
}

.demo-viewer--narrow {
    max-width: 320px;
}

.demo-media {
    display: block;
    width: 100%;
    height: 100%;
}

.iv-inline {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px;
    width: 100%;
}

.iv-state {
    color: var(--ef-ink-tertiary);
    font-family: var(--font-tech);
    font-size: var(--text-xs);
    letter-spacing: var(--tracking-label);
}
</style>
