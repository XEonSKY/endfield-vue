---
title: 步进器 Stepper
description: 加减数字的三段式控件，中间可直接输入；支持 min / max / step、小数取整、按住连续加减与只读 / 禁用 / 错误态。
---

<script setup lang="ts">
import { ref } from "vue";

const qty = ref(3);
const ratio = ref(0.5);
const limit = ref(42);
const offset = ref(0);
const capacity = ref(20);
</script>

# 步进器 Stepper

要一个确切的数时用它：两端方形按钮，中间直接输入，数字等宽加粗。

## 基础用法

中间可以直接键入；输入到一半不打断，失焦或回车时才落定并夹到 `min` / `max` 之间。两端的按钮按住会连续加减。

<Demo label="基础：数量">
    <div style="display: flex; flex-direction: column; gap: 16px; align-items: flex-start">
        <EfStepper
            v-model:value="qty"
            :min="1"
            :max="12"
        />
        <span style="font-size: 13px; color: var(--ef-ink-secondary)">当前数量：{{ qty }}</span>
    </div>
</Demo>

## 小数步长

`step="0.1"` 会按步长的小数位数取整，不会出现 `0.30000000000000004`。三档尺寸 32 / 40 / 56px 与输入框同高。

<Demo label="小数步长与三档尺寸">
    <div style="display: flex; gap: 24px; flex-wrap: wrap; align-items: center;">
        <EfStepper
            v-model:value="ratio"
            :min="0"
            :max="1"
            :step="0.05"
            size="sm"
        />
        <EfStepper
            v-model:value="ratio"
            :min="0"
            :max="1"
            :step="0.1"
            size="lg"
        />
        <span style="font-size: 13px; color: var(--ef-ink-secondary)">比值：{{ ratio.toFixed(2) }}</span>
    </div>
</Demo>

## 错误、禁用与只读

错误态只在数字下方画一条红线，不改变按钮；禁用时整块降到灰字色并禁止输入；只读保留数字与对比度，但不接受键盘与点击。禁用时不画红线（错误已经没有意义）。

<Demo label="错误、禁用、只读">
    <div style="display: flex; gap: 24px; flex-wrap: wrap">
        <EfStepper
            v-model:value="limit"
            :min="0"
            :max="100"
            invalid
        />
        <EfStepper
            v-model:value="limit"
            :min="0"
            :max="100"
            disabled
        />
        <EfStepper
            v-model:value="limit"
            :min="0"
            :max="100"
            readonly
        />
    </div>
</Demo>

## 不设上下限

`min` / `max` 可以不传：此时两端按钮永远可用，值可以是负数；小数按 `step` 的精度对齐，仍不会带浮点尾数。

<Demo label="无边界与负值">
    <div style="display: flex; flex-direction: column; gap: 12px; align-items: flex-start">
        <EfStepper
            v-model:value="offset"
            :step="5"
        />
        <span style="font-size: 13px; color: var(--ef-ink-secondary)">偏移量：{{ offset }}</span>
    </div>
</Demo>

## 受控：外部按钮推值

传了 `value` 之后组件只发 `update:value` 与 `change`，值由外部写回。适合"重置为默认""装满 / 清空"这类批量操作。

<Demo label="受控：重置与装满">
    <div style="display: flex; flex-direction: column; gap: 12px; align-items: flex-start">
        <EfStepper
            v-model:value="capacity"
            :min="0"
            :max="120"
            :step="10"
        />
        <div style="display: flex; gap: 8px;">
            <EfButton
                size="sm"
                variant="light"
                @click="capacity = 0"
            >
                清空
            </EfButton>
            <EfButton
                size="sm"
                variant="light"
                @click="capacity = 60"
            >
                恢复默认
            </EfButton>
            <EfButton
                size="sm"
                variant="control"
                @click="capacity = 120"
            >
                装满
            </EfButton>
        </div>
    </div>
</Demo>

## 用法

```vue
<script setup lang="ts">
import { ref } from "vue";

const qty = ref(3);
</script>

<template>
    <EfStepper
        v-model:value="qty"
        :min="1"
        :max="12"
    />
</template>
```

## API

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| value | `number` | — | 受控的当前值 |
| defaultValue | `number` | `0`（再夹到 `min` / `max`） | 非受控时的初始值 |
| min | `number` | — | 下限；不传即无下限，可为负 |
| max | `number` | — | 上限；不传即无上限 |
| step | `number` | `1` | 每一步的增量，可以是小数 |
| size | `"sm" \| "md" \| "lg"` | `"md"` | 32 / 40 / 56px 高，与输入框一致 |
| invalid | `boolean` | — | 错误态：数字下方一条红线；不传时跟随 `EfField` |
| disabled | `boolean` | — | 禁用；不传时跟随 `EfField` |
| required | `boolean` | — | 必填；不传时跟随 `EfField` |
| readonly | `boolean` | `false` | 只读：能聚焦、能复制，不能改 |
| decrementLabel | `string` | `"减少"` | 减少钮的可访问名称 |
| incrementLabel | `string` | `"增加"` | 增加钮的可访问名称 |
| id | `string` | 跟随 `EfField` | 原生 `id`，用于标签关联 |

