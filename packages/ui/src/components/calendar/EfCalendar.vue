<script setup lang="ts">
import { computed, nextTick, ref, useId, watch } from "vue";
import { ChevronLeft, ChevronRight } from "../../icons";
import {
    addDays,
    addMonths,
    addMonthsToMonth,
    clampDate,
    dateParts,
    monthGrid,
    monthOf,
    orderDates,
    startOfWeek,
    today as localToday,
    toDateObject
} from "./date";
import type { CalendarValue, DateRange, WeekStartsOn } from "./types";

/**
 * 月历。对应 endfield-ui 的 Calendar。
 * @description 选一天；加 range 是选一段。日期值一律是 YYYY-MM-DD 字符串。
 * 整个网格只占一个 Tab 停靠点：方向键走一天 / 一周，PageUp / PageDown 换月，
 * 加 Shift 换年；回车、空格选中。要"带面板的字段"用 DatePicker / DateRangePicker。
 */
const props = withDefaults(defineProps<{
    /** 选一段：点两下，第一下定起始日，第二下定结束日 */
    range?: boolean;
    /** 选中的那一天 / 那一段，受控 */
    value?: CalendarValue;
    /** 非受控时的初始值 */
    defaultValue?: CalendarValue;
    /** 现在显示的月份，YYYY-MM；不传时跟着选中的那一天（没选就是今天） */
    month?: string;
    /** 非受控时的初始月份 */
    defaultMonth?: string;
    /** 能选的最早一天 */
    min?: string;
    /** 能选的最晚一天 */
    max?: string;
    /** 返回真的日子不可选（周末、约满的日子） */
    isDateDisabled?: (date: string) => boolean;
    /** 一周从哪天开始：1 是星期一，0 是星期日 */
    weekStartsOn?: WeekStartsOn;
    /** 月份标题、星期、读屏听到的日期名称按它走 */
    locale?: string;
    /** 哪一天算"今天"；服务端渲染或要固定今天时自己传 */
    today?: string;
    previousLabel?: string;
    nextLabel?: string;
    /** 读屏在两端那两天的名称后面听到的词 */
    startLabel?: string;
    endLabel?: string;
    /** 起始日定了之后的那句播报 */
    pendingLabel?: string;
}>(), {
    range: false,
    value: undefined,
    defaultValue: null,
    month: undefined,
    defaultMonth: undefined,
    min: undefined,
    max: undefined,
    isDateDisabled: undefined,
    weekStartsOn: 1,
    locale: "zh-CN",
    today: undefined,
    previousLabel: "上个月",
    nextLabel: "下个月",
    startLabel: "起始日",
    endLabel: "结束日",
    pendingLabel: "再选结束日"
});

const emit = defineEmits<{
    "update:value": [value: string | DateRange];
    "update:month": [month: string];
}>();

const titleId = useId();
const gridRef = ref<HTMLElement | null>(null);
/** 今天只在第一次渲染时问本地时间：跨过零点时不要让画面自己跳 */
const frozenToday = localToday();
const currentDay = computed(() => props.today ?? frozenToday);

const innerValue = ref<CalendarValue>(props.defaultValue ?? null);
const currentValue = computed<CalendarValue>(() =>
    props.value !== undefined ? props.value : innerValue.value
);

/** 值有没有变：一段日期每次都是新数组，要按内容比 */
const keyOf = (value: CalendarValue): string =>
    value === null ? "" : typeof value === "string" ? value : value.join("/");

/** 一段的两头；选一天时两头是同一天 */
const committed = computed<DateRange | null>(() => {
    const value = currentValue.value;
    if (value === null) {
        return null;
    }
    return typeof value === "string" ? [value, value] : value;
});

const focused = ref(clampDate(committed.value?.[0] ?? currentDay.value, props.min, props.max));
const innerMonth = ref(props.defaultMonth ?? monthOf(focused.value));
const currentMonth = computed(() => props.month ?? innerMonth.value);

/** 选一段时：起始日定了、结束日还没定 */
const anchor = ref<string | null>(null);
/** 指针停在哪一天（预览用） */
const hovered = ref<string | null>(null);
/** 键盘移动之后要把焦点交给新的那一格 */
let pendingFocus = false;
/** 上一次由 commit 写出去的值：用来区分"自己选的"和"外面换的" */
let lastCommittedKey = keyOf(currentValue.value);

