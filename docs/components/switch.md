---
title: 开关 Switch
description: 胶囊轨道加圆形旋钮的开关，语义为原生复选框加 role="switch"，空格键切换；支持双标签显示两个值。
---

<script setup lang="ts">
import { ref } from "vue";

const power = ref(true);
const shield = ref(false);
const threeD = ref(false);
const sync = ref(true);
const warp = ref(true);
const submitted = ref("");
const autoLock = ref(false);

function onSubmit(event: Event) {
    const data = new FormData(event.target as HTMLFormElement);
    submitted.value = [...data.entries()]
        .map(([key, value]) => `${key}=${value}`)
        .join("，");
}
</script>

# 开关 Switch

立即生效的设置用它；需要点「保存」才生效的用复选框。

## 基础用法

点标签或轨道都能切换，空格键同样有效。禁用时旋钮仍然停在原位，让人看得出它本来是开还是关。

<Demo label="基础与禁用">
    <div style="display: flex; flex-direction: column">
        <EfSwitch v-model:value="power">供电</EfSwitch>
        <EfSwitch
            v-model:value="shield"
            disabled
        >
            护盾发生器（离线）
        </EfSwitch>
    </div>
</Demo>

## 双标签

两个值都要显示时同时传 `offLabel` 与 `onLabel`，旋钮盖住当前值。两个值各占一格、按较宽的那个定宽，切换时轨道不改变宽度。

<Demo label="双标签">
    <div style="display: flex; gap: 24px; flex-wrap: wrap;">
        <EfSwitch
            v-model:value="threeD"
            off-label="2D"
            on-label="3D"
            aria-label="三维视图"
        />
        <EfSwitch
            :value="true"
            off-label="手动"
            on-label="自动"
            disabled
            aria-label="自动模式（已锁定）"
        />
    </div>
</Demo>

## 放进字段

`EfField` 提供标签、说明与错误位置；开关自己的文字只写"启用"这类动作词，不要再重复一遍字段名。

<Demo label="字段内：标签与说明">
    <div style="width: 320px">
        <EfField
            label="自动同步"
            help="每 30 秒拉取一次遥测数据。"
        >
            <EfSwitch v-model:value="sync">启用</EfSwitch>
        </EfField>
    </div>
</Demo>

## 错误态

`invalid` 在轨道外补一圈 1px 危险色描边；它不替代说明文字，错误原因仍要写出来，并用 `aria-describedby` 关联。

<Demo label="错误态">
    <div style="width: 340px; display: flex; flex-direction: column; gap: 8px;">
        <EfSwitch
            v-model:value="autoLock"
            invalid
            aria-describedby="switch-lock-error"
        >
            离开时自动锁定
        </EfSwitch>
        <p
            id="switch-lock-error"
            style="margin: 0; color: var(--ef-danger); font-size: 13px;"
        >
            安全策略要求此项必须开启。
        </p>
    </div>
</Demo>

## 随表单提交

开关是原生 `<input type="checkbox" role="switch">`，带 `name` 时会随表单提交；`nativeValue` 决定开启时提交的值（默认 `"on"`），关闭时不提交。下面提交一次看看序列化结果。

<Demo label="表单：name 与 nativeValue">
    <form
        style="display: flex; flex-direction: column; gap: 12px; width: 320px;"
        @submit.prevent="onSubmit"
    >
        <EfSwitch
            v-model:value="warp"
            name="warp"
            native-value="enabled"
        >
            曲速引擎
        </EfSwitch>
        <EfButton
            type="submit"
            size="sm"
            variant="control"
        >
            提交表单
        </EfButton>
        <p style="margin: 0; font-family: var(--font-tech); font-size: 12px; color: var(--ef-ink-secondary);">
            提交内容：{{ submitted || "（还没提交）" }}
        </p>
    </form>
</Demo>

关闭开关再提交，字段会整个消失；需要"关 = false"也提交时，改用一对单选按钮。

## 用法

```vue
<script setup lang="ts">
import { ref } from "vue";

const power = ref(true);
</script>

<template>
    <EfSwitch v-model:value="power">供电</EfSwitch>
</template>
```

## API

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| value | `boolean` | — | 受控的开关状态 |
| defaultValue | `boolean` | `false` | 非受控时的初始状态 |
| offLabel | `string` | — | 双标签开关：关闭时的值，写在轨道左半 |
| onLabel | `string` | — | 双标签开关：开启时的值，写在轨道右半 |
| disabled | `boolean` | — | 禁用；不传时跟随 `EfField` |
| required | `boolean` | — | 必填；不传时跟随 `EfField` |
| invalid | `boolean` | — | 错误态；不传时跟随 `EfField` |
| name | `string` | — | 表单字段名；关闭时不提交 |
| nativeValue | `string` | `"on"` | 开启时随表单提交的值 |
| id | `string` | 跟随 `EfField` | 原生 `id`，用于标签关联 |

