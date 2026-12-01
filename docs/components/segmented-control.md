---
title: 分段选择 SegmentedControl
description: 两到五个值里选一个，选项并排在一条轨道里；单选语义、方向键切换、选中块滑动。
---

<script setup lang="ts">
import { ref } from "vue";

const range = ref("7d");
const scale = ref("m");
const rate = ref("normal");
const view = ref("map");
</script>


# 分段选择 SegmentedControl

选项一眼看得全时用它；切换的是下面显示哪一块内容时用页签。

## 基础用法

三个时间段共用一条轨道，选中块是反转的墨色，换段时滑过去（200ms），文字不加粗，避免整条宽度跳动。

<Demo label="基础用法">
    <EfSegmentedControl v-model:value="range">
        <EfSegment value="1d">1 天</EfSegment>
        <EfSegment value="7d">7 天</EfSegment>
        <EfSegment value="30d">30 天</EfSegment>
    </EfSegmentedControl>
</Demo>

## 尺寸与画法

`size` 分 32 / 40 / 56px 三档，`variant` 分凹陷轨道与四边描边；下面同时展示 `sm` + `outline` 与 `lg` + `sunken`，最后一段单独禁用。

<Demo label="尺寸与画法">
    <div style="display: flex; flex-direction: column; gap: 16px; align-items: flex-start">
        <EfSegmentedControl v-model:value="scale" size="sm" variant="outline">
            <EfSegment value="s">小</EfSegment>
            <EfSegment value="m">中</EfSegment>
            <EfSegment value="l">大</EfSegment>
        </EfSegmentedControl>
        <EfSegmentedControl v-model:value="scale" size="lg">
            <EfSegment value="s">小</EfSegment>
            <EfSegment value="m">中</EfSegment>
            <EfSegment value="l" disabled>大（锁定）</EfSegment>
        </EfSegmentedControl>
    </div>
</Demo>

## 放进字段

放进 `EfField` 后，标签、帮助文字与 `required` 自动关联；`name` 让选中值随表单提交。

<Demo label="放进字段">
    <EfField label="刷新频率" help="影响遥测数据的采样间隔。">
        <EfSegmentedControl v-model:value="rate" name="rate">
            <EfSegment value="fast">实时</EfSegment>
            <EfSegment value="normal">标准</EfSegment>
            <EfSegment value="slow">省电</EfSegment>
        </EfSegmentedControl>
    </EfField>
</Demo>

## 图标与只有图标

`#icon` 放在文字左边；只有图标时每一段必须给 `aria-label`，否则读屏只报「单选按钮」，不知道是哪个视图。

<Demo label="图标与只有图标">
    <div style="display: flex; flex-direction: column; gap: 16px; align-items: flex-start;">
        <EfSegmentedControl
            v-model:value="view"
            aria-label="视图模式"
        >
            <EfSegment value="map">
                <template #icon>
                    <Crosshair />
                </template>
                地图
            </EfSegment>
            <EfSegment value="list">
                <template #icon>
                    <Menu />
                </template>
                列表
            </EfSegment>
        </EfSegmentedControl>
        <EfSegmentedControl
            v-model:value="view"
            aria-label="视图模式（仅图标）"
        >
            <EfSegment
                value="map"
                aria-label="地图"
            >
                <template #icon>
                    <Crosshair />
                </template>
            </EfSegment>
            <EfSegment
                value="list"
                aria-label="列表"
            >
                <template #icon>
                    <Menu />
                </template>
            </EfSegment>
        </EfSegmentedControl>
    </div>
</Demo>

## 整条禁用与未选中

`disabled` 放在轨道上会关掉全部选项；不传 `value` / `default-value` 时没有任何一段被选中，选中块不出现。

<Demo label="整条禁用与未选中">
    <div style="display: flex; flex-direction: column; gap: 16px; align-items: flex-start;">
        <EfSegmentedControl
            disabled
            aria-label="已锁定的视图"
        >
            <EfSegment value="map">地图</EfSegment>
            <EfSegment value="list">列表</EfSegment>
        </EfSegmentedControl>
        <EfSegmentedControl aria-label="尚未选择的视图">
            <EfSegment value="map">地图</EfSegment>
            <EfSegment value="list">列表</EfSegment>
        </EfSegmentedControl>
    </div>
</Demo>

## 用法

```vue
<script setup lang="ts">
import { ref } from "vue";

const range = ref("7d");
</script>

<template>
    <EfSegmentedControl v-model:value="range">
        <EfSegment value="1d">1 天</EfSegment>
        <EfSegment value="7d">7 天</EfSegment>
        <EfSegment value="30d">30 天</EfSegment>
    </EfSegmentedControl>
</template>
```

## Props — SegmentedControl

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| value | `string` | — | 受控的当前值 |
| defaultValue | `string` | — | 非受控时的初始值 |
| name | `string` | 自动生成 | 表单字段名，选中值随表单提交 |
| size | `sm` / `md` / `lg` | `md` | 32 / 40 / 56px 高 |
| variant | `sunken` / `outline` | `sunken` | 轨道的两种画法 |
| disabled | `boolean` | 跟随 Field | 整条禁用 |
| required | `boolean` | 跟随 Field | 必填 |
| invalid | `boolean` | 跟随 Field | 错误态 |

