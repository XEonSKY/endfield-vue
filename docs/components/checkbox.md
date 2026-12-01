---
title: 复选框 Checkbox
description: 原生复选框，支持半选、错误与禁用；整行可点，菱形方案随 data-choice 全局切换。
---

<script setup>
import { computed, ref } from "vue";

const telemetry = ref(true);
const archive = ref(false);
const broadcast = ref(false);
const accepted = ref(false);
const diamond = ref(true);

/** 全选联动：父项的全选 / 半选由子项算出来 */
const picked = ref(["cargo"]);
const allPicked = computed({
    get: () => picked.value.length === 3,
    set: (value) => {
        picked.value = value ? ["cargo", "crew", "route"] : [];
    }
});
const somePicked = computed(() => picked.value.length > 0 && picked.value.length < 3);

/** 子项开关 */
function toggleItem(value, checked) {
    picked.value = checked
        ? [...picked.value, value]
        : picked.value.filter((item) => item !== value);
}
</script>

# 复选框 Checkbox

一组里可以选多个；已选是反转底加强调色记号，半选用短横。

## 基础用法

整行（控件 + 文字）都是 `<label>`，点文字等同点控件；控件本身是原生 `<input type="checkbox">`，可聚焦、可随表单提交。禁用项用原生 `disabled`，键盘会跳过。

<Demo label="基础：可用与禁用">
    <div style="display: flex; flex-direction: column">
        <EfCheckbox v-model:value="telemetry">遥测数据</EfCheckbox>
        <EfCheckbox v-model:value="archive">归档日志</EfCheckbox>
        <EfCheckbox v-model:value="broadcast" disabled>对外广播（无权限）</EfCheckbox>
    </div>
</Demo>

## 半选

一组子项只选了一部分时用 `indeterminate`，显示为短横；读屏读作"部分选中"。半选只是视觉与 ARIA 状态，不会写入 `checked`；用户点一下后浏览器会自动清掉半选。

<Demo label="全选 / 半选 / 子项联动">
    <div style="display: flex; flex-direction: column">
        <EfCheckbox
            v-model:value="allPicked"
            :indeterminate="somePicked"
        >
            全选（已选 {{ picked.length }} / 3）
        </EfCheckbox>
        <div style="display: flex; flex-direction: column; padding-left: 28px;">
            <EfCheckbox
                :value="picked.includes('cargo')"
                @update:value="toggleItem('cargo', $event)"
            >
                装载清单
            </EfCheckbox>
            <EfCheckbox
                :value="picked.includes('crew')"
                @update:value="toggleItem('crew', $event)"
            >
                随行人员
            </EfCheckbox>
            <EfCheckbox
                :value="picked.includes('route')"
                @update:value="toggleItem('route', $event)"
            >
                路线备案
            </EfCheckbox>
        </div>
    </div>
</Demo>

勾掉任意一个子项，父项变成短横；补齐三个，父项变回对勾；再点父项则全选或全不选。

## 错误与菱形方案

错误态描边变红，同时必须有文字说明；祖先带 `data-choice="diamond"` 时换成菱形。菱形方案没有对勾，"已选"就是实心块。

<Demo label="错误态与菱形方案">
    <div style="display: flex; gap: 32px; align-items: flex-start">
        <div style="display: flex; flex-direction: column; gap: 4px;">
            <EfCheckbox
                v-model:value="accepted"
                invalid
                required
                aria-describedby="agree-error"
            >
                我已阅读并同意协议
            </EfCheckbox>
            <span
                id="agree-error"
                style="color: var(--ef-danger); font-size: var(--text-sm);"
            >
                提交前必须勾选这一项。
            </span>
        </div>
        <div data-choice="diamond">
            <EfCheckbox v-model:value="diamond">菱形方案</EfCheckbox>
        </div>
    </div>
</Demo>

## 只有控件

标签文字已经在别处（表格行、图例）时可以不传默认插槽，改用 `aria-label` 给控件一个名字。未声明的属性会落到原生 `input` 上，`class` 与 `style` 落在整行上。

<Demo label="无文字标签：aria-label 命名">
    <div style="display: flex; align-items: center; gap: 24px;">
        <EfCheckbox
            aria-label="选择第 3 行：装载清单"
            :default-value="true"
        />
        <EfCheckbox
            aria-label="选择第 4 行：路线备案"
            :default-value="false"
        />
        <span style="color: var(--ef-ink-tertiary); font-size: var(--text-sm);">
            左侧两个只有控件，靠 aria-label 命名
        </span>
    </div>
</Demo>

## 用法

```vue
<script setup lang="ts">
import { ref } from "vue";

const telemetry = ref(true);
</script>

<template>
    <EfCheckbox v-model:value="telemetry">遥测数据</EfCheckbox>
</template>
```

