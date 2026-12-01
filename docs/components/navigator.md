---
title: "胶囊导航 Navigator"
description: 在少量条目间前后翻动的胶囊控件：计数 + 当前名称，支持循环与方向键
---

# 胶囊导航 Navigator

条目不多、不值得开一屏列表时，用它前后翻：计数加当前条目的名称，两端的圆钮各退进一项。

<script setup>
import { ref } from "vue";

const index = ref(0);
const zoneLabel = (position, count) => `第 ${position} 个勘探区，共 ${count} 个`;
</script>

## 基础用法

`items` 给名称数组；当前项的名称可见，其余的只用来占宽度，翻动时按钮不跑位。

下面是默认的 `md` 尺寸：点两端的圆钮或在组件内按 `←` `→`，中间的计数与名称跟着换，圆钮位置不动。

<Demo label="胶囊导航">
    <EfNavigator
        label="勘探区"
        :items="['谷地', '第七勘探区', '荒原', '旧输料口']"
    />
</Demo>

## 受控与循环

`v-model:index` 绑定位置；`loop` 首尾相接，默认到头时按钮禁用。方向键同样可以翻。

下面是小号并开启 `loop`：在最后一项继续往后会回到第一项；状态文字显示当前索引。

<Demo label="循环与小号">
    <div style="display: flex; flex-direction: column; gap: 12px;">
        <EfNavigator
            v-model:index="index"
            label="勘探区"
            :items="['谷地', '第七勘探区', '荒原', '旧输料口']"
            loop
            size="sm"
        />
        <span style="font-size: 12px; color: var(--ef-ink-secondary);">
            当前索引 {{ index }}
        </span>
    </div>
</Demo>

## 边界：单项与空列表

条目只有一项或为空时，两个圆钮都禁用；为空时计数显示 `0/0`，只保留胶囊底座。列表为空通常意味着数据还没到，实际页面应在这一层换成空态，而不是留下一个翻不动的控件。

<Demo label="单项与空列表">
    <div style="display: flex; flex-direction: column; gap: 12px; align-items: flex-start;">
        <EfNavigator
            label="地块"
            :items="['唯一地块']"
        />
        <EfNavigator
            label="地块"
            :items="[]"
        />
    </div>
</Demo>

## 自定义读屏文案

`positionLabel` 接 `(position, count)`，返回一整句话，替换默认的"第 n 项，共 m 项"。

<Demo label="自定义读屏文案">
    <EfNavigator
        label="勘探区"
        :items="['谷地', '第七勘探区', '荒原']"
        :position-label="zoneLabel"
    />
</Demo>

## 用法

```vue
<script setup lang="ts">
import { ref } from "vue";
import { EfNavigator } from "endfield-vue";

const zones = ["谷地", "第七勘探区", "荒原", "旧输料口"];
const index = ref(0);
</script>

<template>
    <EfNavigator
        v-model:index="index"
        label="勘探区"
        :items="zones"
        loop
        @change="(value) => console.log(value)"
    />
</template>
```

## API

### Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| items | `string[]` | — | 各条目的名称，按顺序（必填） |
| index | `number` | — | 受控的当前条目，从 0 起 |
| defaultIndex | `number` | `0` | 非受控时的初始条目 |
| loop | `boolean` | `false` | 首尾相接；默认到头时按钮禁用 |
| size | `"sm" \| "md"` | `"md"` | 40 或 56px 高 |
| prevLabel / nextLabel | `string` | `"上一项"` / `"下一项"` | 圆钮的可访问名称 |
| positionLabel | `(position, count) => string` | `第 n 项，共 m 项` | 读屏听到的当前位置 |
| label | `string` | — | 分组的名称，说明翻的是什么 |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| update:index | `number` | 位置变化，配合 `v-model:index` |
| change | `number` | 同上，语义化别名 |

### Slots

没有插槽：名称全部由 `items` 渲染。

