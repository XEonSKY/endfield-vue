---
title: 列表 List
description: 列表容器与行：细线分隔或深色行带，支持选中、完成态、链接与整行按钮。
---

<script setup lang="ts">
import { ref } from "vue";

const picks = ref(["07"]);
const items = [
    { id: "07", title: "北段管廊测绘", description: "10 月 08 日 · 三号小队", value: "进行中" },
    { id: "08", title: "荒原站补给清点", description: "10 月 09 日 · 后勤组", value: "待开始" },
    { id: "09", title: "旧城断面扫描", description: "10 月 07 日 · 二号小队", value: "已完成", completed: true }
];
const emptyItems: { id: string; title: string }[] = [];

function toggle(id: string): void {
    picks.value = picks.value.includes(id)
        ? picks.value.filter((item) => item !== id)
        : [...picks.value, id];
}
</script>

# 列表 List

列表容器与行。`plain` 用细线分隔，`band` 是浅色画布上一条条固定深色的行。

## 基础列表

行首可以放图标或日期块，行尾放数值或状态，标题下可以带一行次要说明。行高 `md` 是 48px。

<Demo label="细线分隔">
    <EfList style="width: 100%; max-width: 560px;">
        <EfListRow>
            <template #start>07</template>
            <template #end>进行中</template>
            北段管廊测绘
            <template #description>10 月 08 日 · 三号小队</template>
        </EfListRow>
        <EfListRow>
            <template #start>08</template>
            <template #end>待开始</template>
            荒原站补给清点
            <template #description>10 月 09 日 · 后勤组</template>
        </EfListRow>
        <EfListRow completed>
            <template #start>09</template>
            <template #end>已完成</template>
            旧城断面扫描
            <template #description>10 月 07 日 · 二号小队</template>
        </EfListRow>
    </EfList>
</Demo>

## 行带与选中

`band` 是局部暗色主题：选中行整行反转成白底墨字，行与行之间留 6px 缝。整行可点时把它渲染成按钮或链接，一格里只放一个可点击元素。

<Demo label="行带与多选">
    <EfList
        variant="band"
        style="width: 100%; max-width: 560px;"
    >
        <EfListRow
            v-for="item in items"
            :key="item.id"
            :selected="picks.includes(item.id)"
            :completed="item.completed"
            @click="toggle(item.id)"
        >
            <template #start>{{ item.id }}</template>
            <template #end>{{ item.value }}</template>
            {{ item.title }}
            <template #description>{{ item.description }}</template>
        </EfListRow>
    </EfList>
</Demo>

## 空列表

列表没有数据时不要留一块空白：用 `EfEmptyState` 说明为什么为空、下一步做什么。列表容器本身不画外框，空态自己带虚线。

<Demo label="空态">
    <EfList
        v-if="emptyItems.length > 0"
        style="width: 100%; max-width: 560px;"
    >
        <EfListRow
            v-for="item in emptyItems"
            :key="item.id"
        >
            {{ item.title }}
        </EfListRow>
    </EfList>
    <div
        v-else
        style="width: 100%; max-width: 560px;"
    >
        <EfEmptyState
            title="还没有行动记录"
            description="小队回传后会自动写入这里。"
            :show-icon="false"
            :level="4"
        >
            <template #action>
                <EfButton
                    variant="control"
                    size="sm"
                >
                    手动导入
                </EfButton>
            </template>
        </EfEmptyState>
    </div>
</Demo>

## 禁用与链接行

链接行传 `href`，按钮行传 `@click`；两者都不传时是纯展示的 `div`。`disabled` 的链接会去掉地址但保留链接角色，读屏仍能读出"不可用"。

<Demo label="禁用与链接">
    <EfList style="width: 100%; max-width: 560px;">
        <EfListRow href="#list">
            <template #end>可打开</template>
            北段管廊测绘
        </EfListRow>
        <EfListRow
            href="#list"
            disabled
        >
            <template #end>已归档</template>
            旧城断面扫描
        </EfListRow>
        <EfListRow
            disabled
            @click="toggle('07')"
        >
            <template #end>不可点</template>
            荒原站补给清点
        </EfListRow>
    </EfList>
</Demo>

## 紧凑行

`size="sm"` 是 40px 行高，只放标题与行尾状态；需要两行说明时还是用 `md`。

<Demo label="小号行">
    <EfList
        style="width: 100%; max-width: 480px;"
        variant="band"
    >
        <EfListRow size="sm">
            <template #end>62%</template>
            仓容
        </EfListRow>
        <EfListRow size="sm">
            <template #end>1.2 MW</template>
            输出
        </EfListRow>
        <EfListRow size="sm">
            <template #end>稳定</template>
            链路
        </EfListRow>
    </EfList>
</Demo>

