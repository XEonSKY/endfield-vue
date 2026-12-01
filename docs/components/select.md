---
title: 下拉选择 Select
description: 外观同输入框的触发器 + 一个落在下方的面板；支持单选、多选、分组、筛选与受控展开，并用 listbox 语义把键盘位置报给读屏。
---

<script setup lang="ts">
import { ref } from "vue";

const faction = ref<string | null>("endfield");
const factions = [
    { value: "endfield", label: "终末地工业" },
    { value: "rhodes", label: "罗德岛" },
    { value: "abyss", label: "深池", disabled: true }
];

const tags = ref<string[]>(["wasteland", "ridge"]);
const tagOptions = [
    { value: "wasteland", label: "荒原" },
    { value: "ridge", label: "北岭" },
    { value: "originium", label: "源石" },
    { value: "ruins", label: "遗迹" }
];

const ruin = ref<string | null>(null);
const equipment = ref<string | null>(null);
const equipmentList = [
    { value: "blade", label: "长柄刀" },
    { value: "lance", label: "骑枪" },
    { value: "plate", label: "轻甲" },
    { value: "shield", label: "重盾（未解锁）", disabled: true }
];

const sizeValue = ref<string | null>("rhodes");
const brokenValue = ref<string | null>(null);
const panelOpen = ref(false);
const openValue = ref<string | null>(null);
</script>

# 下拉选择 Select

选项十来个以内、扫一眼就能找到时用它：外观同输入框，点开是一块落在下方的面板。

## 单选

选中的那一项在面板里是浅灰底加左缘墨色条；触发器里显示它的文字。

<Demo label="单选">
    <div style="width: 240px">
        <EfSelect
            v-model:value="faction"
            :items="factions"
            aria-label="阵营"
        />
    </div>
</Demo>

## 多选

加 `multiple`，值变成字符串数组。选项行首是一个小方格，选了不关面板；触发器里用顿号连起来，两项以上时后面跟一个不会被截掉的计数。

<Demo label="多选">
    <div style="width: 280px">
        <EfSelect
            v-model:value="tags"
            multiple
            :items="tagOptions"
            placeholder="选择标签"
            aria-label="标签"
        />
    </div>
</Demo>

## 分组

面板里的内容可以自己写：`EfSelectGroup` 分组、`EfSelectItem` 一项、`EfSelectSeparator` 分隔线。这时仍要把全部选项传给 `items`——触发器靠它显示当前项的文字。

<Demo label="分组">
    <div style="width: 260px">
        <EfSelect
            v-model:value="equipment"
            :items="equipmentList"
            panel-variant="strong"
            placeholder="选择装备"
            aria-label="装备"
        >
            <EfSelectGroup label="武器">
                <EfSelectItem value="blade">
                    长柄刀
                </EfSelectItem>
                <EfSelectItem value="lance">
                    骑枪
                </EfSelectItem>
            </EfSelectGroup>
            <EfSelectSeparator />
            <EfSelectGroup label="护具">
                <EfSelectItem value="plate">
                    轻甲
                </EfSelectItem>
                <EfSelectItem
                    value="shield"
                    disabled
                >
                    重盾（未解锁）
                </EfSelectItem>
            </EfSelectGroup>
        </EfSelect>
    </div>
</Demo>

## 筛选

选项多的时候加 `searchable`，面板顶部多一个筛选框；边打边筛，`↑` `↓` 在结果里走。输入框里的 `Home` `End` 只是移动光标，不会跳选项。

<Demo label="筛选">
    <div style="width: 240px">
        <EfSelect
            v-model:value="ruin"
            :items="tagOptions"
            searchable
            search-placeholder="搜索标签"
            placeholder="选择标签"
            aria-label="标签"
        />
    </div>
</Demo>

## 尺寸与状态

三档高度 32 / 40 / 56px，和 [输入框](/components/input) 同高，并排放在表单里不会参差。`sunken` 是默认的凹陷底 + 2px 底线，`outline` 是 1px 闭合外框；错误态把外框换成了危险色并在右侧加一枚菱形图标，禁用态整体降到灰字色且打不开面板。

<Demo label="三档尺寸、描边、错误与禁用">
    <div style="display: flex; flex-direction: column; gap: 16px; width: 260px;">
        <EfSelect
            v-model:value="sizeValue"
            size="sm"
            :items="factions"
            aria-label="小尺寸阵营"
        />
        <EfSelect
            v-model:value="sizeValue"
            size="md"
            variant="outline"
            :items="factions"
            aria-label="中尺寸阵营"
        />
        <EfSelect
            v-model:value="sizeValue"
            size="lg"
            :items="factions"
            aria-label="大尺寸阵营"
        />
        <EfSelect
            v-model:value="brokenValue"
            :items="factions"
            invalid
            placeholder="必选一项"
            aria-label="错误态阵营"
        />
        <EfSelect
            v-model:value="sizeValue"
            :items="factions"
            disabled
            aria-label="禁用阵营"
        />
    </div>
