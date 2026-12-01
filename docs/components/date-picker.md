---
title: 日期选择 DatePicker
description: 一个字段加一块带月历的面板；值为 YYYY-MM-DD 字符串，面板底部有今天 / 清除，另附日期范围 DateRangePicker。
---

<script setup lang="ts">
import { ref } from "vue";

type DateRange = [string, string];

const day = ref<string | null>("2026-10-09");
const range = ref<DateRange | null>(["2026-10-03", "2026-10-12"]);
const requiredDay = ref<string | null>(null);
const sameDay = ref<DateRange | null>(["2026-10-09", "2026-10-09"]);
const customOpen = ref(false);
const blockedDay = ref<string | null>("2026-10-09");

/** 周六、周日不可选 */
const isWeekend = (date: string): boolean => {
    const weekday = new Date(`${date}T00:00:00Z`).getUTCDay();
    return weekday === 0 || weekday === 6;
};

/** 自定义展示格式：面板里仍是 YYYY-MM-DD，字段里可读成中文本地写法 */
function formatDate(date: string): string {
    const [year, month, dayOfMonth] = date.split("-");
    return `${year} 年 ${month} 月 ${dayOfMonth} 日`;
}
</script>

# 日期选择 DatePicker

一个字段，点开是一块带月历的面板。值是 `YYYY-MM-DD` 的字符串；选一段用 `EfDateRangePicker`。

## 单日

触发器是输入框的外框加一个按钮，右侧一个日历图标；面板底下两个文字钮："今天"和"清除"。触发器不能打字——生日这类离今天很远、使用者又记得住的日期，直接用原生 `<input type="date">`。

<Demo label="单日：今天 / 清除">
    <div style="width: 240px">
        <EfDatePicker
            v-model:value="day"
            placeholder="选择日期"
            aria-label="出发日期"
            today="2026-10-09"
        />
    </div>
</Demo>

## 选一段

`EfDateRangePicker` 点两下选出起止：结束日选完面板才关。起止是同一天时只写一个日期，读屏读到的也是这一句，不会重复成"某日至某日"。

<Demo label="日期范围：两端包含">
    <div style="width: 300px">
        <EfDateRangePicker
            v-model:value="range"
            aria-label="作战周期"
            today="2026-10-09"
        />
    </div>
</Demo>

## 必填与限制

必填时面板里没有"清除"；`min` `max` 与 `isDateDisabled` 决定哪些日子可选。若"今天"本身不可选，底部的"今天"钮会禁用。

<Demo label="必填 + 禁用周末 + 最早 10 月 5 日">
    <div style="width: 240px">
        <EfDatePicker
            v-model:value="requiredDay"
            required
            min="2026-10-05"
            :is-date-disabled="isWeekend"
            placeholder="只能选工作日"
            aria-label="值班日"
            today="2026-10-09"
        />
    </div>
</Demo>

## 自定义格式与尺寸

`format` 只改字段里的写法，值本身仍是 `YYYY-MM-DD`；`size` 三档 32 / 40 / 56px。格式函数要能处理任何合法日期，不要在里面做 `null` 判断——组件只在有值时调用它。

<Demo label="自定义格式与大号字段">
    <div style="display: flex; flex-direction: column; gap: 12px; width: 300px;">
        <EfDatePicker
            v-model:value="day"
            :format="formatDate"
            size="lg"
            aria-label="出发日期（中文格式）"
            today="2026-10-09"
        />
        <EfDateRangePicker
            v-model:value="sameDay"
            size="sm"
            aria-label="单日范围"
            today="2026-10-09"
        />
    </div>
</Demo>

下面那个范围只含一天，字段里只写一次日期；点开面板后起始日已经是实心块。

## 受控展开与错误态

`v-model:open` 接管面板；`invalid` 让底边线变红并在右侧出现菱形警示，必须同时给出文字说明。禁用时触发器是原生 `disabled`，面板打不开。

<Demo label="受控展开、错误与禁用" column>
    <div style="display: flex; flex-direction: column; gap: 12px; width: 260px;">
        <EfDatePicker
            v-model:open="customOpen"
            v-model:value="day"
            aria-label="受控展开"
            today="2026-10-09"
        />
        <EfButton
            size="sm"
            variant="light"
            @click="customOpen = !customOpen"
        >
            切换面板
        </EfButton>
        <EfDatePicker
            v-model:value="blockedDay"
            invalid
            required
            aria-label="错误态日期"
            aria-describedby="date-error"
            today="2026-10-09"
        />
        <span
            id="date-error"
            style="color: var(--ef-danger); font-size: var(--text-sm);"
        >
            该日期不在允许的排期范围内。
        </span>
        <EfDatePicker
            :default-value="'2026-10-09'"
            disabled
            aria-label="禁用日期"
        />
    </div>
