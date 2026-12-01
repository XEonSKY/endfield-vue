---
title: 标签输入 TagInput
description: 自己打出来的一串短词：回车或分隔符添加，粘贴自动拆分，可按个数与自定义规则把关；盒子只占一个 Tab 停靠点。
---

<script setup lang="ts">
import { ref } from "vue";

const tags = ref<string[]>(["荒原", "源石"]);
const limited = ref<string[]>([]);
const message = ref("");
const sized = ref<string[]>(["A-07"]);
const strict = ref<string[]>(["已确认"]);
const committed = ref<string[]>([]);
const payload = ref("");

/** 至少两个字 */
const validate = (text: string): string | null => (text.length >= 2 ? null : "至少两个字");

function onReject(text: string, reason: "duplicate" | "max" | "invalid", detail?: string): void {
    message.value = reason === "invalid" ? (detail ?? "校验没过") : `${text} 没有加进来`;
}

function onSubmit(event: Event) {
    const data = new FormData(event.target as HTMLFormElement);
    payload.value = data.getAll("keywords").join("、") || "（空）";
}
</script>

# 标签输入 TagInput

自己打出来的一串短词：关键词、标签、收件人。回车或者打出分隔符就加一个，粘贴一串会拆开。

## 基础

回车提交；打出半角或全角逗号也提交；离开输入框时没提交的字同样会加进去（`commitOnBlur`）。框里空着时按 `Backspace` 删掉最后一个。

<Demo label="基础：回车或逗号添加">
    <div style="width: 340px">
        <EfTagInput
            v-model:value="tags"
            placeholder="回车或逗号添加"
            aria-label="关键词"
        />
    </div>
</Demo>

## 上限与校验

`max` 到了之后右端的计数变成 `ink`，再加会被拒；`validate` 返回一句话就是不让加。三种拒绝（重复、超上限、没过校验）都会抛出 `reject`，由调用方决定怎么提示。

<Demo label="最多 3 个，至少两个字">
    <div style="width: 340px">
        <EfTagInput
            v-model:value="limited"
            :max="3"
            :validate="validate"
            invalid
            placeholder="试着输入一个单字"
            aria-label="标签"
            @reject="onReject"
        />
    </div>
</Demo>

<p style="color: var(--ef-ink-secondary); font-size: var(--text-sm)">
    {{ message }}
</p>

## 尺寸与描边

三档最小高度 32 / 40 / 56px，和输入框一致；`outline` 是 1px 闭合外框，压在浅色块上比凹陷底更清楚。标签多时行数增加、外框自然长高，高度不是固定的。

<Demo label="三档尺寸与描边">
    <div style="display: flex; flex-direction: column; gap: 14px; width: 340px;">
        <EfTagInput
            v-model:value="sized"
            size="sm"
            placeholder="小号"
            aria-label="小号标签输入"
        />
        <EfTagInput
            v-model:value="sized"
            size="md"
            variant="outline"
            placeholder="中号 · 描边"
            aria-label="中号描边标签输入"
        />
        <EfTagInput
            v-model:value="sized"
            size="lg"
            placeholder="大号"
            aria-label="大号标签输入"
        />
        <EfTagInput
            v-model:value="sized"
            disabled
            placeholder="禁用"
            aria-label="禁用的标签输入"
        />
    </div>
</Demo>

## 只读

`readonly` 时只列出来，不能加也不能删，小块上没有叉；与 `disabled` 的区别是它仍然可聚焦、可全选复制。

<Demo label="只读">
    <div style="width: 340px">
        <EfTagInput
            :value="['荒原', '北岭', '源石']"
            readonly
            aria-label="已有关键词"
        />
    </div>
</Demo>

## 自定义分隔符与关闭自动提交

`separators` 换成自己习惯的符号（这里用分号）；`commit-on-blur="false"` 之后，离开输入框不会把没提交的字加进去，必须回车或打分隔符。适合"打了一半先离开"不算数的场景。

<Demo label="分号分隔、离开不提交">
    <div style="width: 340px">
        <EfTagInput
            v-model:value="strict"
            :separators="[';']"
            :commit-on-blur="false"
            placeholder="输入后按分号或回车"
            aria-label="确认项"
        />
    </div>
</Demo>

## 随表单提交

带 `name` 时每个标签输出一个同名的隐藏字段，值就是标签本身。下面提交一次，看看服务端会收到什么。

