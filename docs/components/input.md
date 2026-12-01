---
title: 输入框 Input
description: 单行文本输入：两种外框、三档尺寸、前后缀与错误态；原生 input 为基座，焦点用一条擦出的墨线。
---

<script setup lang="ts">
import { ref } from "vue";

const power = ref("1.2");
const query = ref("北段管廊");
const email = ref("");
const emailError = ref<string | undefined>(undefined);

function validateEmail(): void {
    emailError.value = email.value.includes("@") ? undefined : "邮箱格式不对，检查是否漏了 @。";
}
</script>

# 输入框 Input

单行文本的入口。外框说"这是可以填的地方"，焦点用一条从左侧擦出的墨线表示。

## 两种外框

`sunken`（默认）压在凹陷底上，只有一条 2px 底边线；`outline` 是四边描边，用在已经铺了凹陷底色的工具条、筛选栏里。

<Demo label="两种外框">
    <EfInput placeholder="输入代号" style="max-width: 280px" />
    <EfInput variant="outline" placeholder="四边描边" style="max-width: 280px" />
</Demo>

## 何时使用

- 放在 `EfField` 里，由它提供标签、帮助与错误关联；单独使用时必须传 `aria-label`。
- `sunken`（默认）用于页面主体；`outline` 用于已经铺了凹陷底色的工具条、筛选栏，靠一圈边线才看得出是输入格。
- 需要多行用 `EfTextarea`；需要从固定选项里选用 `EfSelect` / `EfCombobox`。

## 前后缀

`start` 放图标，`end` 放单位；两者都不参与输入，读屏不会把它们读成值。图标按钮放进 `end` 时仍然要有 `aria-label`。

<Demo label="前后缀">
    <EfInput placeholder="搜索站点" style="max-width: 260px">
        <template #start>
            <Lock :size="14" />
        </template>
    </EfInput>
    <EfInput placeholder="输出功率" style="max-width: 200px">
        <template #end>
            MW
        </template>
    </EfInput>
</Demo>

两端可以同时用：左边放搜索图标，右边放一个清空按钮；清空按钮自己要有 `aria-label`，点它只清值、不提交表单。

<Demo label="前后缀与清除按钮">
    <EfInput
        v-model:value="query"
        placeholder="搜索站点"
        style="max-width: 280px"
    >
        <template #start>
            <Crosshair :size="14" />
        </template>
        <template #end>
            <EfIconButton
                aria-label="清空搜索词"
                size="sm"
                @click="query = ''"
            >
                <Close :size="12" />
            </EfIconButton>
        </template>
    </EfInput>
</Demo>

## 尺寸

32 / 40 / 56px 三档，只改高度与字号，不改内边距的横向节奏。

<Demo label="三档尺寸">
    <EfInput size="sm" placeholder="小" style="max-width: 160px" />
    <EfInput placeholder="中" style="max-width: 160px" />
    <EfInput size="lg" placeholder="大" style="max-width: 160px" />
</Demo>

## 状态

错误只改边线颜色并在右侧加一个菱形图标，不铺红底；只读去掉边线与底色但保留尺寸；禁用时字与占位都降到禁用灰。

<Demo label="错误、只读与禁用">
    <EfInput invalid value="格式不对" style="max-width: 220px" />
    <EfInput readonly value="只读，可选中复制" style="max-width: 220px" />
    <EfInput disabled value="不可编辑" style="max-width: 220px" />
</Demo>

## 与 Field 组合

`EfField` 会自动接上 id、帮助、错误与必填，不需要手写 `aria-describedby`。

<Demo label="字段里">
    <div style="width: 320px">
        <EfField
            label="接收邮箱"
            help="用于接收巡检报告。"
            :error="emailError"
            required
        >
            <EfInput
                v-model:value="email"
                type="email"
                placeholder="name@example.com"
                :invalid="emailError !== undefined"
                @blur="validateEmail"
            />
        </EfField>
        <EfButton
            size="sm"
            variant="light"
            style="margin-top: 12px"
            @click="validateEmail"
        >
            校验一下
        </EfButton>
    </div>
</Demo>

## 用法

```vue
<script setup lang="ts">
import { ref } from "vue";

const power = ref("1.2");
</script>

<template>
    <EfField label="输出功率" help="填写 0 – 5.0 之间的数值。" required>
        <EfInput
            v-model:value="power"
            placeholder="1.2"
            inputmode="decimal"
        >
            <template #end>MW</template>
        </EfInput>
    </EfField>
</template>
```

## API