function setValue(next: string | DateRange): void {
    innerValue.value = next;
    emit("update:value", next);
}

function setMonth(next: string): void {
    innerMonth.value = next;
    emit("update:month", next);
}

const weeks = computed<string[][]>(() => monthGrid(currentMonth.value, props.weekStartsOn));

const formats = computed(() => ({
    title: new Intl.DateTimeFormat(props.locale, {
        timeZone: "UTC",
        year: "numeric",
        month: "long"
    }),
    weekdayShort: new Intl.DateTimeFormat(props.locale, { timeZone: "UTC", weekday: "narrow" }),
    weekdayLong: new Intl.DateTimeFormat(props.locale, { timeZone: "UTC", weekday: "long" }),
    day: new Intl.DateTimeFormat(props.locale, { timeZone: "UTC", dateStyle: "full" })
}));

const unavailable = (date: string): boolean =>
    (props.min !== undefined && date < props.min) ||
    (props.max !== undefined && date > props.max) ||
    (props.isDateDisabled?.(date) ?? false);

/** 现在画的是哪一段：起始日定了就只画它（原来那一段先让开） */
const shown = computed<DateRange | null>(() =>
    anchor.value !== null ? [anchor.value, anchor.value] : committed.value
);

/** 预览：起始日到指针（或键盘）所在的那天 */
const preview = computed<DateRange | null>(() =>
    anchor.value !== null ? orderDates(anchor.value, hovered.value ?? focused.value) : null
);

interface CalendarCell {
    date: string;
    day: number;
    today: boolean;
    outside: boolean;
    disabled: boolean;
    isStart: boolean;
    isEnd: boolean;
    between: boolean;
    previewing: boolean;
    name: string;
}

const cells = computed<CalendarCell[][]>(() => {
    const shownRange = shown.value;
    const previewRange = preview.value;
    return weeks.value.map((week) =>
        week.map((date) => {
            const isStart = shownRange !== null && date === shownRange[0];
            const isEnd = shownRange !== null && date === shownRange[1];
            const endpoint = isStart || isEnd;
            const between = shownRange !== null && date > shownRange[0] && date < shownRange[1];
            const previewing =
                previewRange !== null &&
                !endpoint &&
                date >= previewRange[0] &&
                date <= previewRange[1];
            const name = [
                formats.value.day.format(toDateObject(date)),
                props.range && isStart ? props.startLabel : "",
                props.range && isEnd ? props.endLabel : ""
            ]
                .filter(Boolean)
                .join("，");
            return {
                date,
                day: dateParts(date).day,
                today: date === currentDay.value,
                outside: monthOf(date) !== currentMonth.value,
                disabled: unavailable(date),
                isStart,
                isEnd,
                between,
                previewing,
                name
            };
        })
    );
});

/** 停靠点不在眼前这个月（鼠标翻了月）时，借给这个月的第一天 */
const tabStop = computed<string>(() =>
    weeks.value.flat().includes(focused.value) ? focused.value : `${currentMonth.value}-01`
);

const previousDisabled = computed(
    () => props.min !== undefined && addDays(`${currentMonth.value}-01`, -1) < props.min
);
const nextDisabled = computed(
    () => props.max !== undefined && addMonths(`${currentMonth.value}-01`, 1) > props.max
);

/** 键盘把焦点挪到哪一天；返回 null 是这个键不归月历管 */
function moveFocus(event: KeyboardEvent, from: string): string | null {
    switch (event.key) {
        case "ArrowLeft":
            return addDays(from, -1);
        case "ArrowRight":
            return addDays(from, 1);
        case "ArrowUp":
            return addDays(from, -7);
        case "ArrowDown":
            return addDays(from, 7);
        case "Home":
            return startOfWeek(from, props.weekStartsOn);
        case "End":
            return addDays(startOfWeek(from, props.weekStartsOn), 6);
        case "PageUp":
            return addMonths(from, event.shiftKey ? -12 : -1);
        case "PageDown":
            return addMonths(from, event.shiftKey ? 12 : 1);
        default:
            return null;
    }
}

function focusDate(date: string): void {
    const next = clampDate(date, props.min, props.max);
    pendingFocus = true;
    focused.value = next;
    if (monthOf(next) !== currentMonth.value) {
        setMonth(monthOf(next));
    }
}

