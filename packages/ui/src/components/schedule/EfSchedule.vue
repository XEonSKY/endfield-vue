<script setup lang="ts">
import {
    computed,
    nextTick,
    onBeforeUnmount,
    onMounted,
    provide,
    ref,
    watch,
    type CSSProperties
} from "vue";
import { addDays, dateParts, daysBetween, toDateObject } from "../calendar/date";
import EfTag from "../tag/EfTag.vue";
import { SCHEDULE_CONTEXT } from "./context";

defineOptions({ name: "EfSchedule" });

/**
 * 排期。对应 endfield-ui 的 Schedule。
 * @description 横向的时间轨图：条目从起始日的位置开始，长度就是持续时间，最小单位是天。
 * 放不下时在自己的容器里横向滚动；只有真的能横向滚动时，滚动的那一层才是一个
 * 能聚焦的区域（同表格），不溢出时不白占一个 Tab 停靠点。
 */
const props = withDefaults(defineProps<{
    /** 这张排期的名称；横向能滚动时，滚动的那一块用它命名 */
    label: string;
    /** 第一天，YYYY-MM-DD */
    start: string;
    /** 最后一天（包含） */
    end: string;
    /** 哪几天是日期锚：压在轴条上的日期块，往下带一条引线。默认第一天和范围内每个月的 1 号 */
    anchors?: readonly string[];
    /** 今天：画一条竖线。不传就不画 */
    today?: string;
    /** 一天至少多宽，像素。容器够宽时各列平分多出来的宽度 */
    dayWidth?: number;
    /** 读屏听到的日期按它写 */
    locale?: string;
    /** 读屏听到的起止日期怎么说 */
    describeRange?: (start: string, end: string) => string;
}>(), {
    anchors: undefined,
    today: undefined,
    dayWidth: 32,
    locale: "zh-CN",
    describeRange: undefined
});

/** 补足两位 */
const pad = (value: number): string => String(value).padStart(2, "0");

/**
 * 从 start 到 end（都包含）的每一天。
 * @param start 起点
 * @param end 终点
 * @returns 日期字符串数组
 */
function eachDay(start: string, end: string): string[] {
    const count = daysBetween(start, end) + 1;
    return Array.from({ length: Math.max(0, count) }, (_item, offset) => addDays(start, offset));
}

const scrollerRef = ref<HTMLElement | null>(null);
const overflowing = ref(false);
let observer: ResizeObserver | undefined;

const dates = computed<string[]>(() => eachDay(props.start, props.end));
const days = computed<number>(() => dates.value.length);

/** 默认锚：第一天和范围内每个月的 1 号 */
const anchorSet = computed<Set<string>>(() => new Set(
    props.anchors ?? dates.value.filter((date, position) => (
        position === 0 || dateParts(date).day === 1
    ))
));

const anchorList = computed<string[]>(() => [...anchorSet.value].sort());

const describe = computed<(from: string, to: string) => string>(() => {
    if (props.describeRange) {
        return props.describeRange;
    }
    const day = new Intl.DateTimeFormat(props.locale, {
        timeZone: "UTC",
        month: "long",
        day: "numeric"
    });
    return (from: string, to: string) => (
        from === to
            ? day.format(toDateObject(from))
            : `${day.format(toDateObject(from))}至${day.format(toDateObject(to))}`
    );
});

provide(SCHEDULE_CONTEXT, computed(() => ({
    start: props.start,
    days: days.value,
    describe: describe.value
})));

const todayColumn = computed<number | null>(() => {
    if (props.today === undefined || props.today < props.start || props.today > props.end) {
        return null;
    }
    return daysBetween(props.start, props.today) + 1;
});

const scrollerStyle = computed<CSSProperties>(() => ({
    "--ef-schedule-days": String(days.value),
    "--ef-schedule-day": `${props.dayWidth}px`
} as CSSProperties));

/**
 * 量一下是不是真的横向溢出。
 * @description 只有溢出时才把滚动层做成可聚焦区域。
 */
function measure() {
    const scroller = scrollerRef.value;
    overflowing.value = Boolean(scroller && scroller.scrollWidth > scroller.clientWidth + 1);
}

/**
 * 日期在轴上的列号。
 * @param date YYYY-MM-DD
 * @returns 从 1 起的列号
 */
function column(date: string): number {
    return daysBetween(props.start, date) + 1;
}

/**
 * 日期块上显示的文字：MM.DD
 * @param date YYYY-MM-DD
 * @returns 两位月与两位日
 */
function anchorLabel(date: string): string {
    const { month, day } = dateParts(date);
    return `${pad(month)}.${pad(day)}`;
}

/**
 * 这一天是不是正好被前一个日期块压住了，不用再写日号。
 * @param position 在日期数组里的下标
 * @returns 被压住时为 true
 */
function isCovered(position: number): boolean {
    return position > 0 && anchorSet.value.has(dates.value[position - 1]!);
}

watch([days, () => props.dayWidth], async () => {
    await nextTick();
    measure();
});

onMounted(() => {
    measure();
    const scroller = scrollerRef.value;
    if (!scroller || typeof ResizeObserver === "undefined") {
        return;
    }
    observer = new ResizeObserver(measure);
    observer.observe(scroller);
});