`class` 与 `style` 落在外框上，其余未声明属性（`aria-label`、`aria-describedby`、`data-*`）透传给中间的原生输入框。

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| update:value | `number` | 数值变化，配合 `v-model:value` |
| change | `number` | 与 `update:value` 同一时刻发出 |
| keydown | `KeyboardEvent` | 输入框上的原生按键事件 |
| blur / focus | `FocusEvent` | 原生焦点事件 |

### Slots

无。

## 状态与交互

| 状态 | 表现 |
| --- | --- |
| hover（按钮） | 底色 `--ef-control` → `--ef-control-hover` |
| active（按钮） | 底色 `--ef-control-pressed`，按下先走一步 |
| focus-visible | 焦点环画在整个外框上（`:has(:focus-visible)`）：2px `--ef-focus`、offset 2px |
| 聚焦输入框 | 文本全选，直接键入即可替换 |
| 输入中（draft） | 文字保留未提交，方向键与按钮以这次的数为基准 |
| 清空后失焦 | 还原成原来的值，不写 `NaN` |
| 到上下限 | 对应那一端的按钮 `disabled`，底色转灰 |
| disabled | 输入框与按钮都不可交互，字色 `--ef-ink-disabled`，不画错误红线 |
| readonly | 输入框 `readonly`、按钮禁用，但仍可聚焦与全选复制 |
| invalid | 数字下方 2px `--ef-danger` 边线 |

键盘（焦点在中间输入框上）：

- `↑` / `↓`：加减一个 `step`。
- `PageUp` / `PageDown`：加减十个 `step`。
- `Home` / `End`：跳到 `min` / `max`；没有设上下限时这两个键不拦，保留给光标。
- `Enter`：先把输入到一半的数落定；不拦默认行为，所在表单照常提交。
- `Esc`：组件不处理，保留给外层对话框。
- 两端按钮 `tabindex="-1"`，不占 Tab 顺序；键盘用户在输入框里操作即可，读屏仍能通过 `aria-label` 找到它们。

## 无障碍

- 中间是原生 `<input type="text">` + `role="spinbutton"`，带 `aria-valuenow` / `aria-valuemin` / `aria-valuemax`，读屏会读成"数值输入框，3，最小 1，最大 12"。
- `invalid` 输出 `aria-invalid="true"`；错误说明由外部文字或 `EfField` 的 `error` 提供，并通过 `aria-describedby` 关联。
- 两端按钮是原生 `<button>`，纯图标，名称来自 `decrementLabel` / `incrementLabel`（默认"减少 / 增加"），不是空按钮。
- 按钮 `tabindex="-1"` 是有意的：一次 Tab 只停在数字上，方向键就能完成全部操作；触屏与读屏仍可点到按钮。
- `readonly` 而不是 `disabled` 时仍保留在 Tab 顺序里，用户能读到当前值并复制。
- 输入框的 `inputmode` 按精度切换 `numeric` / `decimal`，移动端弹出合适的键盘。

## 设计说明

- **中间可以直接输入**：输入到一半不打断，失焦或回车时才落定并夹到范围内；清空后失焦还原成原来的值；字母进不了输入框。
- **几何**：三段紧贴、直角；按钮宽与控件同高（32 / 40 / 56px），输入区宽 3 / 3.5 / 5rem，数字 `--font-tech` 700 居中，`tabular-nums` 防跳动。
- **边线**：中间输入区上下各留 2px 透明边线，正常态看不见，错误态只把下边线染成 `--ef-danger`，不会让整块高度变化。
- **按住连续加减**：按下先走一步，400ms 后每 80ms 一步，松开、移出或到头时停；到达边界时立即停表，不空转。
- **令牌**：`--ef-control`、`--ef-control-hover`、`--ef-control-pressed`、`--ef-on-control`、`--ef-disabled`、`--ef-on-disabled`、`--ef-surface-sunken`、`--ef-danger`、`--ef-focus`、`--font-tech`。
- **焦点环画在控件内侧**，不溢出三段结构；按钮不占 `Tab` 顺序，中间输入区是 `role="spinbutton"`。

## 相关

- [滑块 Slider](/components/slider)：只需要大概位置、允许连续拖动时用它。
- [输入框 Input](/components/input)：数值不需要加减、只做文本录入时用它。
- [字段 Field](/components/field)：把标签、说明、错误与步进器组成一行时用它，`disabled` / `invalid` 会自动跟随。
