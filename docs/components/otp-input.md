---
title: 验证码输入 OtpInput
description: 一格一位的短码输入：每格都是真实 input，支持粘贴分配、分组、遮罩、自动提交与字母数字。
---

<script setup lang="ts">
import { ref } from "vue";

const code = ref("");
const token = ref("");
const secret = ref("");
const pin = ref("");
const done = ref(false);
const readonlyPin = ref("482913");
const resetable = ref("");
</script>


# 验证码输入 OtpInput

短信验证码、交接口令、站点编号：把输入框切成一格一位。

## 基础用法

一格一位，填满一位自动跳到下一格，`group-size="3"` 每三格之间加一道短横。下面的值会实时跟着输入变化。

<Demo label="六位数字">
    <div style="width: 360px">
        <EfField label="交接口令" help="六位数字，在交接单的右上角。" required>
            <EfOtpInput v-model:value="code" :length="6" group-size="3" name="code" />
        </EfField>
        <p style="margin: 12px 0 0; font-size: 12px; color: var(--ef-ink-secondary)">
            当前值：{{ code || "（空）" }}
        </p>
    </div>
</Demo>

## 字母数字与遮罩

`type="alphanumeric"` 收字母和数字，`uppercase` 把字母统一成大写，`mask` 遮成圆点。

上面四格收字母数字，输入小写会被转成大写；下面六格把所有字符显示成圆点，真实值仍是明文。

<Demo label="字母数字与遮罩">
    <div style="display: flex; flex-direction: column; gap: 16px; align-items: flex-start">
        <EfOtpInput v-model:value="token" :length="4" type="alphanumeric" uppercase aria-label="访问口令" />
        <EfOtpInput v-model:value="secret" :length="6" mask aria-label="一次性密码" />
    </div>
</Demo>

## 填满即完成

`complete` 在填满（或粘贴满）时触发，只在「没填满 → 填满」这一次跨过时发；`auto-submit` 会直接提交所在的表单。

填满四格后下面会换成「已填满」，继续改其中一位不会再重复触发。

<Demo label="填满即完成">
    <div style="display: flex; flex-direction: column; gap: 8px; align-items: flex-start">
        <EfOtpInput
            v-model:value="pin"
            :length="4"
            size="lg"
            @complete="done = true"
        />
        <span style="font-size: 13px; color: var(--ef-ink-secondary)">
            {{ done ? "已填满：" + pin : "还差几位……" }}
        </span>
    </div>
</Demo>

## 禁用、只读与错误

三种不可填 / 不合法的样子：禁用仍是凹陷底但边线变浅，只读去掉底和边线、字仍可选中复制，错误把底边换成 `--ef-danger`。

<Demo label="禁用、只读与错误">
    <div style="display: flex; flex-direction: column; gap: 16px; align-items: flex-start;">
        <EfOtpInput
            value="2041"
            :length="4"
            disabled
            aria-label="禁用示例"
        />
        <EfOtpInput
            v-model:value="readonlyPin"
            :length="6"
            readonly
            aria-label="只读示例"
        />
        <EfOtpInput
            value="12"
            :length="6"
            invalid
            aria-label="错误示例"
        />
    </div>
</Demo>

## 受控与清空

`v-model:value` 是整串值，不是逐格数组：清空只需把值设成空串，组件会重排每一格。分组短横是画出来的，粘贴一长串时会自动跳过它。

<Demo label="受控与清空">
    <div style="display: flex; flex-direction: column; gap: 12px; align-items: flex-start;">
        <EfOtpInput
            v-model:value="resetable"
            :length="6"
            group-size="2"
            aria-label="受控示例"
        />
        <div style="display: flex; align-items: center; gap: 12px;">
            <EfButton
                size="sm"
                variant="light"
                @click="resetable = ''"
            >
                清空
            </EfButton>
            <span style="font-size: 12px; color: var(--ef-ink-secondary);">
                当前值：{{ resetable || "（空）" }}
            </span>
        </div>
    </div>
</Demo>

## 用法

```vue
<script setup lang="ts">
import { ref } from "vue";

const code = ref("");
</script>

<template>
    <EfField label="交接口令" help="六位数字。" required>
        <EfOtpInput v-model:value="code" :length="6" group-size="3" name="code" />
    </EfField>
</template>
```