`class` 与 `style` 落在整行的 `<label>` 上，其余未声明属性（`aria-label`、`aria-describedby`）透传给内部的原生输入框。`offLabel` 与 `onLabel` 必须同时给才进入双标签形态。

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| update:value | `boolean` | 开关状态变化，配合 `v-model:value` |
| change | `Event` | 原生 `change` 事件，参数是事件对象而不是布尔值 |

### Slots

| 插槽 | 说明 |
| --- | --- |
| default | 右侧的文字标签；不传时必须自己给 `aria-label` |

## 状态与交互

| 状态 | 表现 |
| --- | --- |
| off | 轨道 `--ef-line-strong`，旋钮 `--ef-surface-raised` 停在左侧 |
| on | 轨道 `--ef-surface-inverse`，旋钮 `--ef-accent-ink-inverse` 移到右侧（`translate: 1.5rem`） |
| hover | 关：轨道提到 `--ef-ink-tertiary`；开：旋钮色不变，整行不位移；双标签轨道加深 |
| active | 不单独做按下样式，切换在 `change` 时立即生效 |
| focus-visible | 焦点环画在原生输入框上：2px `--ef-focus`，offset 2px |
| disabled | 整行字色 `--ef-ink-disabled`、轨道 `--ef-surface-muted`、旋钮 `--ef-ink-disabled`，光标 `not-allowed` |
| invalid | 轨道外加 1px `--ef-danger` 描边，并输出 `aria-invalid` |
| 双标签 | 轨道底色固定为反转块的 80%，旋钮为页面色；左右两个值按"当前 / 非当前"调字色 |
| 减少动态效果 | 旋钮位移与底色过渡由全局样式压到接近零 |

键盘：

- `Tab` / `Shift+Tab`：进入或离开开关（原生焦点，位于 `<input>` 上）。
- `Space`：切换开 / 关；这是复选框的原生行为，不需要自己模拟。
- `Enter`：在表单里会提交表单（原生复选框语义），不会切换；需要 Enter 切换时用按钮。
- 方向键不接管。

## 无障碍

- 语义是原生 `<input type="checkbox">` 加 `role="switch"`，读屏读作"开关，开 / 关"，状态来自真实的 `checked`。
- 有默认插槽时，文字包在同一个 `<label>` 里，点文字即可切换；没有文字时必须传 `aria-label`，否则是一个无名开关。
- 双标签的文字（`2D` / `3D`）是 `aria-hidden` 的装饰，可访问名称必须另外给，并且读法要自然，例如 `aria-label="三维视图"`。
- `invalid` 输出 `aria-invalid="true"`，`required` 输出原生 `required`；错误说明用 `aria-describedby` 指到开关上。
- 禁用是原生 `disabled`，不出现在 Tab 顺序里；如果用户需要知道"这里有个被锁住的设置"，请在旁边的文字里说明原因。
- 关闭时字段不参与表单提交，这与原生复选框一致；"关"也需要提交时改用单选。

## 设计说明

- **语义是原生复选框加 `role="switch"`**：读屏读作「开关，开 / 关」，空格键切换。
- **开是墨色轨道 + 强调色旋钮**，不是整条黄色轨道——黄色只点在旋钮上。关是 `--ef-line-strong`，悬停深一档。
- **双标签**：两个值各占一格、等宽，按较宽的那个定宽；轨道不随开关变色，旋钮盖住当前值。名称要写成「开 = 第二个值」的说法，如 `aria-label="三维视图"`。
- **几何**：开关 52 × 28px、圆角 999px，旋钮 20px、四边留 4px，行程 24px；双标签高 32px，左右内边距 12px，最小格宽 36px；整行最小高度 40px，与文字基线对齐。
- **动效**：旋钮位移与底色 150ms `--duration-fast` + `--ease-standard`；过渡只做 `translate` 与 `background-color`，不做缩放，避免"弹一下"。
- **令牌**：`--ef-line-strong`、`--ef-surface-inverse`、`--ef-surface-raised`、`--ef-surface-muted`、`--ef-accent-ink-inverse`、`--ef-ink-tertiary`、`--ef-ink-disabled`、`--ef-danger`、`--ef-focus`。
- **高对比模式**：关是 `ButtonText` 边线 + 实心旋钮，开是 `Highlight` 轨道 + `HighlightText` 旋钮；禁用用 `GrayText`。
- **黄色只点在旋钮上**：轨道与双标签轨道都不随开关变色，值靠旋钮的位置读出；胶囊固定 52 × 28px。

## 相关

- [复选框 Checkbox](/components/checkbox)：需要点「保存」才生效，或要一次选多项时用它。
- [单选 Radio](/components/radio)：两个互斥选项、而且"关"也要提交时用它。
- [字段 Field](/components/field)：把标签、说明、错误与开关组成一行时用它，`disabled` / `invalid` 会自动跟随。
