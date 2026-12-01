---
title: 单选框 Radio
description: 原生单选与单选组：方向键在组内移动并选中，字段名随表单提交，支持横排、整组禁用与错误态。
---

<script setup lang="ts">
import { ref } from "vue";

const mode = ref("auto");
const density = ref("mid");
const zone = ref("north");
</script>


# 单选框 Radio

从几个互斥的选项里选一个。单选组共享字段名，方向键与选中由浏览器原生处理。

## 单选组

三个选项共用一个字段名，点文字等同点控件；在组内按 `↑` `↓` 会移动并直接选中。

<Demo label="单选组">
    <EfRadioGroup v-model:value="mode">
        <EfRadio value="auto">自动巡航</EfRadio>
        <EfRadio value="manual">手动操控</EfRadio>
        <EfRadio value="hold">原地待命</EfRadio>
    </EfRadioGroup>
</Demo>

## 横排与禁用

`orientation="horizontal"` 横排，窄屏自动换行；第三项单独禁用，仍显示但不可选，也不参与方向键循环。

<Demo label="横排与禁用">
    <EfRadioGroup v-model:value="density" orientation="horizontal">
        <EfRadio value="low">低</EfRadio>
        <EfRadio value="mid">中</EfRadio>
        <EfRadio value="high" disabled>高（锁定）</EfRadio>
    </EfRadioGroup>
</Demo>

## 放进字段

`EfField group` 会渲染成 `fieldset` + `legend`，组名由标签给；帮助文字通过 `aria-describedby` 关联到整组。

<Demo label="放进字段">
    <EfField group label="着陆区域" help="确认坐标后不可更改。" required>
        <EfRadioGroup v-model:value="zone">
            <EfRadio value="north">北岭</EfRadio>
            <EfRadio value="south">南滩</EfRadio>
        </EfRadioGroup>
    </EfField>
</Demo>

## 整组禁用与错误

`disabled` 放在组上会关掉所有选项；放进带 `error` 的字段（或自己传 `invalid`）时，每个选项的圆环描边变成警示色。

<Demo label="整组禁用与错误">
    <div style="display: flex; flex-direction: column; gap: 16px;">
        <EfRadioGroup
            disabled
            aria-label="整组禁用"
        >
            <EfRadio value="a">选项 A</EfRadio>
            <EfRadio value="b">选项 B</EfRadio>
        </EfRadioGroup>
        <EfField
            group
            label="着陆区域"
            error="必须选择一个着陆区域。"
            required
        >
            <EfRadioGroup>
                <EfRadio value="north">北岭</EfRadio>
                <EfRadio value="south">南滩</EfRadio>
            </EfRadioGroup>
        </EfField>
    </div>
</Demo>

## 脱离单选组与长标签

不放在 `EfRadioGroup` 里时，它就是一个原生单选，`name` 与 `checked` 都由调用方给。标签换行时控件对齐第一行，不居中。

<Demo label="脱离单选组与长标签">
    <div style="display: flex; flex-direction: column; gap: 8px; max-width: 320px;">
        <EfRadio
            name="standalone"
            value="on"
            checked
        >
            默认选中
        </EfRadio>
        <EfRadio
            name="standalone"
            value="off"
        >
            另一个选项
        </EfRadio>
        <EfRadio
            name="alone"
            value="long"
        >
            一段很长、会折到第二行的选项说明，用来检查圆环是否仍然贴着第一行对齐
        </EfRadio>
    </div>
</Demo>

## 用法

```vue
<script setup lang="ts">
import { ref } from "vue";

const mode = ref("auto");
</script>

<template>
    <EfRadioGroup v-model:value="mode">
        <EfRadio value="auto">自动巡航</EfRadio>
        <EfRadio value="manual">手动操控</EfRadio>
    </EfRadioGroup>
</template>
```

## 构成

| 组件 | 渲染成 | 用途 |
| --- | --- | --- |
| `EfRadioGroup` | `<div role="radiogroup">` | 共享 `name`、选中值、禁用与错误态 |
| `EfRadio` | `<label>` + 原生 `<input type="radio">` | 单个选项；不放进组时自己管 `name` 与 `checked` |

## Props — RadioGroup

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| value | `string` | — | 受控的当前值 |
| defaultValue | `string` | — | 非受控时的初始值 |
| name | `string` | 自动生成 | 表单字段名，组内单选共用 |
| orientation | `vertical` / `horizontal` | `vertical` | 竖排或横排 |
| disabled | `boolean` | 跟随 Field | 整组禁用 |
| required | `boolean` | 跟随 Field | 整组必填 |
| invalid | `boolean` | 跟随 Field | 错误态 |