## API

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| value | `string` | — | 拼起来的那一串 |
| defaultValue | `string` | `""` | 非受控时的初始值 |
| length | `number` | `6` | 一共几位 |
| type | `numeric` / `alphanumeric` | `numeric` | 收哪些字符 |
| uppercase | `boolean` | `false` | 字母统一成大写（值也是大写） |
| mask | `boolean` | `false` | 遮成圆点 |
| groupSize | `number` | — | 每几格之间加一道短横 |
| size | `sm` / `md` / `lg` | `md` | 32 / 40 / 56px 见方 |
| variant | `sunken` / `outline` | `sunken` | 格子的两种画法 |
| invalid | `boolean` | 跟随 Field | 错误态 |
| disabled | `boolean` | 跟随 Field | 禁用 |
| readonly | `boolean` | `false` | 只读 |
| required | `boolean` | 跟随 Field | 必填 |
| name | `string` | — | 带隐藏字段随表单提交 |
| form | `string` | — | 关联到页面上的某个表单 |
| autoSubmit | `boolean` | `false` | 填满就提交所在表单 |
| autoFocus | `boolean` | `false` | 挂载后焦点落在第一格 |
| slotLabel | `(position, length) => string` | `第 N 位，共 M 位` | 第二格起每一格的可访问名称 |
| id | `string` | 跟随 Field | 第一格的原生 id |

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| update:value | `string` | 整串值变化 |
| complete | `string` | 第一次填满时触发 |

### Slots

没有插槽：每一格由组件按 `length` 生成。

## 状态与交互

| 状态 | 表现 |
| --- | --- |
| 默认 | 凹陷底 + 2px 底边线；空格子不放占位圆点 |
| 悬停 | 未聚焦的格子底边换成 `--ef-ink-secondary` |
| 聚焦 | 底边墨线从左擦出（`--duration-base`），同时 `2px var(--ef-focus)` 焦点环 |
| 已填 | 字符从透明变 `--ef-ink`，200ms 过渡 |
| 错误 | 底边 `--ef-danger`，聚焦墨线不画，避免盖住红色 |
| 禁用 | 边线 `--ef-line`、已填字符 `--ef-ink-disabled`、`not-allowed` |
| 只读 | 去掉底色与边线，保留文字，可选中复制；不响应输入与聚焦墨线 |
| 遮罩 | 显示为圆点；值仍是明文，提交的也是明文 |

## 键盘

| 按键 | 行为 |
| --- | --- |
| 字符 | 写入当前格并跳到下一格；最后一格填完停在原地 |
| `Backspace` | 当前格有字就删当前格，空格子则删上一格并退回去 |
| `Delete` | 只清当前格，不移动 |
| `←` / `→` | 在格子之间移动，不改变值 |
| `Home` / `End` | 跳到第一格 / 最后一格 |
| `Tab` / `Shift+Tab` | 整组只占一个停靠点；离开后不会逐格停留 |
| `Ctrl+V` / `⌘V` | 从当前格起摊开粘贴，空白与非合规字符丢掉，超出长度的截断 |

## 无障碍

- 外层是 `role="group"`，名称与说明来自所在 `EfField` 的标签和帮助文本；脱离字段时用 `aria-label`。
- 第一格带真实 `id`、`required` 与 `aria-describedby`，其余格子 `tabindex="-1"`，用 `slotLabel` 得到"第 N 位，共 M 位"。
- 错误态在组和每一格上同时输出 `aria-invalid`；第一格 `autocomplete="one-time-code"`，方便系统短信自动填充。
- 分组短横、装饰性边线都是纯视觉；带 `name` 时另有一个隐藏 input 随表单提交整串值。

## 设计说明

- **每一格都是真的 input**：输入一位自动跳到下一格，`Backspace` 删掉这一位（这一格已经空了就删上一格并退回去），`←` `→` 在格子之间走，`Home` `End` 到两头；整组在 `Tab` 顺序里只停一次。
- **粘贴一整串会分到各格**，空白与非合规字符被丢掉；`numeric` 只收数字，`alphanumeric` 收字母与数字。
- **空格子就是空的**，不放占位圆点：格子本身已经说明「这里要填一位」。
- **聚焦的墨线画在格子上**（input 是替换元素，自己画不了伪元素），聚焦的那一格另有焦点环。
- **读屏**：第一格用字段标签或 `aria-label` 命名，其余是「第 2 位，共 6 位」；分组的短横是装饰。
- **高对比模式**下格子补边线、分组短横改成 `CanvasText`，只读的透明边线写成 `Canvas`。
- **几何。** 格子 `sm` 32px、`md` 40px、`lg` 56px 见方；格间距 8px（`sm` 6px）；分组短横 8px × 2px；字符用 `--font-tech`，`sm` 16px、`md` 20px、`lg` 32px。
- **动效。** 聚焦墨线 200ms 擦出、300ms `--ease-exit` 收尾；已填字符 200ms 变色；只动伪元素与颜色，不改格子尺寸。

## 相关

- [字段 Field](/components/field)：标签、帮助文本、错误提示与 `required` 都交给它，组件会自动接上 `aria-describedby`。
- [输入框 Input](/components/input)：单行文本用它；验证码只是把一段短码切开，语义仍是输入。
- [标签输入 TagInput](/components/tag-input)：值是多段、可增删时用它，而不是把 OTP 当通用输入。