<Demo label="表单：每个标签一个字段">
    <form
        style="display: flex; flex-direction: column; gap: 12px; width: 340px;"
        @submit.prevent="onSubmit"
    >
        <EfTagInput
            v-model:value="committed"
            name="keywords"
            placeholder="输入关键词"
            aria-label="关键词"
        />
        <EfButton
            type="submit"
            size="sm"
            variant="control"
        >
            提交表单
        </EfButton>
        <p style="margin: 0; font-family: var(--font-tech); font-size: 12px; color: var(--ef-ink-secondary);">
            keywords：{{ payload || "（还没提交）" }}
        </p>
    </form>
</Demo>

## 用法

```vue
<script setup lang="ts">
import { ref } from "vue";
import { EfTagInput, type TagInputRejectReason } from "endfield-vue";

const tags = ref<string[]>(["荒原"]);
const message = ref("");

const validate = (text: string) => (text.length >= 2 ? null : "至少两个字");

function onReject(text: string, reason: TagInputRejectReason, detail?: string) {
    message.value = reason === "invalid" ? detail ?? "" : `${text} 没有加进来`;
}
</script>

<template>
    <EfTagInput
        v-model:value="tags"
        name="keywords"
        :max="5"
        :validate="validate"
        placeholder="回车添加"
        aria-label="关键词"
        @reject="onReject"
    />
</template>
```

## API

### Props

| 名称 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| value | `string[]` | — | 受控的值 |
| defaultValue | `string[]` | `[]` | 非受控时的初始值 |
| name | `string` | — | 表单字段名：每个标签一个同名的隐藏字段 |
| max | `number` | — | 最多几个；传了右端出现计数 |
| validate | `(text, current) => string \| false \| null \| undefined` | — | 返回一句话就是不让加，这句话交给 `reject` 的第三个参数 |
| separators | `readonly string[]` | `[",", "，"]` | 打出这些字符就提交；回车总是提交，换行也算分隔 |
| commitOnBlur | `boolean` | `true` | 离开输入框时把没提交的字也加进去 |
| variant | `"sunken" \| "outline"` | `"sunken"` | 外框的画法，和输入框一致 |
| size | `"sm" \| "md" \| "lg"` | `"md"` | 32 / 40 / 56px：这是最小高度，标签多了会换行 |
| invalid | `boolean` | `false` | 错误态：底边线变红，右侧出现菱形图标 |
| disabled | `boolean` | `false` | 禁用 |
| readonly | `boolean` | `false` | 只读：能看见、能选中，不能改 |
| required | `boolean` | `false` | 必填：一个标签都没有时表单不通过 |
| placeholder | `string` | — | 框里没有标签时的提示 |
| removeLabel | `(tag: string) => string` | `移除某某` | 小块上删除叉的可访问名称 |
| labels | `Partial<TagInputLabels>` | — | 读屏听到的那几句话，换哪句传哪句 |

`class` 与 `style` 落在最外层容器上，其余未声明属性（`aria-label`、`id`、`aria-describedby`）透传给内部的原生输入框。

### Emits

| 名称 | 参数 | 说明 |
| --- | --- | --- |
| update:value | `string[]` | 标签变化，配合 `v-model:value` |
| change | `string[]` | 与 `update:value` 同一时刻抛出 |
| reject | `(text, reason, message?)` | 一个词没加成：`"duplicate" \| "max" \| "invalid"`；第三个参数是 `validate` 返回的那句话 |

### Slots

无。标签内容只来自 `value` / `defaultValue`，不提供自定义小块的插槽。

### 类型

```ts
type TagInputRejectReason = "duplicate" | "max" | "invalid";

interface TagInputLabels {
    summary: (tags: readonly string[]) => string;
    added: (tag: string) => string;
    removed: (tag: string) => string;
    duplicate: (tag: string) => string;
    max: (max: number) => string;
}
```

## 状态与交互

| 状态 | 表现 |
| --- | --- |
| hover（外框） | 未聚焦、未禁用、非错误时，边线提到 `--ef-ink-secondary` |
| focus-within | 底线从左展开成墨色（sunken）或外框从左向右合拢（outline），和输入框同一套 |
| active | 不加按下样式；点击框内空白直接把焦点交给输入框 |
| disabled | 字色 `--ef-ink-disabled`、边线 `--ef-line`、光标 `not-allowed`，小块的叉不渲染 |
| readonly | 保留正常配色与可聚焦性，但不能加、不能删，小块上没有叉 |
| invalid | 外框 `--ef-danger`，右侧出现菱形图标，输出 `aria-invalid` |
| max 到达 | 计数变为 `--ef-ink` 并停在"3 / 3"，再提交被拒并发 `reject` |
| 重复 | 已有的小块填充反转 400ms（不是黄色——这不是选中），框里的字留着方便改 |
| 新增 | 小块淡入 150ms；删除时宽度收到 0 并淡出，后面的小块滑过来补位 |
| 减少动态效果 | 不挂过渡类，删除当场移除，不做宽度动画 |

