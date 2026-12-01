---
title: "分页 Pagination"
description: 两端方钮加补零页码的窄分页条；支持输入跳页、越界夹回与键盘提交
---

# 分页 Pagination

在少量固定位置的页码之间翻动；不列一长串数字按钮。

<script setup>
import { ref } from "vue";

const page = ref(3);
</script>

## 基础用法

页码补零，总页数上百时自动加宽；上一页 / 下一页到头时禁用。

默认停在第 3 页，两侧都可翻；点页码外的两端方钮，数字与读屏播报同步变化。

<Demo label="分页">
    <EfPagination
        :page-count="12"
        :default-page="3"
        style="max-width: 360px;"
    />
</Demo>

## 受控与跳页

`v-model:page` 绑定当前页；`jump` 把页码换成输入框，回车或失焦跳页，Esc 还原。

点输入框直接键入页码：只收数字，回车提交、Esc 放弃、失焦也会提交；下面的文字显示绑定后的页。

<Demo label="受控与跳页">
    <div style="display: flex; flex-direction: column; gap: 12px; max-width: 360px;">
        <EfPagination
            v-model:page="page"
            :page-count="128"
            jump
        />
        <span style="font-size: 12px; color: var(--ef-ink-secondary);">
            当前第 {{ page }} 页
        </span>
    </div>
</Demo>

## 尺寸

`size="lg"` 是 56px 高的一档，适合放在页面底部；默认 48px。

同一组数据换成大号后，方钮从 40px 长到 48px，图标也大一档。

<Demo label="大号">
    <EfPagination
        :page-count="8"
        size="lg"
        style="max-width: 360px;"
    />
</Demo>

## 边界：只有一页与越界页码

`pageCount` 最小按 1 处理，两个方钮同时禁用；`page` / `defaultPage` 超出范围时一律夹回 `1..pageCount`，不会出现 `00 / 12`。

<Demo label="只有一页">
    <EfPagination
        :page-count="1"
        style="max-width: 360px;"
    />
</Demo>

把 `default-page` 传成 999，组件会夹回第 12 页；页码永远落在 `1..pageCount` 内。

<Demo label="越界夹回">
    <EfPagination
        :page-count="12"
        :default-page="999"
        style="max-width: 360px;"
    />
</Demo>

## 取消跳页

跳页输入框里按 `Esc` 放弃这次输入、还原成当前页；回车或点别处才提交。

<Demo label="输入与取消">
    <EfPagination
        v-model:page="page"
        :page-count="128"
        jump
        style="max-width: 360px;"
    />
</Demo>

## 用法

```vue
<script setup lang="ts">
import { ref } from "vue";
import { EfPagination } from "endfield-vue";

const page = ref(1);
</script>

<template>
    <EfPagination
        v-model:page="page"
        :page-count="128"
        jump
        @change="(value) => console.log(value)"
    />
</template>
```

## API

### Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| page | `number` | — | 受控的当前页，从 1 起 |
| defaultPage | `number` | `1` | 非受控时的初始页 |
| pageCount | `number` | — | 总页数（必填） |
| jump | `boolean` | `false` | 页码处换成输入框 |
| size | `"md" \| "lg"` | `"md"` | 条高 48 或 56px |
| prevLabel / nextLabel | `string` | `"上一页"` / `"下一页"` | 方钮的可访问名称 |
| jumpLabel | `string` | `"跳到第几页"` | 跳页输入框的可访问名称 |
| pageLabel | `(page, total) => string` | `第 n 页，共 m 页` | 读屏听到的当前位置 |
| label | `string` | `"分页"` | 导航地标的名称 |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| update:page | `number` | 页码变化，配合 `v-model:page` |
| change | `number` | 同上，语义化别名 |

### Slots

没有插槽：页码、跳页输入框与两端方钮都由组件渲染。

## 尺寸对照