/**
 * 提交一个值。
 * @description 记下这次的键：值是自己选出来的（刚点的那天已经在眼前），
 * 下面那个"从外面换了值"的 watch 不该再把翻过去的月份拽回来。
 * @param next 新的值
 */
function commit(next: string | DateRange): void {
    lastCommittedKey = keyOf(next);
    setValue(next);
}

/** 选某一天：选一天时直接定值；选一段时第一下定起始日，第二下定结束日 */
function select(date: string): void {
    if (unavailable(date)) {
        return;
    }
    focused.value = date;
    if (monthOf(date) !== currentMonth.value) {
        setMonth(monthOf(date));
    }
    if (!props.range) {
        commit(date);
        return;
    }
    if (anchor.value === null) {
        anchor.value = date;
        return;
    }
    const start = anchor.value;
    anchor.value = null;
    commit(orderDates(start, date));
}

/** 翻月：停靠点跟到新的月份里同一天（没有那一天就落在月末） */
function turn(months: number): void {
    setMonth(addMonthsToMonth(currentMonth.value, months));
    focused.value = clampDate(addMonths(focused.value, months), props.min, props.max);
}

function onKeydown(event: KeyboardEvent): void {
    // 起始日定了之后按 Esc：取消这一次，回到原来的那一段
    if (event.key === "Escape" && anchor.value !== null) {
        anchor.value = null;
        return;
    }
    const next = moveFocus(event, focused.value);
    if (next === null) {
        return;
    }
    event.preventDefault();
    hovered.value = null;
    focusDate(next);
}

// 键盘移动之后把焦点交给新的那一格
watch([focused, currentMonth], async () => {
    if (!pendingFocus) {
        return;
    }
    pendingFocus = false;
    await nextTick();
    gridRef.value?.querySelector<HTMLElement>(`[data-date="${focused.value}"]`)?.focus();
});

// 从外面换了值（受控）：月历跟过去；自己选出来的不算——刚点的那天已经在眼前了
watch(
    () => keyOf(currentValue.value),
    (key) => {
        // 这一次变化就是 commit 发出去的：跨月选完一段之后停在哪个月，由使用者决定
        if (key === lastCommittedKey) {
            return;
        }
        lastCommittedKey = key;
        const start = committed.value?.[0] ?? null;
        anchor.value = null;
        if (start === null) {
            return;
        }
        focused.value = start;
        if (monthOf(start) !== currentMonth.value) {
            setMonth(monthOf(start));
        }
    }
);

// 外面换了月份：停靠点落到那个月的第一天，Tab 才进得来
watch(currentMonth, (next) => {
    if (monthOf(focused.value) !== next) {
        focused.value = `${next}-01`;
    }
});

// 翻月时新的一个月从翻的那一侧来（方向标在 data-turn 上，由 CSS 播动画）
const turned = ref<{ month: string; until: number; length: number }>({
    month: currentMonth.value,
    until: 0,
    length: 0
});
watch(currentMonth, async (next) => {
    const last = turned.value;
    if (last.month === next) {
        return;
    }
    const forward = next > last.month;
    last.month = next;
    const grid = gridRef.value;
    if (!grid) {
        return;
    }
    await nextTick();
    const now = performance.now();
    delete grid.dataset.turn;
    // 上一次的还没播完又翻了：这一次不播，直接换，免得格子一直闪
    if (now < last.until) {
        last.until = now + last.length;
        return;
    }
    void grid.offsetWidth;
    grid.dataset.turn = forward ? "next" : "previous";
    const running = typeof grid.getAnimations === "function" ? grid.getAnimations()[0] : undefined;
    last.length = Number(running?.effect?.getComputedTiming().endTime ?? 0);
    last.until = now + last.length;
});
</script>

