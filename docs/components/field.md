---
title: 字段 Field
description: 表单字段：标签、控件、帮助与错误文字自动关联；单个控件用 label[for]，一组控件用 fieldset + legend。
---

<script setup lang="ts">
import { ref } from "vue";

const callsign = ref("");
const frequency = ref("");
const mode = ref("auto");
const serial = ref("");
const serialError = ref<string | undefined>("频段不能为空。");
</script>

# 字段 Field

把标签、控件、帮助与错误说明绑成一组，让读屏能念出「这是什么、哪里不对、怎么改」。

## 单个控件

标签在上、控件在中、帮助在下。 `required` 在标签后加一个菱形记号，同时把 `required` 交给里面的 `EfInput`；不需要手动写 `aria-describedby`。

<Demo label="单个控件">
    <div style="width: 320px">
        <EfField
            label="呼号"
            help="四到十二个字符，用于无线电通讯。"
            required
        >
            <EfInput v-model:value="callsign" placeholder="例如 ENDFIELD-07" />
        </EfField>
    </div>
</Demo>

## 错误状态

`error` 有值就是错误态：错误文字按高度展开，`aria-describedby` 同时指向错误与帮助，控件自己也会拿到 `aria-invalid`。

<Demo label="错误状态">
    <div style="width: 320px">
        <EfField
            label="频段"
            :error="frequency.length === 0 ? '频段不能为空。' : undefined"
            help="填写 88.0 – 108.0 之间的数值。"
            required
        >
            <EfInput
                v-model:value="frequency"
                placeholder="101.7"
                :invalid="frequency.length === 0"
            />
        </EfField>
    </div>
</Demo>

## 一组控件

`group` 会渲染成 `<fieldset>` + `<legend>`，里面适合放单选组或几个复选框；`disabled` 会真的禁用 fieldset 里的原生控件。

<Demo label="分组">
    <EfField group label="通讯模式" help="切换模式后需要重新握手。">
        <EfRadioGroup v-model:value="mode">
            <EfRadio value="auto">自动</EfRadio>
            <EfRadio value="manual">手动</EfRadio>
        </EfRadioGroup>
    </EfField>
</Demo>

## 错误出现与撤掉

错误说明不是一下子顶出来的：撤销时先收起高度再消失，下面的内容不会被"啪"地撞一下。点按钮切换 `error`，观察错误行与帮助行的间距。

<Demo label="错误展开与收起">
    <div class="fd-demo">
        <EfField
            label="校验码"
            :error="serialError"
            help="六位数字，每次握手后更新。"
            required
        >
            <EfInput
                v-model:value="serial"
                placeholder="000000"
                :invalid="serialError !== undefined"
            />
        </EfField>
        <div class="fd-actions">
            <EfButton
                size="sm"
                @click="serialError = serialError === undefined ? '校验码已失效，请重新获取。' : undefined"
            >
                {{ serialError === undefined ? "触发错误" : "清除错误" }}
            </EfButton>
        </div>
    </div>
</Demo>

## 禁用

`disabled` 让标签、帮助文字一起变浅，并交给里面的控件；分组模式下是 fieldset 的 `disabled`，点击与聚焦都被真正挡住，不只靠颜色。

<Demo label="禁用字段">
    <div class="fd-demo">
        <EfField
            label="终端编号"
            help="由调度中心分配，不可修改。"
            disabled
        >
            <EfInput value="N-07-0331" />
        </EfField>
        <EfField
            group
            label="值守班次"
            help="已锁定，等待交接。"
            disabled
        >
            <EfRadioGroup :value="'night'">
                <EfRadio value="night">夜班</EfRadio>
                <EfRadio value="day">白班</EfRadio>
            </EfRadioGroup>
        </EfField>
    </div>
</Demo>

## 用法

```vue
<script setup lang="ts">
import { ref } from "vue";

const callsign = ref("");
</script>

<template>
    <EfField label="呼号" help="四到十二个字符，用于无线电通讯。" required>
        <EfInput v-model:value="callsign" placeholder="例如 ENDFIELD-07" />
    </EfField>
</template>
```