</Demo>

## 用法

```vue
<script setup lang="ts">
import { ref } from "vue";
import { EfDatePicker, EfDateRangePicker, type DateRange } from "endfield-vue";

const day = ref<string | null>("2026-10-09");
const range = ref<DateRange | null>(null);
</script>

<template>
    <EfDatePicker
        v-model:value="day"
        name="departure"
        placeholder="选择日期"
        aria-label="出发日期"
    />
    <EfDateRangePicker
        v-model:value="range"
        start-name="from"
        end-name="to"
        aria-label="作战周期"
    />
</template>
```

## API

### Props（DatePicker）

| 名称 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `value` | `string \| null` | `undefined` | 选中的那一天，受控；没选是 `null`；可写 `v-model:value` |
| `defaultValue` | `string \| null` | `null` | 非受控时的初始值 |
| `placeholder` | `string` | `"选择日期"` | 没选时显示的提示 |
| `name` | `string` | `undefined` | 表单字段名：用隐藏 input 提交 |
| `variant` | `"sunken" \| "outline"` | `"sunken"` | 外框的画法，和输入框一致 |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | 32 / 40 / 56px 高 |
| `format` | `(date: string) => string` | `date => date.replaceAll("-", ".")` | 日期怎么写；只影响显示，不影响值 |
| `invalid` | `boolean` | `false` | 错误态：底边线变红，右侧出现菱形图标 |
| `disabled` | `boolean` | `false` | 禁用 |
| `required` | `boolean` | `false` | 必填：面板里没有"清除" |
| `open` | `boolean` | `undefined` | 面板是否展开，受控；可写 `v-model:open` |
| `defaultOpen` | `boolean` | `false` | 非受控时的初始展开状态 |
| `panelLabel` | `string` | `"选择日期"` | 面板的可访问名称 |
| `todayLabel` | `string` | `"今天"` | 底部"今天"钮的文字 |
| `clearLabel` | `string` | `"清除"` | 底部"清除"钮的文字 |
| `min` | `string` | `undefined` | 能选的最早一天 |
| `max` | `string` | `undefined` | 能选的最晚一天 |
| `isDateDisabled` | `(date: string) => boolean` | `undefined` | 返回真的日子不可选 |
| `weekStartsOn` | `0 \| 1` | `1` | 一周从哪天开始 |
| `locale` | `string` | `"zh-CN"` | 月份标题、星期、读屏名称按它走 |
| `today` | `string` | 本地今天 | 哪一天算"今天"；服务端渲染时自己传 |
| `id` | `string` | `undefined` | 触发按钮的 id |

### Props（DateRangePicker）

大部分与上面相同，但**没有** `name` 与 `todayLabel`：字段名改成 `startName` / `endName`，也没有底部的"今天"钮。`panelLabel` 的默认值是"选择起止日期"。

| 名称 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `value` | `DateRange \| null` | `undefined` | 选中的那一段，两头都包含；可写 `v-model:value` |
| `defaultValue` | `DateRange \| null` | `null` | 非受控时的初始值 |
| `placeholder` | `string` | `"选择起止日期"` | 没选时显示的提示 |
| `startName` | `string` | `undefined` | 起始日的表单字段名 |
| `endName` | `string` | `undefined` | 结束日的表单字段名 |
| `panelLabel` | `string` | `"选择起止日期"` | 面板的可访问名称 |
| `hint` | `string` | `"先选起始日，再选结束日"` | 面板底下那句提示 |
| `clearLabel` | `string` | `"清除"` | 底下的清除钮 |
| `startLabel` | `string` | `"起始日"` | 读屏在起始日后面听到的词 |
| `endLabel` | `string` | `"结束日"` | 读屏在结束日后面听到的词 |

### Emits

| 名称 | 参数 | 说明 |
| --- | --- | --- |
| `update:value` | `string \| DateRange \| null` | 选中值变化，配合 `v-model:value`；DateRangePicker 只会是数组或 `null` |
| `update:open` | `boolean` | 面板开关变化，配合 `v-model:open` |
| `change` | `string \| DateRange \| null` | 与 `update:value` 同一时刻抛出，值相同 |