| `size` | 条高 | 方钮 | 图标 | 页码字号 | 适合 |
| --- | --- | --- | --- | --- | --- |
| `md` | 48px | 40px | 20px | 16px，容器 ≥ 18rem 时 20px | 列表页中部、面板底部 |
| `lg` | 56px | 48px | 24px | 同上 | 页面最底部、独立的结果页 |

一页就能放下时不要显示分页；页数达到两三位数时也不要改成"每页显示全部"，用跳页更省空间。

## 状态与交互

| 状态 | 表现 |
| --- | --- |
| 默认 | 浅灰斜纹条，两端是 `--ef-surface-raised` 方钮 + `--shadow-sm` |
| 悬停（可翻） | 方钮底色换 `--ef-action`、图标换 `--ef-on-action` |
| 按下 | 方钮底色换 `--ef-action-pressed` |
| 焦点-可见 | 方钮与输入框都是 `2px var(--ef-focus)`，`offset: 2px` |
| 禁用 | 字色 `--ef-ink-disabled`、底 `--ef-surface-sunken`、去阴影、`not-allowed` |
| 跳页输入 | 底边线悬停变 `--ef-ink-secondary`、聚焦变 `--ef-ink` |
| 边界 | 第 1 页禁用"上一页"，最后一页禁用"下一页"；只有一页时两侧同时禁用 |

## 键盘

| 按键 | 行为 |
| --- | --- |
| `Tab` / `Shift+Tab` | 上一页 → 跳页输入框（或页码占位）→ 下一页 |
| `Enter` / `Space` | 触发聚焦的方钮 |
| `Enter`（输入框内） | 提交键入的页码，越界夹回 |
| `Esc`（输入框内） | 放弃本次输入，显示还原成当前页 |
| 数字键 | 只接受数字，长度允许比页码多一位，便于先输入再提交 |

## 无障碍

- 根节点是 `<nav aria-label="分页">`；名称可通过 `label` 改，一页里有两个分页时要区分。
- 方钮是纯图标按钮，分别由 `prevLabel` / `nextLabel` 命名，禁用时用原生 `disabled`。
- 可见的 `01 / 12` 设成 `aria-hidden`，旁边用 `aria-live="polite"` 播报"第 1 页，共 12 页"；自定义文案走 `pageLabel`。
- 跳页输入框有 `jumpLabel` 与 `inputmode="numeric"`，读屏会提示"跳到第几页"。

## 设计说明

- **不铺一串数字**：页码多时数字按钮会挤成噪音。这里只给"上一页 / 下一页"和当前位置，要跳页就展开输入框。
- **补零与等宽**：页码用 `font-variant-numeric: tabular-nums`，翻页时数字不抖；位数由总页数决定。
- **看得见与读得到分开**：可见的 `01 / 12` 对读屏隐藏，旁边放一句 `aria-live="polite"` 的完整描述，翻页时播报。
- 越界页码一律夹回 `1..pageCount`；只有一页时两个方钮都禁用。
- 高对比模式下条底与斜纹消失，组件用 `forced-colors` 补一圈线，仍然看得出是一整条。
- **几何。** 条内边距左右 4px；方钮与条同高减 8px（40 / 48px），圆角 `--radius-sm`；页码与总页数间距 8px；页码至少补到两位。
- **动效。** 方钮只过渡 `background-color` 与 `color`，`--duration-fast`（200ms）+ `--ease-standard`；翻页时数字不滑动，靠等宽数字保持不抖。
- **令牌。** 条底 `--ef-surface-muted` + `ef-hatch` 斜纹；方钮 `--ef-surface-raised`；悬停 `--ef-action` / `--ef-on-action`；页码用 `--font-display`，总页数用 `--ef-ink-secondary`。

## 相关

- [胶囊导航](/components/navigator)：条目少、只需要前后翻时用它，不必显示总页数。
- [表格](/components/table)：分页通常挂在表格下方，与表头、行样式共用一套密度。
- [列表](/components/list)：长列表配分页时，行高与分页条高度要保持同一档。