### Props

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `value` | 输入值，支持 `v-model:value` | `string` | `""` |
| `variant` | 外框画法 | `sunken \| outline` | `sunken` |
| `size` | 高度 32 / 40 / 56px | `sm \| md \| lg` | `md` |
| `invalid` | 错误态：边线变红，右侧出现菱形图标；放在 `EfField` 里时跟随它的 `error` | `boolean` | `undefined`（跟随 Field） |
| `disabled` | 禁用；放在 `EfField` 里时跟随它的 `disabled` | `boolean` | `undefined`（跟随 Field） |
| `required` | 必填；放在 `EfField` 里时跟随它的 `required` | `boolean` | `undefined`（跟随 Field） |
| `id` | 原生 id；放进 `EfField` 时缺省自动接上 | `string` | `undefined` |
| `readonly` | 只读：去掉边线与底色，仍可聚焦、可选中复制 | `boolean` | `false` |
| `type` | 原生输入类型 | `string` | `text` |

其余属性（`name`、`placeholder`、`maxlength`、`autocomplete`、`aria-label` 等）原样落在内部原生 `<input>` 上；`class` / `style` 给外框。

### Emits

| 事件 | 说明 | 参数 |
| --- | --- | --- |
| `update:value` | 输入时同步 | `string` |
| `input` | 原生输入事件 | `Event` |
| `change` | 原生 change 事件 | `Event` |
| `keydown` | 原生键盘事件 | `KeyboardEvent` |

### Slots

| 插槽 | 说明 |
| --- | --- |
| `start` | 框内左端：图标（14 / 16 / 20px 随尺寸） |
| `end` | 框内右端：单位、清除按钮 |

## 状态与交互

| 状态 | 表现 |
| --- | --- |
| 默认（sunken） | `surface-sunken` 底 + 2px `line-strong` 底边线 |
| 默认（outline） | `surface` 底 + 1px `line-strong` 四边线 |
| 悬停 | 边线加深到 `ink-secondary`（错误、禁用、只读时不加深） |
| 聚焦 | 从左侧擦出一条 2px 墨线：200ms 擦出、300ms 收回；焦点环同时画在外框上 |
| `invalid` | 边线变 `--ef-danger`，右侧出现菱形图标；聚焦墨线不再显示（会盖掉红色） |
| `readonly` | 边线与底色去掉，保留高度与内边距；不显示聚焦墨线 |
| `disabled` | 字与占位降到 `--ef-ink-disabled`，边线降到 `--ef-line`，`not-allowed` |
| 放在 Field 里 | 自动获得 id、`aria-describedby`、`aria-invalid`、`disabled`、`required` |

## 键盘

原生 `<input>` 的全部行为都保留：

| 按键 | 行为 |
| --- | --- |
| `Tab` / `Shift + Tab` | 进入 / 离开输入框 |
| `←` / `→` / `Home` / `End` | 移动光标 |
| `Ctrl + A` / `Ctrl + C` / `Ctrl + V` | 全选、复制、粘贴（浏览器默认） |
| `Enter` | 在表单里提交；没有表单时不做事 |
| `Space` | 输入空格，不是激活按钮 |

`end` 插槽里若有按钮，它在 Tab 顺序里排在输入框之后。

## 无障碍

- 原生 `<input>` 是基座：可聚焦、可提交、可被读屏识别；不要用 `div` 造输入框。
- 名称：放进 `EfField` 由 `<label for>` 提供；单独用时必须传 `aria-label` 或 `aria-labelledby`。
- 错误：`aria-invalid="true"` + `aria-describedby` 指向错误与帮助；不要只靠红色边线。
- `start` / `end` 里的纯图标要 `aria-hidden="true"`（或按钮自己的 `aria-label`），不要把单位读成值。
- 禁用与只读不同：禁用不可聚焦、不进表单提交；只读可聚焦、可复制，值仍会提交。

## 设计说明

- 默认凹陷底 + 2px 底边线；聚焦时一条墨线从左往右擦出，200ms 擦出、300ms 收回（`--duration-fast` / `--duration-base`）。
- 错误只改边线颜色，不铺红底；右侧出现菱形状态图标，不只靠颜色传达。
- 只读去掉边线与底色，但保留格子的尺寸，避免布局跳动。
- 禁用时字与占位都降到禁用灰；高对比模式下补出系统承认的边线。
- 焦点环画在外框上（`:has(:focus-visible)`），内部的 input 不自带 outline；`class` / `style` 落在最外层的 `.ef-input` 上。

## 相关

- [字段 Field](/components/field)：标签、帮助、错误与必填的关联都在这里，尽早包一层。
- [文本域 Textarea](/components/textarea)：多行输入，外框与尺寸规则一致。
- [选择器 Select](/components/select)：选项固定时不要让人手打，用选择器。