### Slots

无；面板内容（月历与底部一行）由组件自己提供。

### 类型

```ts
type DateRange = [start: string, end: string];
```

## 状态与交互

| 状态 | 表现 |
| --- | --- |
| hover（未聚焦） | `sunken` 底边线升到 `--ef-ink-secondary`；`outline` 整圈边线变深 |
| focus-within | `sunken` 从左侧擦出 2px 墨线；`outline` 的墨框从左裁入，300ms `--ease-exit` |
| open | 与聚焦态同样的墨线；面板在下方 4px 处出现，淡入并上移 `--motion-shift`，200ms |
| invalid | 底边线 `--ef-danger` + 右侧菱形图标；聚焦时墨线仍会出现 |
| disabled | 字色与图标降到 `--ef-ink-disabled`、原生 `disabled`、`cursor: not-allowed` |
| required | 面板底部不渲染"清除"；`aria-required` |
| 底部"今天"不可选 | 禁用、去下划线、`cursor: not-allowed` |
| 底部"清除" | 没有值时禁用；点击把值设为 `null` 并关闭面板 |
| 收起 | 选完日期立即关闭；`Esc` 或再点触发器关闭；点外面关闭 |

键盘：

- `Tab`：焦点在触发器与面板之间按文档顺序移动；面板打开后焦点先落在月历里选中的那天（没选时是今天）。
- `Enter` / `Space`：在触发器上打开面板；在月历里选中当前格。
- 方向键、`Home` / `End`、`PageUp` / `PageDown`（加 `Shift` 换年）：由内部 `EfCalendar` 处理。
- `Esc`：关闭面板，焦点回到触发器；`Esc` 也会取消范围选择中还没定结束日的那一次。
- 日期范围：第一下定起始日，第二下定结束日并关闭；只按一次 `Esc` 取消待定的起始日，面板保持打开。

## 无障碍

- 触发器是原生 `<button>`，带 `aria-haspopup="dialog"`、`aria-expanded`，并按需输出 `aria-invalid` / `aria-required`；可访问名称默认取字段里的文字，起止不同天时把两端读成"某日至某日"，而不是中间的破折号。
- 面板是 `role="dialog"`，以 `panelLabel` 命名，`tabindex="-1"`，可接收焦点也能被 `Esc` 关闭。
- 带 `name`（范围是 `startName` + `endName`）时有隐藏 input，值随表单提交；放进 `EfField` 后标签、帮助文字与错误说明自动关联。
- 日历网格本身是 `role="grid"`：每格是按钮，名称是完整日期，选中带 `aria-selected`，今天带 `aria-current="date"`，不可选带 `aria-disabled`。

## 设计说明

- **触发器是一个按钮，不能打字。** 生日这类离今天很远、使用者又记得住的日期，直接打字比翻月历快——那种字段用原生的 `<input type="date">`。日期写成 `2026.10.09`，和日期块、微标行是同一种写法，`format` 可换。
- **几何**：三档高度 32 / 40 / 56px，左右内边距 12px；日历图标与错误图标 14 / 16 / 20px；面板内边距 8px、与触发器间距 4px，内部元素间距 8px。
- **面板**是气泡卡片的那一块：`--ef-surface-raised` 底、1px `--ef-line` 线、顶部半宽的行动色刻线、`--shadow-sm`；矮视口下按 `--available-height` 收缩并内部滚动。
- **底部一行**：上边 1px 分隔线，上方 8px 间距；文字钮带下划线、下划线偏移 4px、内边距 4px 8px，悬停降一档字色。
- **关闭**：选了就关，焦点回到触发按钮；`Esc`、点外面也会关。点外面关时不抢焦点。
- **范围**的两端是实心的块、中间是连着的浅带，形状上就是"从这到那"；起始日定了之后键盘 / 指针所在的那天到起始日之间是更浅的预览带。
- **没做的功能**：双月并排、快捷区间（近 7 天）、时间与最短 / 最长天数——前两者用旁边的按钮或下拉传值更合适。

## 相关

- [月历 Calendar](/components/calendar)：需要常驻的日期面板、不要输入框外框时直接用 Calendar。
- [字段 Field](/components/field)：把日期选择放进表单，补标签、说明与错误文案。
- [日程 Schedule](/components/schedule)：选完日期接着排时间轴，用 Schedule 接上。
