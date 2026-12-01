---
title: 组合框 Combobox
description: 一个能打字的下拉：选项多到要找的时候用它，可按文字与别名筛选、可多选、可接远程检索；焦点始终留在输入框里。
---

<script setup>
import { ref } from "vue";

const operators = [
    {
        label: "近卫",
        items: [
            { value: "chen", label: "陈", keywords: ["CW-01", "Ch'en"] },
            { value: "surtr", label: "史尔特尔", keywords: ["Surtr"] },
            { value: "skadi", label: "斯卡蒂", keywords: ["Skadi"] }
        ]
    },
    {
        label: "术师",
        items: [
            { value: "amiya", label: "阿米娅", keywords: ["Amiya"] },
            { value: "eyjafjalla", label: "艾雅法拉", keywords: ["Eyjafjalla"] }
        ]
    }
];

const operator = ref("chen");
const team = ref(["chen"]);
const locked = ref(null);
const controlledOpen = ref(false);

/** 一组带禁用项的选项，用来演示方向键跳过 */
const slots = [
    { value: "a1", label: "A-01 装载位" },
    { value: "a2", label: "A-02 装载位（已占用）", disabled: true },
    { value: "a3", label: "A-03 装载位" },
    { value: "a4", label: "A-04 装载位（已占用）", disabled: true },
    { value: "a5", label: "A-05 装载位" }
];
</script>

# 组合框 Combobox

一个能打字的下拉。选项多到要找、或者使用者记得名字时用它；只有几项时用 [下拉选择](/components/select)。

## 单选

输入框里打什么就筛什么，`↑` `↓` 移动、回车选中、`Esc` 关闭；值只能是选项里有的。没打字时打开面板，焦点落在当前选项上。

<Demo label="单选：输入即筛选">
    <div style="width: 260px">
        <EfCombobox
            v-model:value="operator"
            :items="operators"
            placeholder="搜索干员"
            aria-label="干员"
        />
    </div>
</Demo>

## 多选

加 `multiple`，已选项在框里排成直角的小块，右端一个删除叉。没打字直接点选时面板留着，可以连着选；打了字搜出来再选，这一次搜索结束、面板关上。

<Demo label="多选：方块与删除叉">
    <div style="width: 320px">
        <EfCombobox
            v-model:value="team"
            multiple
            :items="operators"
            placeholder="编入队伍"
            aria-label="队伍"
        />
    </div>
</Demo>

键盘在多选里用 `Backspace` 删除最后一项；删除叉是鼠标入口，`tabindex="-1"`，不占 Tab 顺序。

## 分组与别名

选项可以按 `{ label, items }` 分组；`keywords` 放别名（编号、缩写、旧称），它们参与检索但不显示。一个都没匹配上时面板里是一行说明，不会空着。

<Demo label="分组与别名：可按编号搜索">
    <div style="width: 300px">
        <EfCombobox
            v-model:value="operator"
            :items="operators"
            empty-text="没有这个干员"
            placeholder="试试输入 CW-01"
            aria-label="干员"
        />
    </div>
</Demo>

输入 `CW-01` 或 `Ch'en` 都能命中"陈"；分组标题只在有匹配项时出现。

## 禁用选项与错误态

单个选项可以 `disabled`：方向键跳过它，点它也不选中，读屏读作"不可用"。整框 `invalid` 时底边线变红并在右侧出现菱形警示，必须再配一句可见的错误说明。

<Demo label="禁用选项与错误态" column>
    <div style="display: flex; flex-direction: column; gap: 8px; width: 300px;">
        <EfCombobox
            v-model:value="locked"
            :items="slots"
            placeholder="选择装载位"
            aria-label="装载位"
        />
        <EfCombobox
            :items="slots"
            invalid
            required
            placeholder="必填但未选"
            aria-label="装载位（必填）"
            aria-describedby="slot-hint"
        />
        <span
            id="slot-hint"
            style="color: var(--ef-danger); font-size: var(--text-sm);"
        >
            请选择一个未被占用的装载位。
        </span>
    </div>
</Demo>

## 受控展开

`v-model:open` 接管面板开关；`clear` 与右侧三角也在组件内部发 `update:open`。适合"点外部链接直接展开并聚焦"这类联动。

<Demo label="受控展开：外部按钮开关" column>
    <div style="display: flex; flex-direction: column; gap: 8px; width: 300px;">
        <EfCombobox
            v-model:open="controlledOpen"
            v-model:value="operator"
            :items="operators"
            placeholder="搜索干员"
            aria-label="干员"
        />
        <div style="display: flex; align-items: center; gap: 8px;">
            <EfButton
                size="sm"
                variant="light"
                @click="controlledOpen = !controlledOpen"
            >
                切换面板
            </EfButton>
            <span style="color: var(--ef-ink-tertiary); font-size: var(--text-sm);">
                面板{{ controlledOpen ? "已展开" : "已收起" }}
            </span>
        </div>
    </div>