键盘：

- `Tab` / `Shift+Tab`：整个控件只有一个停靠点（输入框）；小块上的叉 `tabindex="-1"`，鼠标和读屏点得到，但不占 Tab。
- `Enter`：提交框里的字；输入法组字时的回车是在选字，不算提交。框里空着时回车留给表单。
- `,` / `，`（或自定义分隔符）：输入时立即拆分提交。
- `Backspace`：框里空着时删掉最后一个标签；焦点在小块上时删掉该块。
- `←`：光标在输入框最左时移到最后一个标签；在小块上继续 `←` 往前，`→` 往后，到末尾回到输入框。
- `Delete`：焦点在小块上时删掉它，焦点落到相邻的块（最后一个删完则回到输入框）。

## 无障碍

- 内部是原生 `<input type="text">`，用 `aria-label` 或 `EfField` 命名；标签清单通过一条 `.ef-sr-only` 的说明（"已有 2 个标签：荒原、源石"）挂在 `aria-describedby` 上。
- 添加、删除、重复、超限都写进 `aria-live="polite"` 的隐藏区域，读屏会听到"已添加北岭""已经有北岭了"。
- 每个小块的删除叉是原生 `<button>`，名称由 `removeLabel` 生成（默认"移除某某"），不是无名的 ×。
- `invalid` / `required` 分别输出 `aria-invalid` / `aria-required`；错误原因由外部文字或 `EfField` 提供。
- 计数与错误图标都是 `aria-hidden`，避免读屏把"2 / 5"当成正文；需要播报数量时已有 summary。
- 删除过程中的小块会被移出无障碍树（`aria-hidden` + `inert`），不会在退场动画里被读屏重复念到。

## 设计说明

- **外框就是输入框的外框**：两种变体、各状态的边线颜色都一样，三档尺寸是最小高度，标签多了换行、外框长高。
- **小块**是直角、`--ef-surface-muted` 底，右端一个删除叉（`--ef-ink-secondary`，悬停 `--ef-ink` + `--ef-line` 底）。直角——它是已经定下来的值，不是会自己变的状态。
- **怎么加**：回车；打出分隔符；粘贴带分隔符或换行的文字会拆成几个。分隔符是在"框里的字变了"的时候处理的，不看按的是哪个键：中文输入法打出来的"、"、粘贴进来的都走这一条。
- **三种不加都不是静悄悄的**：重复时已有的那个小块闪一下，框里的字留着方便改；到上限时计数已经是满的；没过校验时 `validate` 那句话交给 `reject`，由调用方放进 `EfField` 的 `error`。控件自己不画错误文字，那是字段的事。
- **几何**：外框最小高 32 / 40 / 56px；内部行内边距 `4px 0 4px 8px`、间隙 4px；小块高 24px（sm 20px / lg 32px）、右端叉 24px；计数与图标在右端，底对齐。
- **动效**：小块淡入与删除 150ms `--duration-fast` + `--ease-standard`；重复闪烁 400ms；退场时把宽度、内边距与负外边距一起收到 0，后面的块才能平滑补位。
- **令牌**：`--ef-surface-sunken`、`--ef-surface`、`--ef-surface-muted`、`--ef-surface-inverse`、`--ef-ink`、`--ef-ink-secondary`、`--ef-ink-inverse`、`--ef-ink-disabled`、`--ef-line`、`--ef-line-strong`、`--ef-danger`、`--ef-focus`。
- **行为约定**：小块是直角；重复项闪烁而不是变黄；三种拒绝都通过事件交给调用方。

## 相关

- [组合框 Combobox](/components/combobox)：从现成选项里挑多个，而不是自己打，用 Combobox 的多选。
- [标签 Tag](/components/tag)：只是展示、不需要用户增删时用 Tag。
- [字段 Field](/components/field)：把标签、说明、错误与这个输入组成一行时用它。