</Demo>

错误态下方记得配一句说明文字，不要只靠颜色；禁用时值仍然会随表单提交，只是改不了。

## 受控展开

`open` 一旦传入，面板的开关就交给外部：组件只发 `update:open`，不再自己改。用来做"从别处聚焦到这个选择器并展开"之类的联动。

<Demo label="受控展开与收起">
    <div style="display: flex; flex-direction: column; gap: 12px; width: 280px;">
        <EfButton
            size="sm"
            variant="control"
            @click="panelOpen = !panelOpen"
        >
            {{ panelOpen ? "收起面板" : "展开面板" }}
        </EfButton>
        <EfSelect
            v-model:value="openValue"
            v-model:open="panelOpen"
            :items="tagOptions"
            placeholder="选择标签"
            aria-label="受控标签"
        />
        <span style="color: var(--ef-ink-tertiary); font-size: var(--text-sm);">
            当前：{{ openValue ?? "未选择" }}
        </span>
    </div>
</Demo>

## 用法

```vue
<script setup lang="ts">
import { ref } from "vue";
import { EfSelect, type SelectOption } from "endfield-vue";

const factions: SelectOption[] = [
    { value: "endfield", label: "终末地工业" },
    { value: "rhodes", label: "罗德岛" },
    { value: "abyss", label: "深池", disabled: true }
];
const value = ref<string | null>("endfield");
</script>

<template>
    <EfSelect
        v-model:value="value"
        :items="factions"
        placeholder="选择阵营"
        aria-label="阵营"
    />
</template>
```

## API

### Props

| 名称 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| items | `SelectOption[]` | `[]` | 选项；用子元素自定义面板时也要传，触发器靠它显示文字 |
| value | `string \| string[] \| null` | — | 选中的值，受控；多选时是数组 |
| defaultValue | `string \| string[] \| null` | — | 非受控时的初始值；多选时初始值是 `[]` |
| multiple | `boolean` | `false` | 可多选；值是数组，选了不关面板 |
| searchable | `boolean` | `false` | 面板顶部多一个筛选框（需要 `items`） |
| placeholder | `string` | `"请选择"` | 没选时显示的文字 |
| searchPlaceholder | `string` | `"搜索选项"` | 筛选框的提示，也是它的可访问名称 |
| emptyText | `string` | `"没有匹配的选项"` | 一个都没筛出来时的说明 |
| name | `string` | — | 表单字段名；多选时每个值一个同名字段 |
| variant | `"sunken" \| "outline"` | `"sunken"` | 触发器外框的画法，和输入框一致 |
| size | `"sm" \| "md" \| "lg"` | `"md"` | 32 / 40 / 56px 高 |
| panelVariant | `"plain" \| "strong"` | `"plain"` | 面板跟随主题，或固定的深色面板 |
| invalid | `boolean` | `false` | 错误态：外框变红，右侧出现菱形图标 |
| disabled | `boolean` | `false` | 禁用 |
| required | `boolean` | `false` | 给读屏的必填标记 |
| open | `boolean` | — | 面板是否展开，受控 |
| defaultOpen | `boolean` | `false` | 非受控时的初始展开状态 |
| id | `string` | — | 触发按钮的 id |

`class` 与 `style` 落在最外层容器上；其余未声明的属性（`aria-label`、`data-*`）透传给触发按钮，所以可访问名称直接写在组件上即可。

### Emits

| 名称 | 参数 | 说明 |
| --- | --- | --- |
| update:value | `string \| string[] \| null` | 选中值变化，配合 `v-model:value` |
| update:open | `boolean` | 面板开关变化，配合 `v-model:open` |
| change | `string \| string[] \| null` | 与 `update:value` 同一时刻抛出，方便直接监听 |

### Slots

| 名称 | 参数 | 说明 |
| --- | --- | --- |
| default | — | 自定义面板内容：`EfSelectItem` / `EfSelectGroup` / `EfSelectSeparator` |
| value | `{ selected: SelectOption[] }` | 自定义触发器里的显示；返回已选项，多选时是数组 |

### 子组件

| 组件 | Props | 说明 |
| --- | --- | --- |
| `EfSelectItem` | `value: string`（必填）、`disabled = false`；默认插槽是选项文字 | 一个选项，多选时行首自动加小方格 |
| `EfSelectGroup` | `label: string`（必填） | 一组选项，小标题 + 内容，`role="group"` |
| `EfSelectSeparator` | — | 分隔线，`role="separator"`，不可聚焦 |