<template>
    <div
        class="ef-calendar"
        :data-month="currentMonth"
        :data-range="range ? '' : undefined"
        :data-pending="anchor !== null ? '' : undefined"
    >
        <div class="ef-calendar__nav">
            <button
                type="button"
                class="ef-calendar__nav-btn ef-focus-ring"
                :aria-label="previousLabel"
                :disabled="previousDisabled"
                @click="turn(-1)"
            >
                <ChevronLeft :size="16" />
            </button>
            <div
                :id="titleId"
                class="ef-calendar__title"
                aria-live="polite"
            >
                {{ formats.title.format(toDateObject(`${currentMonth}-01`)) }}
            </div>
            <button
                type="button"
                class="ef-calendar__nav-btn ef-focus-ring"
                :aria-label="nextLabel"
                :disabled="nextDisabled"
                @click="turn(1)"
            >
                <ChevronRight :size="16" />
            </button>
        </div>

        <table
            class="ef-calendar__table"
            role="grid"
            :aria-labelledby="titleId"
            :aria-multiselectable="range || undefined"
        >
            <thead>
                <tr>
                    <th
                        v-for="date in weeks[0]"
                        :key="date"
                        scope="col"
                        :abbr="formats.weekdayLong.format(toDateObject(date))"
                        class="ef-calendar__weekday"
                    >
                        {{ formats.weekdayShort.format(toDateObject(date)) }}
                    </th>
                </tr>
            </thead>
            <tbody
                ref="gridRef"
                class="ef-calendar__days"
                @keydown="onKeydown"
                @pointerleave="hovered = null"
            >
                <tr
                    v-for="week in cells"
                    :key="week[0].date"
                >
                    <td
                        v-for="cell in week"
                        :key="cell.date"
                        role="gridcell"
                        :aria-selected="cell.isStart || cell.isEnd || cell.between"
                        class="ef-calendar__cell"
                    >
                        <button
                            type="button"
                            class="ef-calendar__day ef-focus-ring"
                            :data-date="cell.date"
                            :data-today="cell.today ? '' : undefined"
                            :data-outside="cell.outside ? '' : undefined"
                            :data-selected="cell.isStart || cell.isEnd ? '' : undefined"
                            :data-range-start="range && cell.isStart ? '' : undefined"
                            :data-range-end="range && cell.isEnd ? '' : undefined"
                            :data-in-range="cell.between ? '' : undefined"
                            :data-preview="cell.previewing ? '' : undefined"
                            :tabindex="cell.date === tabStop ? 0 : -1"
                            :aria-label="cell.name"
                            :aria-current="cell.today ? 'date' : undefined"
                            :aria-disabled="cell.disabled || undefined"
                            @click="select(cell.date)"
                            @focus="focused = cell.date"
                            @pointerenter="range ? (hovered = cell.date) : undefined"
                        >
                            {{ cell.day }}
                        </button>
                    </td>
                </tr>
            </tbody>
        </table>

        <!-- 起始日定了之后告诉读屏下一步做什么；看得见的人有实心块和跟着走的浅带 -->
        <div
            v-if="range"
            class="ef-calendar__status"
            aria-live="polite"
        >
            {{
                anchor !== null
                    ? `${formats.day.format(toDateObject(anchor))}，${startLabel}。${pendingLabel}`
                    : ""
            }}
        </div>
    </div>
</template>

<style scoped>
.ef-calendar {
    display: inline-flex;
    flex-direction: column;
    gap: 4px;
    color: var(--ef-ink);
}

.ef-calendar__nav {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
}

/* 翻月钮就是 IconButton 的 plain / sm：32px 方形浅灰底、4px 微圆角 */
.ef-calendar__nav-btn {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    width: 2rem;
    height: 2rem;
    color: var(--ef-ink-secondary);
    cursor: pointer;
    background-color: var(--ef-surface-sunken);
    border: 0;
    border-radius: var(--radius-sm);
    transition:
        color var(--duration-fast) var(--ease-standard),
        background-color var(--duration-fast) var(--ease-standard),
        scale var(--duration-instant) var(--ease-standard);
}

/* 按下时方块缩一点：占位不变，只给手指一个回应 */
.ef-calendar__nav-btn:active:not(:disabled) {
    scale: 0.94;
}

.ef-calendar__nav-btn:hover:not(:disabled) {
    color: var(--ef-ink);
    background-color: var(--ef-surface-muted);
}

.ef-calendar__nav-btn:active:not(:disabled) {
    background-color: var(--ef-line);
}

.ef-calendar__nav-btn:disabled {
    color: var(--ef-ink-disabled);
    cursor: not-allowed;
    background-color: var(--ef-surface-sunken);
}

.ef-calendar__title {
    flex: 1;
    font-size: var(--text-sm);
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    text-align: center;
}

.ef-calendar__table {
    border-collapse: separate;
    border-spacing: 0;
}

.ef-calendar__weekday {
    width: 2.5rem;
    height: 2rem;
    font-size: var(--text-xs);
    font-weight: 400;
    color: var(--ef-ink-tertiary);
}

