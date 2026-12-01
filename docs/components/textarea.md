---
title: 多行文本 Textarea
description: 多行输入：凹陷底与四边描边两种画法、字数统计、随内容自动增高，以及只读 / 禁用 / 错误态。
---

<script setup lang="ts">
import { ref } from "vue";

const note = ref("");
const log = ref("12:04 供电恢复\n12:07 通讯链路恢复");
const report = ref("冷却泵压力异常");
const limited = ref("");
const fixed = ref("11 月 28 日 18:40，北段管廊温度回落至 21.4 °C，已恢复常规巡检。");
</script>

# 多行文本 Textarea

最少三行；需要填写长说明、备注、交接记录时用它。

## 基础用法

默认是 `sunken`：凹陷底 + 2px 底边线。`show-count` 在右下角显示字数，有 `max-length` 时显示成 `12 / 200`。

<Demo label="基础：字数统计">
    <div style="width: 360px">
        <EfTextarea
            v-model:value="note"
            placeholder="记录现场情况……"
            show-count
            :max-length="200"
        />
    </div>
</Demo>

## 四边描边与自动增高

`outline` 适合放在凹陷底色的工具条里；`auto-resize` 让高度跟着内容长，同时接管手动拖动。初始高度仍由 `rows` 决定。

<Demo label="描边与自动增高">
    <div style="width: 360px">
        <EfTextarea
            v-model:value="log"
            variant="outline"
            auto-resize
            :rows="2"
            placeholder="粘贴一段日志，框会自己变高。"
        />
    </div>
</Demo>

## 错误状态

`invalid` 把边线换成危险色，并输出 `aria-invalid`；错误原因交给 `EfField` 的 `error` 或一段自己的文字，不能只靠颜色。

<Demo label="错误态：与字段配合">
    <div style="width: 360px">
        <EfField
            label="事故说明"
            :error="report.length < 10 ? '至少写十个字符。' : undefined"
        >
            <EfTextarea
                v-model:value="report"
                :invalid="report.length < 10"
                placeholder="写清楚发生了什么。"
            />
        </EfField>
    </div>
</Demo>

## 只读与禁用

`readonly` 去掉边线、底变透明，但保留原高度与可聚焦性，内容能全选复制；`disabled` 保留外框形状、整体降到灰字色，不接收焦点。

<Demo label="只读与禁用">
    <div style="display: flex; flex-direction: column; gap: 16px; width: 360px;">
        <EfTextarea
            :value="fixed"
            readonly
            :rows="3"
            aria-label="只读记录"
        />
        <EfTextarea
            :value="fixed"
            disabled
            :rows="3"
            aria-label="禁用记录"
        />
    </div>
</Demo>

## 接近上限

字数统计只是数字，不会自己变色；要在接近上限时提醒，得由外部根据长度给出提示文字。下面在超过 180 字时把提示换成危险色。

<Demo label="字数上限与外部提醒">
    <div style="display: flex; flex-direction: column; gap: 8px; width: 360px;">
        <EfTextarea
            v-model:value="limited"
            :max-length="200"
            show-count
            :invalid="limited.length > 180"
            placeholder="最多 200 字"
            aria-label="备注"
            aria-describedby="textarea-limit-hint"
        />
        <p
            id="textarea-limit-hint"
            style="margin: 0; font-size: 13px;"
            :style="{ color: limited.length > 180 ? 'var(--ef-danger)' : 'var(--ef-ink-secondary)' }"
        >
            已写 {{ limited.length }} 字，{{ limited.length > 180 ? "已接近上限。" : "上限 200 字。" }}
        </p>
    </div>
</Demo>

## 用法

```vue
<script setup lang="ts">
import { ref } from "vue";

const note = ref("");
</script>

<template>
    <EfTextarea
        v-model:value="note"
        show-count
        :max-length="200"
    />
</template>
```

## API

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| value | `string` | — | 输入值，配合 `v-model:value` |
| defaultValue | `string` | `""` | 非受控时的初始值 |
| variant | `"sunken" \| "outline"` | `"sunken"` | 凹陷底 + 底边线，或四边描边 |
| showCount | `boolean` | `false` | 右下角显示字数；有 maxLength 时显示成 `12 / 200` |
| autoResize | `boolean` | `false` | 随内容自动增高（手动拖动高度被接管） |
| invalid | `boolean` | — | 错误态；不传时跟随 `EfField` |
| disabled | `boolean` | — | 禁用；不传时跟随 `EfField` |
| required | `boolean` | — | 必填；不传时跟随 `EfField` |
| readonly | `boolean` | `false` | 只读：去掉边线、底变透明 |
| rows | `number` | `3` | 原生 `rows`，也是最小行数 |
| maxLength | `number` | — | 原生 `maxlength`；浏览器会挡住超出输入 |
| id | `string` | 跟随 `EfField` | 原生 `id` |