## 状态与交互

| 状态 | 表现 |
| --- | --- |
| hover | 外框线从 `--ef-line-strong` 提到 `--ef-ink-secondary`；只在未聚焦、未展开、未禁用、非错误态时生效 |
| active | 触发器不单独做按下样式，反馈交给面板开合 |
| focus-visible | 焦点环 2px `--ef-focus`，`outline-offset: -2px`，画在按钮里侧；底线同时从左向右展开成墨色 |
| open | 底线保持墨色，右侧三角由朝下翻成朝上，面板落下方 4px 处 |
| disabled | 字色 `--ef-ink-disabled`、线 `--ef-line`、光标 `not-allowed`，按钮禁用后不接受键盘与点击 |
| invalid | 外框 `--ef-danger`，右侧出现 `StatusDanger` 图标；面板仍可打开，方便用户改正 |
| selected | 浅色面板：`--ef-surface-muted` 底 + 左缘 3px 墨条；深色面板：整行 `--ef-action` 黄底墨字 |
| 键盘高亮 | `data-active` 行叠 5% 墨色；当前项被高亮时换成 `--ef-line`，不把选中底盖掉 |
| loading | 不支持；面板是同步渲染的本地数据，异步加载请自己在面板里放 `EfSpinner` |

键盘：

- `Tab` / `Shift+Tab`：进入或离开触发器；面板打开时按 `Tab` 会关闭面板并继续往后走。
- `Enter` / `Space` / `↓` / `↑`：打开面板；打开后 `↑` `↓` 在选项间移动，跳过禁用项并循环。
- `Home` / `End`：跳到第一个 / 最后一个可用选项（焦点在筛选框里时保留给光标）。
- `Enter`：选中当前高亮项；单选立即收起并把焦点还给触发器，多选留在面板里。
- `Esc`：关闭面板，焦点回到触发器。
- 字母键：跳到以该字母开头的选项，500ms 内连打按一个词处理；开了 `searchable` 时字母直接进筛选框。

## 无障碍

- 触发器是原生 `<button>`，带 `role="combobox"`、`aria-haspopup="listbox"`、`aria-expanded` 与 `aria-controls`，读屏会读成"折叠的、阵营、组合框"。
- 面板是 `role="listbox"`；多选时补 `aria-multiselectable`。焦点留在 listbox 上，当前项用 `aria-activedescendant` 指向 `role="option"` 的行，而不是把焦点搬来搬去。
- 选项带 `aria-selected`；禁用项用 `aria-disabled`，读屏读成"不可用"，但它仍留在列表里，让人知道有这个选项。
- `invalid` 会输出 `aria-invalid="true"`，`required` 会输出 `aria-required="true"`；错误说明文字请用 `aria-describedby` 指到触发器上。
- 纯图标的三角与错误菱形都是 `aria-hidden`，名称只由使用方的 `aria-label` 提供；不传时读屏只会读到当前值。

## 设计说明

- **触发器就是输入框**：两种变体、三档尺寸、各状态的边线颜色都和 `EfInput` 相同，并排放不会走样；焦点环画在按钮里面，外框才是"控件"的形状。右侧的实心三角闭合时朝下，展开时翻成朝上。
- **面板**是直角 + 1px `--ef-line` + `--shadow-sm`，顶部一条半宽的行动色细条，条上挂一个向下的缺口记号；面板落在触发器下方、与它等宽，放不下时翻到上面。
- **几何**：触发器内边距 `0 12px`，值区与图标间距 8px；选项行最小 36px、内边距 `6px 12px`，面板上下留 4px，列表最高 20rem 后滚动。
- **动效**：面板 150ms 从上方 4px 处淡入，用 `--duration-fast` + `--ease-standard`；底线展开用 `--duration-base` + `--ease-exit`。
- **令牌**：`--ef-surface-sunken`、`--ef-surface-raised`、`--ef-line`、`--ef-line-strong`、`--ef-ink`、`--ef-ink-secondary`、`--ef-ink-tertiary`、`--ef-ink-disabled`、`--ef-action`、`--ef-danger`、`--ef-focus`。
- **面板的识别符号**：顶部一条行动色细条、多选的小方格与深色面板里的整行黄底；样式全部走令牌与 scoped CSS，没有工具类。

## 相关

- [组合框 Combobox](/components/combobox)：选项上百条、需要边打字边从远端取结果时用它，Select 的筛选只在本地 `items` 里过。
- [下拉菜单 Dropdown Menu](/components/dropdown-menu)：点开的是"动作"而不是"值"时用它。
- [单选 Radio](/components/radio)：两三个选项且全都要露在外面时，用一排单选比藏进面板更省一次点击。
