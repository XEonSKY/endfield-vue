---
title: 数据行 DataRow
description: 浅色画布上的深色数据行带：类目色条、收藏圆、走势图、当前值与参考值。
---

<script setup>
import { reactive } from "vue";

const favorites = reactive({
    a: true,
    b: false,
    c: false
});

const columns = {
    name: "项目",
    trend: "走势",
    value: "当前",
    reference: "参考"
};

const output = [12, 14, 13, 16, 15, 19, 22, 20, 24];
const load = [8, 12, 18, 15, 21, 19, 17, 23, 26];
const drain = [22, 20, 18, 16, 14, 15, 12, 9, 6];
</script>

# 数据行 DataRow

游戏内数据面板的范式：浅色画布上一条条深色的行，语义是一张表格。

## 完整行带

列头由 `columns` 给：`trend` 与 `reference` 不给就没有那一列，容器变窄时会逐列收起。当前值按 `tone` 着色，正负号由使用方连同数值一起传。

<Demo label="完整表格：列头与三行数据">
    <EfDataRowList
        label="资源产出"
        :columns="columns"
        style="width: 100%; max-width: 680px;"
    >
        <EfDataRow
            v-model:favorite="favorites.a"
            name="聚合纤维"
            category-color="var(--color-special)"
            :series="output"
            tone="info"
            value="+24.8"
            reference="20.0"
        />
        <EfDataRow
            v-model:favorite="favorites.b"
            name="冷却剂"
            category-color="var(--color-region)"
            :series="load"
            tone="accent"
            value="−9.2"
            reference="12.0"
        />
        <EfDataRow
            v-model:favorite="favorites.c"
            name="源石碎片"
            category-color="var(--color-notice)"
            :series="drain"
            tone="danger"
            value="−31.5"
            reference="6.0"
        />
    </EfDataRowList>
</Demo>

## 不同 tone 与窄容器

`info` 是产出、正向（蓝），`accent` 是消耗、关注（黄），`danger` 是超支、异常（红），`neutral` 不表态。行本身不可点，行里已经有收藏按钮。列宽由容器查询决定：窄于 384px 收起参考值列，窄于 512px 再收起走势列。

<Demo label="四种语气与窄容器">
    <div style="display: grid; gap: 16px; width: 100%; max-width: 420px;">
        <EfDataRowList
            label="单列数值"
            :columns="{ name: '项目', value: '当前', reference: '参考' }"
        >
            <EfDataRow
                name="铜线圈"
                tone="info"
                value="+12"
                reference="10"
            />
            <EfDataRow
                name="电解液"
                tone="accent"
                value="−4"
                reference="6"
            />
            <EfDataRow
                name="废料"
                tone="danger"
                value="−18"
                reference="2"
            />
            <EfDataRow
                name="备件"
                value="0"
                reference="0"
            />
        </EfDataRowList>
    </div>
</Demo>

## 静态收藏与自定义列名

只传 `favorite` 而不绑 `v-model:favorite` 时，收藏是一个静态标记：读屏会在名称后补一句"（已收藏）"，但点不动。列名可以完全走插槽，此时不传 `columns` 也会画出列头。

<Demo label="只读收藏 + 插槽列头">
    <EfDataRowList label="静态清单">
        <template #name>
            项目
        </template>
        <template #value>
            结余
        </template>
        <EfDataRow
            name="回收的聚合纤维"
            favorite
            category-color="var(--color-special)"
            value="+240"
        />
        <EfDataRow
            name="待校准的冷却剂"
            label="备用的冷却剂"
            value="−12"
            tone="accent"
        />
        <EfDataRow
            name="未登记废料"
            value="−8"
            tone="danger"
        />
    </EfDataRowList>
</Demo>

第二行同时给了 `name` 与 `label`，`name` 优先；收藏圆只出现在第一行，且没有 `aria-pressed`（它不是按钮）。

## 窄容器：逐列收起

列头与数据行共用同一套子网格，容器变窄时先收参考值、再收走势，列头跟着一起收，不会出现"有表头没数据"的错位。

<Demo label="280px：只剩名称与当前值">
    <div style="width: 280px; max-width: 100%;">
        <EfDataRowList
            label="窄容器示例"
            :columns="columns"
        >
            <EfDataRow
                name="聚合纤维"
                category-color="var(--color-special)"
                :series="output"
                tone="info"
                value="+24.8"
                reference="20.0"
            />
            <EfDataRow
                name="冷却剂"
                category-color="var(--color-region)"
                :series="load"
                tone="accent"
                value="−9.2"
                reference="12.0"
            />
        </EfDataRowList>
    </div>
</Demo>

## 自定义数值内容

`#value` 与 `#reference` 可以放复合内容（数值 + 单位 + 小标签），但保持右对齐与等宽数字，列才不会看起来歪。

<Demo label="自定义数值：数值加单位">
    <EfDataRowList
        label="自定义数值"
        :columns="{ name: '项目', value: '库存', reference: '上限' }"
    >
        <EfDataRow
            name="压缩口粮"
            :value="'1,240'"
            reference="2,000"
            tone="info"
        >
            <template #value>
                1,240
                <span style="color: var(--ef-ink-tertiary); font-size: var(--text-xs);">箱</span>
            </template>
        </EfDataRow>
        <EfDataRow
            name="医用酒精"
            value="86"
            reference="120"
            tone="accent"
        >
            <template #reference>
                120（下限 60）
            </template>
        </EfDataRow>
    </EfDataRowList>
</Demo>

## 用法