## Props — Radio

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| value | `string` | `""` | 这个选项代表的值；组里靠它区分，应显式传 |
| disabled | `boolean` | 跟随组 | 单独禁用 |
| required | `boolean` | 跟随组 | 必填 |
| invalid | `boolean` | 跟随组 | 错误态 |
| id | `string` | — | 原生 id |

## Emits — RadioGroup

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| update:value | `string` | 选中值变化，配合 `v-model:value` |
| change | `string` | 同上，语义化别名 |

## Emits — Radio

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| change | `Event` | 原生 `change`；选中由输入框自身的 `checked` 与组内 `name` 决定 |

## Slots — RadioGroup

| 插槽 | 说明 |
| --- | --- |
| default | 若干 `EfRadio` |

## Slots — Radio

| 插槽 | 说明 |
| --- | --- |
| default | 选项右侧的文字标签 |

## 状态与交互

| 状态 | 表现 |
| --- | --- |
| 默认 | 20px 圆环，2px `--ef-line-strong` 描边，底 `--ef-surface-sunken` |
| 悬停 | 圆环描边换 `--ef-ink-secondary`；文字不变 |
| 选中 | 圆环填 `--ef-surface-inverse`，中间 8px 圆点取 `--ef-accent-ink-inverse`；圆点 200ms 淡入 |
| 焦点-可见 | 圆环上 `2px var(--ef-focus)`，`offset: 2px` |
| 禁用 | 圆环与文字换 `--ef-ink-disabled`，`not-allowed`；已选的圆点也变灰 |
| 错误 | 圆环描边 `--ef-danger`，选中与未选中都一样 |
| 整组禁用 / 必填 | 由组统一下发，单个选项仍可用自己的 prop 覆盖 |

## 键盘

| 按键 | 行为 |
| --- | --- |
| `Tab` / `Shift+Tab` | 整组只停一次，落在当前选中项（没有选中时落在第一项） |
| `↑` / `↓` / `←` / `→` | 在组内移动并立即选中；到头会绕回另一端（浏览器原生行为） |
| `Space` | 选中当前聚焦项；已选中时不再变化 |

浏览器原生把方向键与选中限定在同一 `name` 的组里，所以 `name` 必须由组统一提供；脱离组时请自己保证同组同名。

## 无障碍

- 组是 `role="radiogroup"`，放在 `EfField group` 里时由 `<legend>` 命名，否则用 `aria-label` / `aria-labelledby`。
- 每个选项都是真实 `<input type="radio">`，`required`、`disabled`、`aria-invalid`、`aria-describedby` 都会落到控件上；可提交、可聚焦、可被读屏识别。
- 标签用 `<label>` 包住输入，点击文字等同点击控件；纯视觉的圆点 `aria-hidden`。
- 菱形方案（`[data-choice="diamond"]`）只改形状，语义仍是单选。

## 设计说明

- **组语义**：容器是 `role="radiogroup"`，每一段是真实 `<input type="radio">`。方向键移动并选中、`Tab` 只停一次、带 `name` 随表单提交，都是原生行为。
- **形状是语义**：单选是圆、复选是方，两者不混用。已选是反转底 + 强调色圆点；菱形方案下换成空心 / 实心菱形，圆点不画。
- **标签换行时控件对齐第一行**，不居中；整行最小高度 40px，点击文字等同点击控件。
- **高对比模式**：已选方格 / 圆改成系统 `Highlight`，圆点 `HighlightText`，禁用描边与文字 `GrayText`。
- 名字的关联：放在 `EfField group` 里由 `<legend>` 命名；否则用 `aria-label`。
- **几何。** 控件 20px，描边 2px，选中圆点 8px；整行最小高 40px、上下 8px；控件与文字间距 8px；标签折行时控件对齐第一行。
- **动效。** 圆环描边与底色过渡 `--duration-fast`（200ms）+ `--ease-standard`；圆点只做 200ms 透明度变化，不缩放。
- **令牌。** 未选中 `--ef-surface-sunken` / `--ef-line-strong`；选中 `--ef-surface-inverse` + `--ef-accent-ink-inverse`；禁用 `--ef-ink-disabled`；错误 `--ef-danger`。

## 相关

- [复选框](/components/checkbox)：可以多选、或有"部分选中"时用它，不要用单选凑。
- [分段选择](/components/segmented-control)：两到五个短选项、需要更紧凑的横排时用它。
- [字段](/components/field)：标签、帮助与错误提示交给字段，组用 `group` 渲染成 `fieldset`。