onBeforeUnmount(() => {
    observer?.disconnect();
});
</script>

<template>
    <div
        ref="scrollerRef"
        class="ef-schedule"
        :class="{ 'is-overflowing': overflowing }"
        :data-overflowing="overflowing ? '' : undefined"
        :role="overflowing ? 'region' : undefined"
        :aria-label="overflowing ? label : undefined"
        :tabindex="overflowing ? 0 : undefined"
        :style="scrollerStyle"
    >
        <div
            class="ef-schedule__body"
            :role="overflowing ? undefined : 'group'"
            :aria-label="overflowing ? undefined : label"
        >
            <!-- 空档：没有条目的时段露出这层淡斜纹 -->
            <div
                class="ef-schedule__vacancy ef-hatch"
                aria-hidden="true"
            />

            <!-- 引线：从每个日期锚往下，画在条目后面 -->
            <div
                class="ef-schedule__guides"
                aria-hidden="true"
            >
                <span
                    v-for="date in anchorList"
                    :key="date"
                    class="ef-schedule__guide"
                    :style="{ gridColumn: String(column(date)) }"
                />
            </div>

            <!-- 时间轴 -->
            <div
                class="ef-schedule__axis"
                aria-hidden="true"
            >
                <!-- 左上角：盖住滚过去的日号 -->
                <div class="ef-schedule__axis-corner" />
                <div class="ef-schedule__axis-days">
                    <template
                        v-for="(date, position) in dates"
                        :key="date"
                    >
                        <EfTag
                            v-if="anchorSet.has(date)"
                            class="ef-schedule__anchor"
                            variant="inverse"
                            size="sm"
                            numeric
                            marked
                            :data-anchor="date"
                        >
                            {{ anchorLabel(date) }}
                        </EfTag>
                        <span
                            v-else
                            class="ef-schedule__day"
                        >{{ isCovered(position) ? "" : dateParts(date).day }}</span>
                    </template>
                </div>
            </div>

            <div class="ef-schedule__tracks">
                <slot />
            </div>

            <!-- 今天：一条竖线，画在条目上面 -->
            <div
                v-if="todayColumn !== null"
                class="ef-schedule__today-layer"
                aria-hidden="true"
            >
                <span
                    class="ef-schedule__today"
                    data-today=""
                    :style="{ gridColumn: String(todayColumn) }"
                />
            </div>
        </div>
    </div>
</template>

<style scoped>
.ef-schedule {
    --ef-schedule-surface: var(--ef-surface);
    position: relative;
    overflow-x: auto;
    color: var(--ef-ink);
    isolation: isolate;
}

/* 环画在里面：贴着滚动容器的边，不会把内容挤出去 */
.ef-schedule:focus-visible {
    outline: 2px solid var(--ef-focus);
    outline-offset: -2px;
}

/*
 * 宽度写死成"竖轨 + 天数 × 每天的宽度"，比容器窄时撑满容器。
 * 不能让它跟着内容走：名称长的条目会把自己那几列撑宽，位置就不准了
 */
.ef-schedule__body {
    position: relative;
    width: calc(3rem + var(--ef-schedule-days) * var(--ef-schedule-day));
    min-width: 100%;
}

/* 一天一列：轴、引线、各条轨共用同一份列 */
.ef-schedule__vacancy,
.ef-schedule__guides,
.ef-schedule__axis-days,
.ef-schedule__today-layer {
    display: grid;
    grid-template-columns: repeat(var(--ef-schedule-days), minmax(var(--ef-schedule-day), 1fr));
}

.ef-schedule__vacancy {
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    left: 3rem;
    background-color: var(--ef-surface-sunken);
}

.ef-schedule__guides {
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    left: 3rem;
    grid-auto-rows: 1fr;
}

.ef-schedule__guide {
    grid-row: 1;
    border-left: 1px dashed var(--ef-line-strong);
}

.ef-schedule__axis {
    position: relative;
    display: flex;
}

.ef-schedule__axis-corner {
    position: sticky;
    left: 0;
    z-index: 3;
    flex-shrink: 0;
    width: 3rem;
    background-color: var(--ef-schedule-surface);
}

.ef-schedule__axis-days {
    flex: 1;
    align-items: center;
    height: 2rem;
    background-color: var(--ef-surface-muted);
}

/* 日期块比一天的格子宽：从这一格的左缘起，压到后面的格子上 */
.ef-schedule__anchor {
    z-index: 1;
    justify-self: start;
}

.ef-schedule__day {
    color: var(--ef-ink-tertiary);
    font-family: var(--font-tech);
    font-size: var(--text-micro);
    font-variant-numeric: tabular-nums;
    text-align: center;
}

.ef-schedule__tracks {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    padding-top: 0.25rem;
}

/* "今天"在哪儿是信息，不用装饰层：高对比模式下也要看得见 */
.ef-schedule__today-layer {
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    left: 3rem;
    z-index: 2;
    pointer-events: none;
    user-select: none;
}

.ef-schedule__today {
    grid-row: 1;
    border-left: 2px solid var(--ef-accent-ink);
}

@media print {
    .ef-schedule__today-layer {
        display: none;
    }
}

@media (forced-colors: active) {
    .ef-schedule__today {
        border-left-color: Highlight;
    }
}
</style>