```vue
<script setup lang="ts">
import { EfDataRow, EfDataRowList } from "endfield-vue";

const columns = {
    name: "项目",
    trend: "走势",
    value: "当前",
    reference: "参考"
};
</script>

<template>
    <EfDataRowList
        label="资源产出"
        :columns="columns"
    >
        <EfDataRow
            name="聚合纤维"
            category-color="var(--color-special)"
            :series="[12, 14, 13, 16, 15, 19]"
            tone="info"
            value="+24.8"
            reference="20.0"
        />
    </EfDataRowList>
</template>
```

## API

### Props（EfDataRowList）

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `label` | `string` | — | 这张表的名称，读屏会读出来 |
| `columns` | `{ name: string; trend?: string; value: string; reference?: string }` | — | 列名；有没有走势列、参考值列也由它决定；不传就不画列头 |

### Props（EfDataRow）

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `name` | `string` | — | 这一行的名称 |
| `label` | `string` | — | `name` 的别名 |
| `categoryColor` | `string` | — | 左缘 4px 类目色条，传 CSS 颜色值，通常用令牌变量 |
| `favorite` | `boolean` | — | 收藏；绑了 `v-model:favorite` 时是可切换按钮，否则是静态标记 |
| `favoriteLabel` | `string` | `"收藏"` | 收藏按钮的可访问名称 |
| `series` | `number[]` | — | 走势数据；表头没有走势列时不显示 |
| `value` | `string` | — | 当前值 |
| `tone` | `"neutral" \| "info" \| "accent" \| "danger"` | `"neutral"` | 当前值的含义与颜色 |
| `reference` | `string` | — | 参考值；表头没有参考值列时不显示 |

### Slots

| 插槽 | 说明 |
| --- | --- |
| `EfDataRowList` `#name` / `#trend` / `#value` / `#reference` | 覆盖列名 |
| `EfDataRow` `#name` / `#value` / `#reference` | 覆盖对应的内容 |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:favorite` | `favorite: boolean` | 配合 `v-model:favorite` |
| `favorite-change` | `favorite: boolean` | 收藏状态变了 |

## 状态与交互

| 状态 | 表现 |
| --- | --- |
| 默认行 | 深色底、1px 边线、最小高度 44px；行本身没有 hover 与点击 |
| 类目色条 | 左缘 4px 实色，由 `categoryColor` 决定；没有色条时左内边距仍是 16px |
| 未收藏 | 16px 空心圆环，边线 `--ef-ink-tertiary` |
| 已收藏（可切换） | 实心行动色圆；按钮带 `aria-pressed="true"` |
| 已收藏（静态） | 同样的实心圆，但不是按钮；名称后追加读屏文字"（已收藏）" |
| hover（收藏按钮） | 无独立底色，只有光标变化；圆点不放大 |
| focus-visible | 2px 焦点环，偏移 4px（点击区已用伪元素补到 36px） |
| active | 无单独按下样式，切换在点击后一次性落定 |
| 窄容器 | 384px 以下隐藏参考值列，512px 以下隐藏走势列；子网格同步收缩 |
| 走势数据不足 | `series` 少于两个点时走势列留空，不画半截线 |

键盘：

- `Tab`：只经过收藏按钮（若可切换）；行本身不进入 Tab 顺序。
- `Enter` / `Space`：切换收藏，发出 `update:favorite` 与 `favorite-change`。
- 方向键、`Home` / `End`：无行为；这不是可编辑的表格。

## 无障碍

- 外层是 `role="table"` 并以 `label` 命名；列头 `columnheader`、名称 `rowheader`、数值与参考值 `cell`。读屏能把数值和列名对上。
- 收藏按钮带 `aria-pressed`；只读收藏用视觉隐藏的"（已收藏）"补足语义，圆形本身 `aria-hidden`。
- 正负号必须写进 `value` 文本（如 `−9.2`），不能只靠 tone 的颜色表达盈亏。
- 类目色条 `aria-hidden`，它只是视觉分组；需要区分类目时在名称里写出来。

## 设计说明

- **语义是表格，但不用真 `<table>`**：行间的缝、整行的底和行内的按钮用它很难画，所以用 `role="table"` 与 CSS 子网格对齐。
- **几何**：外层画布 `--ef-surface-sunken`、内边距 12px；行最小高度 44px、行底 `--ef-surface`、1px `--ef-line`、行间距 6px；左内边距 16px，类目色条宽 4px。
- **列头**：24px 高、胶囊圆角、`--ef-surface-muted` 底；列名 `--text-xs`，之间用 1px、12px 高的短竖线分隔，竖线画在缝里、截断写在内层。
- **数值**：`--font-tech`、700、`tabular-nums`、右对齐；参考值同字体但不加粗、用 `--ef-ink-secondary`。
- **断点**：384px 显示参考值列，512px 显示走势列；用容器查询而不是媒体查询，嵌在侧栏时也成立。
- **颜色之外还有形状**：已收藏是实心黄圆，未收藏是空心圆环；当前值的正负号由使用方连同数值一起传。
- **行底是 `neutral-950`**：为了让蓝色与红色的数字在深色底上仍达到 4.5:1，比更浅的深灰更稳。
- **令牌**：`--ef-surface`、`--ef-surface-sunken`、`--ef-surface-muted`、`--ef-line`、`--ef-line-strong`、`--ef-ink`、`--ef-ink-secondary`、`--ef-ink-tertiary`、`--ef-action`、`--ef-info`、`--ef-accent-ink`、`--ef-danger`。

- **无障碍落点**：列头是 `columnheader`、名称是 `rowheader`、数值是 `cell`；收藏按钮带 `aria-pressed`，点击区补到 36px。

## 相关

- [走势图 Sparkline](/components/sparkline)：数据行的走势列内部就是它，单独使用时看这一页。
- [表格 Table](/components/table)：需要排序、选择、展开行时用 Table；DataRow 只做只读的数据带。
- [统计 Stat](/components/stat)：单个数值的强调展示用 Stat，多行对照才用 DataRow。