## 用法

```vue
<script setup lang="ts">
import { EfList, EfListRow } from "endfield-vue";
</script>

<template>
    <EfList variant="band">
        <EfListRow
            selected
            @click="open('07')"
        >
            <template #start>07</template>
            <template #end>进行中</template>
            北段管廊测绘
            <template #description>10 月 08 日 · 三号小队</template>
        </EfListRow>
        <EfListRow href="/reports/08">
            <template #end>待开始</template>
            荒原站补给清点
        </EfListRow>
    </EfList>
</template>
```

## API

### Props（EfList）

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `variant` | `"plain" \| "band"` | `"plain"` | 细线分隔 / 深色行带 |

### Props（EfListRow）

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `selected` | `boolean` | `false` | 选中：浅灰底 + 左缘黄条 + 标题加粗；band 里整行反转 |
| `completed` | `boolean` | `false` | 已完成：整行降一档对比，读屏多读一句"已完成" |
| `completedWord` | `string \| null` | `"DONE"` | 完成态的描边词；`null` 去掉 |
| `size` | `"sm" \| "md"` | `"md"` | 行高 40 / 48px |
| `href` | `string` | — | 传了就整行渲染成链接 |
| `target` | `string` | — | 链接的 target |
| `rel` | `string` | — | 链接的 rel |
| `disabled` | `boolean` | `false` | 禁用：按钮原生禁用，链接去掉地址但保留链接角色 |

`class`、`style` 与其余属性落在最外层的 `<li>` 上；`@click` 只用来决定是否渲染成按钮，不会重复绑到 `<li>` 上。

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `click` | `event: MouseEvent` | 整行被点击；没有 `href` 且有监听时才渲染成按钮 |

`EfList` 没有事件。

### Slots

| 插槽 | 说明 |
| --- | --- |
| `default` | 标题；`EfList` 的默认插槽放若干 `EfListRow` |
| `start` | 行首：图标、日期块、缩略图 |
| `description` | 标题下的次要说明 |
| `end` | 行尾：数值或状态，等宽右对齐 |

## 状态与交互

| 状态 | plain | band |
| --- | --- | --- |
| 默认 | 透明底，行间 1px `--ef-line` | 深色行、行间 6px 缝 |
| 悬停（可点） | 底色加深到 `surface-muted` | 行底色提亮一档 |
| 按下 | 再深一档 | 再提亮一档 |
| 选中 | 浅灰底 + 左缘 3px 行动色条 + 标题加粗 | 整行反转成白底墨字 |
| 完成态 | 整行降一档对比，行尾前一个描边词 | 同左 |
| 禁用 | 字色禁用、`not-allowed`，不可点 | 同左 |
| 键盘聚焦 | 2px 焦点环，向外 2px | 同左 |

## 键盘

| 按键 | 行为 |
| --- | --- |
| `Tab` | 依次经过每一行的按钮或链接；纯展示行不占停靠点 |
| `Enter` | 按钮行触发点击；链接行跳转 |
| `Space` | 按钮行触发点击；链接行不响应（原生行为） |

列表本身不支持方向键漫游：它是有序的一列，没有网格的二维关系；需要方向键浏览矩阵时用 [物品格 ItemSlot](/components/item-slot)。

## 无障碍

- 结构是 `<ul>` / `<li>`，读屏会报"列表，N 项"。
- 链接行有 `aria-current`（选中时），按钮行有 `aria-pressed`；禁用链接保留 `role="link"` 与 `aria-disabled`。
- 完成态有文字替代：描边词只是装饰（`aria-hidden`），读屏另有一句"（已完成）"。
- 一格里只放一个可点击元素：不要在行里再嵌按钮，否则 Tab 要停两次。
- 行首 / 行尾的纯图标要 `aria-hidden="true"`，或已经在文字里表达过。

## 设计说明

- **一条行只表达一个层级**：列表不做树形缩进，需要层级用折叠面板或另开一页。
- **选中不等于类目**：左缘黄条只表示选中；类目用行首的小色块或图标。
- **完成态有文字替代**：描边词只是装饰（`aria-hidden`），读屏另有一句"已完成"。
- **几何**：`md` 最小高 48px、`sm` 40px，左右内边距 16px；标题 `--text-sm`、行尾用 `--font-tech` 等宽。
- **band** 是局部暗色主题：外层 `surface-sunken` 画布、内边距 12px、行间 6px 缝；选中行切到 `data-theme="light"`。

## 相关

- [物品格 ItemSlot](/components/item-slot)：二维矩阵，整组只占一个 Tab 停靠点。
- [空状态 EmptyState](/components/empty-state)：列表没有数据时的占位。
- [数据行 DataRow](/components/data-row)：键值对排列，不是可选中的列表。