.ef-calendar__cell {
    padding: 0;
}

.ef-calendar__day {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 2.5rem;
    height: 2.5rem;
    padding: 0;
    font-family: var(--font-tech);
    font-size: var(--text-sm);
    font-variant-numeric: tabular-nums;
    color: var(--ef-ink);
    cursor: pointer;
    background: transparent;
    border: 0;
    transition: color var(--duration-fast) var(--ease-standard),
        background-color var(--duration-fast) var(--ease-standard);
}

/* 日期格之间没有间距：焦点环画在格子里面，颜色压在实心块上时换成反转块上的强调色 */
.ef-calendar__day:focus-visible {
    outline: 2px solid var(--ef-focus);
    outline-offset: -2px;
}

.ef-calendar__day[data-selected]:focus-visible {
    outline-color: var(--ef-accent-ink-inverse);
}

.ef-calendar__day[data-outside] {
    color: var(--ef-ink-tertiary);
}

/* 一段的中间是连着的浅带；还没定结束日时是更浅的预览 */
.ef-calendar__day[data-in-range] {
    background-color: color-mix(in srgb, var(--ef-ink) 10%, transparent);
}

.ef-calendar__day[data-preview] {
    background-color: color-mix(in srgb, var(--ef-ink) 5%, transparent);
}

.ef-calendar__day:not([aria-disabled="true"]):not([data-selected]):hover {
    background-color: color-mix(in srgb, var(--ef-ink) 5%, transparent);
}

.ef-calendar__day[data-in-range]:not([aria-disabled="true"]):hover {
    background-color: color-mix(in srgb, var(--ef-ink) 15%, transparent);
}

/* 选中 / 一段的两端：填充反转 */
.ef-calendar__day[data-selected] {
    font-weight: 700;
    color: var(--ef-ink-inverse);
    background-color: var(--ef-surface-inverse);
}

.ef-calendar__day[aria-disabled="true"] {
    color: var(--ef-ink-disabled);
    cursor: not-allowed;
    text-decoration: line-through;
}

/* 今天：数字下面一条短线，不只是换个字色 */
.ef-calendar__day[data-today]::after {
    position: absolute;
    bottom: 0.375rem;
    left: 50%;
    width: 0.75rem;
    height: 2px;
    content: "";
    background-color: var(--ef-accent-ink);
    translate: -50% 0;
}

.ef-calendar__day[data-today][data-selected]::after {
    background-color: var(--ef-accent-ink-inverse);
}

/* 翻月时新的一个月从翻的那一侧来；连着翻不播（见脚本里的 turned） */
.ef-calendar__days[data-turn] {
    animation: ef-calendar-shift var(--duration-base) var(--ease-standard);
}

.ef-calendar__days[data-turn="next"] {
    --shift-x: var(--motion-shift-lg);
}

.ef-calendar__days[data-turn="previous"] {
    --shift-x: calc(var(--motion-shift-lg) * -1);
}

@keyframes ef-calendar-shift {
    from {
        opacity: 0;
        translate: var(--shift-x, 0) 0;
    }

    to {
        opacity: 1;
        translate: 0 0;
    }
}

/* 读屏专用 */
.ef-calendar__status {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
}

/* 高对比模式下底色与文字色都会被系统接管：选中、区间和今天改用系统色画出来 */
@media (forced-colors: active) {
    .ef-calendar__nav-btn {
        color: ButtonText;
        border: 1px solid ButtonText;
    }

    .ef-calendar__nav-btn:disabled {
        color: GrayText;
        border-color: GrayText;
    }

    /* 选中日：填充系统高亮色，字用高亮前景色 */
    .ef-calendar__day[data-selected] {
        color: HighlightText;
        background-color: Highlight;
        forced-color-adjust: none;
    }

    /* 区间与预览：去掉会被系统抹平的浅底，改成一圈系统描边 */
    .ef-calendar__day[data-in-range],
    .ef-calendar__day[data-preview] {
        outline: 1px solid CanvasText;
        outline-offset: -1px;
    }

    .ef-calendar__day[data-today]::after {
        background-color: Highlight;
    }

    .ef-calendar__day[data-selected][data-today]::after {
        background-color: HighlightText;
    }

    .ef-calendar__day[aria-disabled="true"] {
        color: GrayText;
    }
}
</style>