`class` 与 `style` 落在最外层容器上，其余未声明属性（`placeholder`、`aria-label`、`aria-describedby`）透传给内部的 `<textarea>`。

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| update:value | `string` | 输入值变化，配合 `v-model:value` |
| input | `Event` | 原生 `input` 事件 |
| change | `Event` | 原生 `change` 事件 |

### Slots

无。

## 状态与交互

| 状态 | 表现 |
| --- | --- |
| hover | 未聚焦、未禁用、非错误、非只读时，边线提到 `--ef-ink-secondary` |
| focus-visible | 外框外画 2px `--ef-focus` 环，offset 2px；同时底线从左展开（sunken）或外框从左合拢（outline） |
| active | 无单独按下样式，光标即反馈 |
| disabled | 字色 `--ef-ink-disabled`、边线 `--ef-line`、光标 `not-allowed`，计数同步变灰 |
| readonly | 边线透明、底透明，但保留原高度与可聚焦性；不画聚焦墨线 |
| invalid | 边线 `--ef-danger`，不画聚焦墨线（避免把红色盖掉），输出 `aria-invalid` |
| autoResize | 每次输入先把高度归零再读 `scrollHeight`，缩短时也会跟着变矮；关掉手动拖动 |
| showCount | 数字右下角、等宽、不压在文字上；`aria-hidden`，不参与读屏 |
| 接近上限 | 组件不改变样式，提醒由使用方按长度给出 |

键盘：

- `Tab` / `Shift+Tab`：进入或离开输入区（整块一个停靠点）。
- `Enter`：换行，不提交表单；这与单行输入不同，是原生 textarea 的行为。
- `Ctrl+Enter` / `⌘+Enter`：组件不接管；需要"提交"时由使用方监听 `keydown`。
- `↑` `↓` `←` `→`、`Home` `End`、`Shift+` 选区：全部交给原生文本编辑，组件不拦截。

## 无障碍

- 内部是原生 `<textarea>`，可提交、可聚焦、可被读屏识别为多行文本框；标签请用 `EfField` 或 `aria-label`。
- `invalid` / `required` 分别输出 `aria-invalid` / 原生 `required`；错误原因用 `aria-describedby` 关联。
- 字数统计是 `aria-hidden` 的装饰：读屏用户不需要听每次按键后的数字。确实需要播报余量时，另起一个 `aria-live="polite"` 的区域，只在接近上限时播报。
- `readonly` 与 `disabled` 的语义不同：只读仍可聚焦、可复制，读屏会读"只读"；禁用会从 Tab 顺序里移除。按"能不能改"还是"能不能看"来选择。
- 自动增高不改变输入框的可访问名称与角色，只改高度；不要用 `contenteditable` 替代。

## 设计说明

- **外框与单行输入一致**：`sunken` 是凹陷底 + 2px 底边线，`outline` 是 1px 四边描边；悬停加深、聚焦另画一条墨线从左往右擦出、错误变红。
- **最少三行**：`min-height: calc(3lh + 1rem)`，默认允许纵向拖动；打开 `autoResize` 后改为按内容算高度并关掉手动拖动。
- **字数统计放在文字区域下方**，不压在文字上；`font-tech`、等宽数字、右下角。
- **只读**没有边线、底变透明，但保留同样高度，切换时布局不跳。
- **几何**：内边距 `8px 12px`，行高继承正文；计数区右内边距 12px、下内边距 6px。
- **动效**：边线颜色 150ms `--duration-fast`；聚焦墨线 200ms `--ease-exit`；自动增高逐帧跟随内容，不做补间。
- **令牌**：`--ef-surface-sunken`、`--ef-surface`、`--ef-line`、`--ef-line-strong`、`--ef-ink`、`--ef-ink-secondary`、`--ef-ink-tertiary`、`--ef-ink-disabled`、`--ef-danger`、`--ef-focus`、`--font-tech`。
- **两种外框**：聚焦时墨线从中间擦出，最少三行；高对比模式下用 `GrayText` / `Canvas` 兜底。

## 相关

- [输入框 Input](/components/input)：单行、确切的短文本用它。
- [字段 Field](/components/field)：标签、说明、错误与字数提示组成一组时用它，`disabled` / `invalid` 会自动跟随。
- [标签输入 TagInput](/components/tag-input)：一组长短不一的短词用 TagInput，而不是让用户在一段话里用逗号分隔。