## Props — Segment

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| value | `string` | — | 这一段代表的值 |
| disabled | `boolean` | 跟随整条 | 单独禁用这一段 |

## Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| update:value | `string` | 选中值变化 |
| change | `string` | 选中值变化 |

## Slots — SegmentedControl

| 插槽 | 说明 |
| --- | --- |
| default | 若干 `EfSegment`；只放它，不要塞别的元素 |

## Slots — Segment

| 插槽 | 说明 |
| --- | --- |
| default | 这一段文字 |
| icon | 文字左边的图标；只有图标时要给 `aria-label` |

## 尺寸与画法对照

| `size` | 轨道高 | 字号 | 适合 |
| --- | --- | --- | --- |
| `sm` | 32px | 14px | 工具条、面板标题旁 |
| `md` | 40px | 16px | 默认；表单与筛选 |
| `lg` | 56px | 20px | 页面级视图切换、触屏 |

| `variant` | 画法 | 适合 |
| --- | --- | --- |
| `sunken` | 凹陷底 + 2px 底边线 | 表单里与输入框并排 |
| `outline` | 四边 1px 描边、页面底色 | 工具条、浅色卡片上 |

选项超过五个、或每项需要一行说明时改用 `EfRadio`；切换的是下面显示哪一块内容时用 `EfTabs`。

## 状态与交互

| 状态 | 表现 |
| --- | --- |
| 默认 | 选项文字 `--ef-ink-secondary`、500 字重；轨道凹陷或描边 |
| 悬停（未选中） | 选项底上一层 5% 墨色，文字变 `--ef-ink` |
| 选中 | 反转墨块 + `--ef-ink-inverse` 文字；墨块换段时滑动 200ms |
| 焦点-可见 | 焦点环 `2px var(--ef-focus)`、`offset: 2px`，z-index 提到相邻段之上 |
| 禁用（整条） | 轨道边线 `--ef-line`，选项 `not-allowed`；聚焦墨线不画 |
| 禁用（单段） | 未选中段文字 `--ef-ink-disabled`；选中且禁用时墨块换 `--ef-disabled`、字 `--ef-on-disabled` |
| 错误 | 轨道边线 `--ef-danger`，聚焦墨线不画，避免盖住红线 |
| 未选中 | 没有选中块；所有段都是次级字色 |

## 键盘

| 按键 | 行为 |
| --- | --- |
| `Tab` / `Shift+Tab` | 整条只停一次，落在选中段（未选中时落在第一段） |
| `←` / `→` / `↑` / `↓` | 在段之间移动并立即选中，到头绕回另一端（原生单选组行为） |
| `Space` | 选中当前聚焦段 |

## 无障碍

- 轨道是 `role="radiogroup"`，名称来自 `EfField` 的标签或调用方的 `aria-label` / `aria-labelledby`。
- 每一段里是真实 `<input type="radio">`，`name` 由轨道统一给；`required` / `invalid` / `disabled` 会下发到每个输入。
- 只有图标时每一段必须给 `aria-label`；有文字时图标 `aria-hidden`，名称取文字。
- 高对比模式下选中块改用 `Highlight` / `HighlightText`，禁用段用 `GrayText`。

## 设计说明

- **语义是单选组**：每一段里是一个真的单选按钮，方向键换值、`Tab` 只停一次、带 `name` 随表单提交。
- **选中不加粗**：加粗会让这一段变宽、整条跟着跳。选中靠的是填充反转，墨块单独一层，换段时滑过去（200ms）。
- **等宽**：各段按最宽的那一段定宽；放不下时文字截断成省略号，不换行。
- **高对比模式**：墨块改用系统的 `Highlight` / `HighlightText`，选中又禁用的用 `GrayText`，未选中的禁用段字色写明 `GrayText`。
- 用法边界：两到五个短选项用分段选择；要带说明、要竖排、多于五个用单选或下拉；切换内容用页签。
- **几何。** 轨道内边距 2px；三档高 32 / 40 / 56px，字号 14 / 16 / 20px；段内边距 16px（`sm` 12px、`lg` 24px）；段间距 0，靠选中块与底色分区。
- **动效。** 选中块的位置与宽度都量出来，滑动 `--duration-fast`（200ms）+ `--ease-standard`；文字颜色不变宽，避免整条抖动。
- **令牌。** 凹陷轨道 `--ef-surface-sunken`、底部 2px `--ef-line-strong`；选中块 `--ef-surface-inverse`；聚焦墨线 `--ef-ink`。

## 相关

- [单选框](/components/radio)：需要竖排、每项带说明或多选一时用它。
- [页签](/components/tabs)：切换的是下面整块内容、需要可深链接时用页签。
- [工具栏](/components/toolbar)：分段选择常作为工具栏里的一组视图开关。