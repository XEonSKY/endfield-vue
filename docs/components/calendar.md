---
title: 月历 Calendar
description: 终末地风格的月历：固定六行、40px 直角日期格，选一天或选一段；方向键、Home/End、PageUp/PageDown 与翻月键可用。
---

<script setup lang="ts">
import { ref } from "vue";

type DateRange = [string, string];

const day = ref<string | null>("2026-10-09");
const range = ref<DateRange | null>(["2026-10-03", "2026-10-12"]);
const limited = ref<string | null>("2026-10-07");
const browsing = ref("2026-12");
const loose = ref<string | null>(null);

/** 周六、周日不可选 */
const isWeekend = (date: string): boolean => {
    const weekday = new Date(`${date}T00:00:00Z`).getUTCDay();
    return weekday === 0 || weekday === 6;
};
</script>

# 月历 Calendar

一块能翻月的月历。日期一律是 `YYYY-MM-DD` 的字符串，和原生 `<input type="date">` 同一种写法：没有时间，也没有时区。

## 单日

整个网格只占一个 `Tab` 停靠点：停在选中的那一天，没选时是今天。方向键走一天 / 一周，`PageUp` `PageDown` 换月，加 `Shift` 换年。

<Demo label="单日：受控值" align="center">
    <EfCalendar
        v-model:value="day"
        today="2026-10-09"
    />
</Demo>

## 选一段

加 `range`，点两下：第一下定起始日，第二下定结束日；后点的那天更早会自动排成先后。两端是实心的块，中间是连着的浅带。

<Demo label="日期范围：两端实心、中间浅带" align="center">
    <EfCalendar
        v-model:value="range"
        range
        today="2026-10-09"
    />
</Demo>

## 限制与禁用

`min` `max` 之外的日子不可选；`isDateDisabled` 可以再挑掉具体的某几天。不可选的日子仍然走得到——读屏要能读到它为什么不能选，只是选不了。整个月都在范围外时，对应的翻月钮禁用。

<Demo label="只开放十月上旬，周末不可选" align="center">
    <EfCalendar
        v-model:value="limited"
        min="2026-10-05"
        max="2026-10-20"
        :is-date-disabled="isWeekend"
        today="2026-10-09"
    />
</Demo>

## 受控月份

`v-model:month` 接管"现在看的是哪个月"，`value` 与它解耦：翻月不会改选中值，选中值也不会再把月份拽回来。适合"月份筛选 + 日期选择"的报表场景。

<Demo label="月份由外部决定，选中值独立" align="center" column>
    <EfCalendar
        v-model:month="browsing"
        v-model:value="loose"
        today="2026-12-15"
    />
    <div style="display: flex; align-items: center; gap: 8px; margin-top: 12px;">
        <EfButton
            size="sm"
            variant="light"
            @click="browsing = '2026-11'"
        >
            十一月
        </EfButton>
        <EfButton
            size="sm"
            variant="light"
            @click="browsing = '2026-12'"
        >
            十二月
        </EfButton>
        <span style="color: var(--ef-ink-tertiary); font-size: var(--text-sm);">
            当前 {{ browsing }}，选中 {{ loose ?? "未选" }}
        </span>
    </div>
</Demo>

## 一周从周日开始

`weekStartsOn` 只改变列的顺序与 `Home` / `End` 的落点，不改变日期的值；周标题会跟着轮转。面向北美习惯的界面传 `0`。

<Demo label="一周从周日开始" align="center">
    <EfCalendar
        :week-starts-on="0"
        default-month="2026-10"
        today="2026-10-09"
    />
</Demo>

## 边界：整月都不可选

`min` / `max` 把当前月份整个排除时，日期格全部划线、向范围外的那个翻月钮禁用；朝范围里的方向仍可翻，因为那个月还有能选的日子。月历仍然可读，只是这个月选不了。不要用"隐藏月历"来表达这件事，用户会不知道自己错过了什么。

<Demo label="范围之外：日期全划线，向后翻月禁用" align="center">
    <EfCalendar
        default-month="2026-12"
        min="2026-10-01"
        max="2026-10-31"
        today="2026-12-15"
    />
</Demo>

## 用法

```vue
<script setup lang="ts">
import { ref } from "vue";
import { EfCalendar, type DateRange } from "endfield-vue";

const day = ref<string | null>("2026-10-09");
const range = ref<DateRange | null>(["2026-10-03", "2026-10-12"]);
const isWeekend = (date: string) => {
    const weekday = new Date(`${date}T00:00:00Z`).getUTCDay();
    return weekday === 0 || weekday === 6;
};
</script>

<template>
    <EfCalendar
        v-model:value="range"
        range
        min="2026-10-01"
        max="2026-12-31"
        :is-date-disabled="isWeekend"
    />
</template>
```

## API

### Props