## 尺寸对照

| `size` | 整体高 | 圆钮 | 图标 | 内边距 / 间距 | 适合 |
| --- | --- | --- | --- | --- | --- |
| `sm` | 40px | 32px | 16px | 4px / 4px | 面板标题旁、卡片工具条 |
| `md` | 56px | 40px | 20px | 8px / 8px | 页面级的区块导航 |

只有一个待显示的名称时用普通标题就够了；条目超过五六个、或需要看全列表时改用页签或分段选择。

## 状态与交互

| 状态 | 表现 |
| --- | --- |
| 默认 | 两端是白底圆钮 + `--shadow-sm`，居中一条 `--ef-surface-muted` 胶囊底 |
| 悬停（可翻） | 圆钮底色到 `--color-neutral-200` |
| 按下（可翻） | 圆钮底色到 `--color-neutral-300` |
| 焦点-可见 | 圆钮上 `2px var(--ef-focus)`，`offset: 2px` |
| 禁用 | 字色 `--color-neutral-400`、`not-allowed`；首项退到"上一项"、末项"下一项"、单项两侧同时禁用 |
| 循环 | `loop` 时两侧永不因到界而禁用，只在条目数 ≤ 1 时禁用 |

## 键盘

| 按键 | 行为 |
| --- | --- |
| `Tab` / `Shift+Tab` | 在两个圆钮之间移动；只停这两处 |
| `Enter` / `Space` | 触发聚焦的圆钮，退进或前进一项 |
| `←` / `→` | 焦点在两个圆钮上时都退进一项（按键冒泡到组合容器）；到界不循环时不响应 |

组件没有绑定 `Home` / `End`：条目通常只有三五个，方向键已经够用。

## 无障碍

- 外层是 `role="group"`，名称取 `label`（如"勘探区"）；两个圆钮是纯图标按钮，分别由 `prevLabel` / `nextLabel` 命名。
- 可见的 `1/4` 对读屏隐藏，同一格里放一句 `aria-live="polite"` + `aria-atomic="true"` 的完整描述，翻项时整句播报。
- 所有名称都渲染在 DOM 里，只把非当前项设成 `visibility: hidden`，因此宽度由最长的名称决定。
- 方向键处理挂在组合容器上，焦点在按钮上时按键会冒泡到容器；没有额外加 `tabindex`。

## 设计说明

- **一个位置只留一个名字**：所有名称叠在同一格里，按最宽的定宽；翻动时两端的圆钮不会左右跳。
- **计数用技术字体**：`1/4` 用 `--font-tech` 与 `--ef-accent-ink`，是这一块里唯一的有色文字。
- **读屏播报一句完整的话**：看得见的 `1/4` 对读屏隐藏，换成"第 1 项，共 4 项"，放在 `aria-live="polite"` 的播报区里。
- 键盘：左右方向键各退进一项；只有一项时两个按钮都禁用。
- **几何。** 整体是 `9999px` 的胶囊；`sm` 40px 高、`md` 56px 高；圆钮 `sm` 32px、`md` 40px，图标分别为 16 / 20px；内边距与间距对应 4 / 8px。
- **动效。** 圆钮只过渡 `background-color` 与 `color`，`--duration-fast`（200ms）+ `--ease-standard`；名称切换是瞬时的，不做滑动。
- **令牌。** 胶囊底 `--ef-surface-muted`，计数 `--ef-accent-ink` + `--font-tech`；圆钮有意不随主题翻转，用 `--color-neutral-50` 与 `--shadow-sm`，和轮播、大图层的翻页钮同一套。

## 相关

- [分页](/components/pagination)：数据分页用分页条，它带总页数与跳页，适合页数多的场合。
- [轮播](/components/carousel)：条目是整块内容、需要看大图时用轮播，翻页钮同一套画法。
- [分段选择](/components/segmented-control)：条目都能一眼看全时，把选择摊开比分次翻更直接。