## API

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `value` | `boolean` | `undefined` | 受控的选中状态，配合 `v-model:value`；不传时组件自己记 |
| `defaultValue` | `boolean` | `false` | 非受控时的初始状态 |
| `indeterminate` | `boolean` | `false` | 半选，显示短横；通过 DOM 属性设置，不改变 `checked` |
| `invalid` | `boolean` | `undefined` | 错误态；缺省跟随外层 `EfField` |
| `disabled` | `boolean` | `undefined` | 禁用；缺省跟随外层 `EfField` |
| `required` | `boolean` | `undefined` | 必填；缺省跟随外层 `EfField` |
| `name` | `string` | `undefined` | 表单字段名 |
| `nativeValue` | `string` | `"on"` | 随表单提交的值 |
| `id` | `string` | `undefined` | 原生 id；放进 `EfField` 时缺省自动接上 |

其余属性（`aria-label`、`aria-describedby`、`data-*` 等）落到原生 `<input>`；`class` 与 `style` 落在整行的 `<label>` 上。

### Emits

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:value` | `boolean` | 选中状态变化 |
| `change` | `Event` | 原生 `change` 事件 |

### Slots

| 插槽 | 说明 |
| --- | --- |
| `default` | 右侧的文字标签；不传时必须自己给 `aria-label` |

## 状态与交互

| 状态 | 表现 |
| --- | --- |
| 默认 | 20px 直角方格、2px `--ef-line-strong` 边线、凹陷底色 |
| hover | 边线升到 `--ef-ink-secondary`；不改变底色 |
| active | 无单独按下样式，反馈由勾选切换本身承担 |
| focus-visible | 2px `--ef-focus` 焦点环，画在 20px 方格上 |
| checked | 底色与边线换成 `--ef-surface-inverse`，记号用 `--ef-accent-ink-inverse` |
| indeterminate | 与选中同样的反转底，记号换成短横；两个记号交叉淡化 200ms |
| invalid | 边线变 `--ef-danger`，选中时仍然压回反转底；必须配可见文字说明 |
| disabled | 字色 `--ef-ink-disabled`、边框变灰、`cursor: not-allowed`、原生 `disabled` |
| required | 原生 `required`，交给浏览器与表单校验 |
| 菱形方案 | 方格 14px 并旋转 45°（对角线仍是 20px），没有对勾 |

键盘：

- `Tab` / `Shift+Tab`：进入 / 离开复选框；禁用项被跳过。
- `Space`：切换选中；这是原生复选框行为。
- `Enter`：**不**切换；复选框不响应回车，回车留给表单提交。
- 方向键、`Home` / `End`：无行为，多选组本来就是各自独立的 Tab 停靠点。

## 无障碍

- 原生 `<input type="checkbox">` 是唯一的可聚焦元素，视觉上的方格只是它的外观；整行 `<label>` 把文字与控件绑定。
- 传 `indeterminate` 时，浏览器把半选状态暴露为 `mixed`，读屏读作"部分选中"；它不会覆盖"已选 / 未选"。
- `invalid` 输出 `aria-invalid="true"`；错误说明用 `aria-describedby` 指过去（放进 `EfField` 时由 Field 自动接上）。
- 对勾与短横都是 `aria-hidden` 的图形，不参与朗读。
- 没有文字标签时，`aria-label` 落在 `input` 上；不要给整行加 `aria-label`，那会变成另一个名称。

## 设计说明

- **原生 input 为基座**：真实 `<input type="checkbox">` 画成控件本身，点击标签等同点击控件，可以随表单提交。
- **几何**：20px 见方、无圆角、2px 边线；整行最小高度 40px、上下各 8px、控件与文字间距 8px，标签换行时控件仍与第一行对齐（`height: 1lh` 的定位盒）。
- **已选**：`--ef-surface-inverse` 底 + `--ef-accent-ink-inverse` 记号。亮色下是墨底黄记号，暗色下反转块是近白、记号自动换成深档。
- **半选**只属于复选框：一组单选都没选时浏览器也会命中 `:indeterminate`，所以半选样式没有与单选共用。
- **菱形方案**不是组件属性，而是 `<html data-choice="diamond">` 这样的全局开关；14px 的方格转 45°，对角线仍是 20px，行高与对齐不变。菱形方案没有对勾，"已选"就是实心块。
- **令牌**：`--ef-line-strong`、`--ef-surface-sunken`、`--ef-surface-inverse`、`--ef-accent-ink-inverse`、`--ef-ink-disabled`、`--ef-danger`、`--ef-focus`、`--duration-fast`、`--ease-standard`。
- **高对比模式**：已选改用系统的 `Highlight` / `HighlightText`，禁用的描边与记号用 `GrayText`，菱形方案里禁用的"已选"仍保持实心。

## 相关

- [单选 Radio](/components/radio)：一组里只能选一个时用 Radio，它不是复选框的子集。
- [开关 Switch](/components/switch)：立即生效的二元设置（如启用 / 停用）用 Switch，提交时才生效的多选用 Checkbox。
- [字段 Field](/components/field)：把复选框放进表单，补标签、说明、必填与错误文案。