</Demo>

## 远程检索

选项由服务器按输入的文字返回时：`filter` 关掉（不在本地再筛一遍），`loading` 亮起时面板里出一行"正在查找…"，自己的请求写在 `@input-value-change` 里。

```vue
<EfCombobox
    v-model:value="selected"
    :items="results"
    :filter="false"
    :loading="pending"
    :empty-text="pending ? undefined : '没有匹配的选项'"
    @input-value-change="search"
/>
```

检索过程中把 `emptyText` 置空，避免"正在查找…"和"没有匹配的选项"同时出现。

## 用法

```vue
<script setup lang="ts">
import { ref } from "vue";

const operators = [
    {
        label: "近卫",
        items: [
            { value: "chen", label: "陈", keywords: ["CW-01"] },
            { value: "surtr", label: "史尔特尔" }
        ]
    },
    {
        label: "术师",
        items: [{ value: "amiya", label: "阿米娅", keywords: ["Amiya"] }]
    }
];
const value = ref<string | null>(null);
</script>

<template>
    <EfCombobox
        v-model:value="value"
        :items="operators"
        placeholder="搜索干员"
        aria-label="干员"
    />
</template>
```

## API

### Props

| 名称 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `items` | `ComboboxOption[] \| ComboboxOptionGroup[]` | `[]` | 选项，或者 `{ label, items }` 的分组；两种不要混着传，第一项带 `items` 就按分组处理 |
| `value` | `string \| string[] \| null` | `undefined` | 选中的值，受控；多选时是数组 |
| `defaultValue` | `string \| string[] \| null` | `undefined` | 非受控时的初始值；多选缺省为 `[]`，单选为 `null` |
| `multiple` | `boolean` | `false` | 可多选；已选项在框里排成小块 |
| `placeholder` | `string` | `undefined` | 没选时输入框里的提示；多选已有项时不再显示 |
| `name` | `string` | `undefined` | 表单字段名；用隐藏 input 提交，多选提交多个同名值 |
| `variant` | `"sunken" \| "outline"` | `"sunken"` | 外框的画法，和输入框一致 |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | 32 / 40 / 56px 高；多选时是最小高度 |
| `panelVariant` | `"plain" \| "strong"` | `"plain"` | 面板跟随主题，或固定的深色面板 |
| `emptyText` | `string` | `"没有匹配的选项"` | 一个都没匹配上时的说明 |
| `loading` | `boolean` | `false` | 正在取选项：面板里出一行"正在查找…"，列表带 `aria-busy` |
| `loadingText` | `string` | `"正在查找…"` | loading 时那一行的文字 |
| `filter` | `boolean` | `true` | 关掉之后不在本地筛选（远程检索） |
| `clearLabel` | `string` | `"清除"` | 清除钮的可访问名称 |
| `toggleLabel` | `string` | `"展开选项"` | 右侧三角按钮的可访问名称 |
| `invalid` | `boolean` | `false` | 错误态：底边线变红，右侧出现菱形图标 |
| `disabled` | `boolean` | `false` | 禁用 |
| `required` | `boolean` | `false` | 给读屏的必填标记（`aria-required`） |
| `open` | `boolean` | `undefined` | 面板是否展开，受控；可写 `v-model:open` |
| `defaultOpen` | `boolean` | `false` | 非受控时的初始展开状态 |
| `removeLabel` | `(label: string) => string` | `label => 移除${label}` | 多选小块上删除叉的可访问名称 |
| `id` | `string` | `undefined` | 输入框的 id |

`class` 与 `style` 落在最外层容器；其余未声明的属性（`aria-label`、`aria-describedby`、`data-*`）落到真正的 `<input>` 上。

### Emits

| 名称 | 参数 | 说明 |
| --- | --- | --- |
| `update:value` | `string \| string[] \| null` | 选中值变化，配合 `v-model:value` |
| `update:open` | `boolean` | 面板开关变化，配合 `v-model:open` |
| `input-value-change` | `string` | 输入框里的文字变了；远程检索时在这里发请求 |
| `change` | `string \| string[] \| null` | 与 `update:value` 同一时刻抛出，值相同 |

### Slots

无；选项、分组标题与空态都由 `items` 与文案属性决定。

### 类型