| 名称 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `value` | `string \| DateRange \| null` | `undefined` | 选中的那一天 / 那一段，受控；可写 `v-model:value` |
| `defaultValue` | `string \| DateRange \| null` | `null` | 非受控时的初始值 |
| `range` | `boolean` | `false` | 选一段：点两下定起止 |
| `month` | `string` | `undefined` | 现在显示的月份 `YYYY-MM`，受控；可写 `v-model:month` |
| `defaultMonth` | `string` | `undefined` | 非受控时的初始月份；不传时跟着选中的那一天（没选就是今天） |
| `min` | `string` | `undefined` | 能选的最早一天 `YYYY-MM-DD` |
| `max` | `string` | `undefined` | 能选的最晚一天 `YYYY-MM-DD` |
| `isDateDisabled` | `(date: string) => boolean` | `undefined` | 返回真的日子不可选 |
| `weekStartsOn` | `0 \| 1` | `1` | 一周从哪天开始：1 是星期一，0 是星期日 |
| `locale` | `string` | `"zh-CN"` | 月份标题、星期、读屏名称按它走（`Intl.DateTimeFormat`） |
| `today` | `string` | 本地今天 | 哪一天算"今天"；服务端渲染或要固定今天时自己传 |
| `previousLabel` | `string` | `"上个月"` | 上一个月的按钮名称 |
| `nextLabel` | `string` | `"下个月"` | 下一个月的按钮名称 |
| `startLabel` | `string` | `"起始日"` | 读屏在起始日名称后面听到的词 |
| `endLabel` | `string` | `"结束日"` | 读屏在结束日名称后面听到的词 |
| `pendingLabel` | `string` | `"再选结束日"` | 起始日定了之后的那句播报 |

### Emits

| 名称 | 参数 | 说明 |
| --- | --- | --- |
| `update:value` | `string \| DateRange` | 选中值变化，配合 `v-model:value` |
| `update:month` | `string` | 显示月份变化（翻月、跨月选日），配合 `v-model:month` |

### 类型

```ts
type DateRange = [start: string, end: string];
type WeekStartsOn = 0 | 1;
```

## 状态与交互

| 状态 | 表现 |
| --- | --- |
| hover（可选日子） | 叠 5% 墨色；已在范围带里的格子叠 15%，强调当前指向 |
| active | 无单独按下样式，选中在点击后一次性落定 |
| focus-visible | 2px 焦点环画在格子内侧（`outline-offset: -2px`）；选中格改用 `--ef-accent-ink-inverse`，避免焦点色压在墨色实心上 |
| 选中（单日 / 范围端点） | 填充反转：`--ef-surface-inverse` 底、`--ef-ink-inverse` 字、字重 700 |
| 范围内 | 10% 墨色浅带；预览态 5% |
| 今天 | 数字下方 12 × 2px 强调色短线；与选中态可以同时存在，记号各管各的 |
| 非本月 | 三级墨色，仍可点；点了会翻到那个月 |
| 不可选 | `--ef-ink-disabled` + 删除线 + `cursor: not-allowed`，仍能聚焦与朗读 |
| 翻月按钮禁用 | 灰色、`cursor: not-allowed`、原生 `disabled` |
| 选段进行中 | 第一端实心、指针所在日到起点之间显示预览带；底部读屏状态行播报"再选结束日" |

键盘：

- `←` / `→`：前后一天；`↑` / `↓`：前后一周。
- `Home` / `End`：这一周的头 / 尾（按 `weekStartsOn` 算）。
- `PageUp` / `PageDown`：上 / 下一个月；按住 `Shift` 时换一年。
- `Enter` / `Space`：选中当前格；移动出当前月时月历自动翻页。
- `Esc`：选段时取消这一次起始日，回到原来的值；没有待定的起始日时无行为。
- 整个网格只有一个 `tabindex="0"` 停靠点（初始是选中日，没选时是今天；之后跟着焦点走），其余格是 `-1`，用方向键移动。

## 无障碍

- 语义是 `role="grid"` 的表，以月份标题命名；`range` 时带 `aria-multiselectable="true"`。
- 每格是原生 `<button>`，`aria-label` 是完整日期（如"2026 年 10 月 9 日星期五"），选段时再拼上"起始日 / 结束日"。
- 选中的格（含范围内）带 `aria-selected`，今天带 `aria-current="date"`，不可选带 `aria-disabled="true"`；不要只靠删除线和颜色。
- 月份标题是 `aria-live="polite"`，翻月后读屏会念出新月份；底部另有一条视觉隐藏的 `aria-live` 状态行，播报"某日，起始日。再选结束日"。
- 翻月按钮是纯图标按钮，名称来自 `previousLabel` / `nextLabel`；到边界时用原生 `disabled`，键盘会跳过。

## 设计说明

- **格子**是 40px 见方的直角，数字用 `--font-tech`、`tabular-nums` 等宽；星期标题 32px 高、`--text-xs`、三级墨色。
- **没有格间距**：`border-spacing: 0`，所以相邻日子的浅带能连成一条；这也是焦点环必须画在内侧的原因。
- **"今天"不只靠颜色**：数字下面一条 12 × 2px 的强调色短线；选中和今天可以是同一天，两个记号各管各的。
- **选中格的焦点环换了颜色**：格子之间没有间距，环只能画在格子里面，也就压在了实心块上；普通的焦点色在亮色主题下就是那块墨的颜色，所以选中格的环用 `--ef-accent-ink-inverse`。
- **永远六行**：前后用相邻月份的日子补齐，翻月时高度不跳。不在本月的日子用 `--ef-ink-tertiary`，仍然可以点，点了会翻到那个月。
- **翻月**时新的一个月从翻的那一侧来（`--motion-shift-lg` 位移并淡入，300ms `--ease-standard`）；连着翻不播，避免格子一直闪。
- **控件**：翻月钮 32px 见方、`--radius-sm`、`--ef-surface-sunken` 底；整块月历 `gap: 4px`，不描外框。

## 相关

- [日期选择 DatePicker](/components/date-picker)：日期格放进输入框与浮层里，适合表单；Calendar 适合常驻的筛选面板。
- [日程 Schedule](/components/schedule)：选中某一天之后要在时间轴上排班，接着用 Schedule。
- [字段 Field](/components/field)：把 Calendar 包进表单字段，补标签、说明与错误提示。