## API

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `label` | `string` | — | 标签文字；也可以用 `#label` 插槽 |
| `help` | `string` | — | 帮助文字，在控件下方；也可以用 `#help` 插槽 |
| `error` | `string` | — | 错误说明。**有值即为错误态**；也可以用 `#error` 插槽 |
| `required` | `boolean` | `false` | 标签后加一个菱形记号，并交给里面的控件 |
| `disabled` | `boolean` | `false` | 标签变浅，并交给里面的控件（分组模式下是 fieldset 的 `disabled`） |
| `group` | `boolean` | `false` | 里面是一组控件而不是单个输入框 |
| `controlId` | `string` | 自动生成 | 单个控件的 id，label 的 `for` 指向它 |

注意 `error` 的判断是"不是 `undefined` 也不是 `null`"：传空字符串 `""` 同样算错误态，只是错误行里没有字。撤掉错误请传 `undefined`。

`class`、`style` 等其余属性落在根节点上（组件 `inheritAttrs: false`，但根节点用 `v-bind="$attrs"` 接收）。

### Emits

无。

### Slots

| 插槽 | 说明 |
| --- | --- |
| `default` | 控件本体（输入框、单选组、几个复选框……） |
| `label` | 替换标签文字 |
| `help` | 替换帮助文字；有插槽就渲染帮助行 |
| `error` | 替换错误说明；有插槽就视为错误态 |

## 状态与关联

| 状态 | 表现 |
| --- | --- |
| 默认 | 标签 `--ef-ink`、字重 500；帮助 `--ef-ink-secondary`；两者间距 6px |
| `required` | 标签后 6px 菱形，取 `--ef-accent-ink`；禁用时降到 `--ef-ink-disabled` |
| 错误 | 错误行展开并淡入，图标 + 文字取 `--ef-danger`；同时给控件 `aria-invalid` |
| 撤销错误 | 高度从 `1fr` 收回到 `0fr`（`--duration-fast`），收起过程中那一句不再读给读屏 |
| `disabled` | 标签、帮助一起变浅；分组模式让 fieldset 真正禁用 |
| 分组 | 渲染 `<fieldset>` + `<legend>`；`controlId` 不再提供，避免 legend 与单个控件错配 |

## 无障碍

- 单个控件：`<label for="{controlId}">` 指向控件；错误与帮助的 id 通过 `aria-describedby` 一起挂到控件上。
- 分组：`<fieldset>` + `<legend>`，`aria-describedby` 挂在 fieldset 上，读屏会先念组名再念每一项。
- 错误文字出现时机不靠颜色：有图标、有文字，并且 `aria-invalid` 同时置位。
- 必填记号 `aria-hidden="true"`：`required` 已经由原生控件报给读屏，记号只是给眼睛看的。
- 禁用不靠颜色单独表达：分组模式下原生 `disabled` 会真的挡住焦点与点击。

## 设计说明

- **标签在上、说明在下**：标签 `--text-sm`、500 字重；说明与错误都是 `--text-sm`，与控件间距 6px。
- **错误文字出现与撤掉都按高度过渡**（`--duration-fast`）：用 `grid-template-rows: 0fr → 1fr` 做收起，不用 `max-height` 猜高度。
- **必填记号是菱形**：行动色在亮色表面上几乎看不见，用的是强调色的文字档 `--ef-accent-ink`；禁用时降到 `--ef-ink-disabled`。
- **关联方式**：单个控件是 `<label for>` + `aria-describedby`；分组是 `<fieldset>` + `<legend>`。内部的 `EfInput`、`EfTextarea`、`EfOtpInput`、`EfStepper`、`EfSlider`、`EfRadioGroup`、`EfSegmentedControl` 会自动接上 id、说明、错误、禁用与必填，不必重复写。
- **禁用不靠颜色单独表达**：分组模式下 fieldset 的 `disabled` 会真的禁用里面的原生控件；单控件模式下把 `disabled` 交给控件自己。

## 相关

- [输入框 Input](/components/input)：最常放进字段里的控件，自动接收 id、说明、错误与必填。
- [单选 Radio](/components/radio)：`group` 模式最常见的组合，一组单选配一个 legend。
- [步进器 Stepper](/components/stepper)：数值字段同样从 Field 接上标签与错误关联。

<style scoped>
.fd-demo {
    display: grid;
    width: 320px;
    max-width: 100%;
    gap: 12px;
}

.fd-actions {
    display: flex;
    gap: 8px;
}
</style>