```ts
interface ComboboxOption {
    value: string;
    label: string;
    keywords?: readonly string[];
    disabled?: boolean;
}

interface ComboboxOptionGroup {
    label: string;
    items: readonly ComboboxOption[];
}
```

## 状态与交互

| 状态 | 表现 |
| --- | --- |
| hover（未聚焦） | `sunken` 底边线升到 `--ef-ink-secondary`；`outline` 整圈边线同样变深 |
| focus-within | `sunken` 从左侧擦出 2px 墨线；`outline` 的墨色框从左向右裁入，300ms `--ease-exit` |
| open | 同上，焦点在输入框里时与聚焦态一致；三角旋转 90° 指向上/下 |
| active 选项 | 叠 5% 墨色；已选项被移到时加深一档（`--ef-line`），深色面板用 `--ef-action-pressed` |
| selected 选项 | 加 3px 左缘墨线 + `--ef-surface-muted` 底；深色面板是行动色底 |
| disabled 选项 | 字色 `--ef-ink-disabled`、`cursor: not-allowed`、方向键跳过 |
| invalid | 外框边线 `--ef-danger` + 右侧菱形警示图标 |
| disabled 整框 | 字色与边线降档、原生 `disabled`、清除与三角都禁用 |
| loading | 面板顶部一行旋转方块 + 文案，列表 `aria-busy="true"` |
| 空结果 | 面板顶部一行 `emptyText`，列表为空 |

键盘：

- `↓` / `↑`：打开面板并移动高亮；已打开时逐项移动，跳过禁用项，到端点绕回。
- `Enter`：选中高亮项；多选时切换它并保持面板（除非这次是打字筛出来的）。
- `Esc`：面板打开时关闭并清空检索词，输入框回到已选值；已关闭且有检索词时只清检索词。
- `Backspace`：输入框为空且多选时，删除最后一项已选值。
- `Tab`：面板打开时先关闭面板，再按常规顺序离开组件。
- 其余字符：直接进入输入框并触发筛选与 `input-value-change`。

## 无障碍

- 输入框是 `role="combobox"`，带 `aria-expanded`、`aria-controls`、`aria-autocomplete="list"`；焦点始终留在输入框，高亮项通过 `aria-activedescendant` 指向选项 id。
- 列表是 `role="listbox"`，多选时 `aria-multiselectable="true"`；每个选项是 `role="option"`，带 `aria-selected` 与 `aria-disabled`。
- 分组用 `role="group"` + `aria-label`，组标题是普通文本。
- 结果数量、加载与空态放在 `aria-live="polite"` 的状态行里，输入时不会打断朗读。
- 清除钮、三角钮都是纯图标按钮，名称来自 `clearLabel` / `toggleLabel`；它们 `tabindex="-1"`，键盘用户用 `Esc`、`Backspace` 与 `↓` 完成同样的事。多选小块的删除叉同理。
- `invalid` 输出 `aria-invalid`，`required` 输出 `aria-required`；错误说明用 `aria-describedby` 指向可见文字。

## 设计说明

- **外框就是输入框的外框**：从左到右是输入框、错误图标、清除钮（有值或检索词时才出现）、实心三角。焦点一直在输入框里，"移到了哪一项"只靠底色表示。
- **几何**：三档高度 32 / 40 / 56px；`sunken` 是凹陷底 + 2px 底边线，`outline` 是 1px 整圈；多选时高度改成最小高度，已选小块 24px 高（`sm` 20px、`lg` 32px）。
- **筛选**匹配 `label` 与 `keywords`，`NFKC` 归一化后不分大小写、不分全半角。拼音检索没有做：需要时把拼音放进 `keywords`。
- **多选的小块**用直角——它是已经定下来的值，不是会自己变的状态。
- **面板**与下拉选择、下拉菜单同一份画法：上缘一条 50% 宽的行动色刻线、1px 边线、`--shadow-sm`、顶部 4px 内边距；出现时从上方位移 `--motion-shift` 并淡入，200ms。
- **不是"带建议的输入框"**：打了一半没选就离开，输入框回到原来的值。
- **令牌**：`--ef-surface-sunken`、`--ef-surface-raised`、`--ef-line-strong`、`--ef-ink`、`--ef-ink-secondary`、`--ef-ink-tertiary`、`--ef-danger`、`--ef-action`、`--ef-focus`、`--shadow-sm`、`--duration-fast` / `--duration-base`。

## 相关

- [下拉选择 Select](/components/select)：选项少、只需要点选时用它，交互更简单。
- [标签输入 TagInput](/components/tag-input)：输入自由文本并攒成标签，不要求值来自固定选项。
- [字段 Field](/components/field)：把组合框放进表单，补标签、说明与错误文案。
