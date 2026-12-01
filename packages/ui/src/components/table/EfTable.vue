<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, provide, reactive, ref, useAttrs } from "vue";
import type { StyleValue } from "vue";
import {
    TABLE_CONTEXT,
    type TableContextValue,
    type TableHeaderVariant,
    type TableSize
} from "./context";

/**
 * 表格容器。对应 endfield-ui 的 Table。
 * @description 包一层原生 <table>：放不下时在容器里横向滚动，给容器高度上限后也能纵向滚动；
 * 只有真的溢出时才成为可聚焦区域，不溢出时不白占一个 Tab 停靠点。
 */
defineOptions({ name: "EfTable", inheritAttrs: false });

const props = withDefaults(defineProps<{
    /** 表格名称：table 的 aria-label，横向滚动时滚动的那一层也用它 */
    label: string;
    /** band 反转标题带（默认）| muted 浅灰底 */
    headerVariant?: TableHeaderVariant;
    /** 行高：sm 36px | md 44px */
    size?: TableSize;
    /** 横向滚动时冻结第一列 */
    stickyFirstColumn?: boolean;
    /** 表身在容器里纵向滚动时表头留在上沿 */
    stickyHeader?: boolean;
    /** 每隔五行加重一条线，帮眼睛数行 */
    ruled?: boolean;
}>(), {
    headerVariant: "band",
    size: "md",
    stickyFirstColumn: false,
    stickyHeader: false,
    ruled: false
});

const attrs = useAttrs();
const scroller = ref<HTMLElement | null>(null);

/** 是否真的溢出：只有溢出时才允许键盘滚它 */
const overflowing = reactive({ x: false, y: false });
const scrollable = computed(() => overflowing.x || overflowing.y);

/** class / style 给外框，其余属性给 <table> */
const tableAttrs = computed(() => {
    const { class: _class, style: _style, ...rest } = attrs;
    return rest;
});
const rootStyle = computed(() => attrs.style as StyleValue | undefined);
const rootClass = computed(() => attrs.class as string | undefined);

const context = computed<TableContextValue>(() => ({
    headerVariant: props.headerVariant,
    size: props.size,
    sticky: props.stickyFirstColumn,
    stickyHeader: props.stickyHeader,
    ruled: props.ruled
}));

provide(TABLE_CONTEXT, context);

let observer: ResizeObserver | null = null;

/**
 * 同步溢出状态与明细区的可视宽度。
 * @description 明细行要钉在容器看得见的那一段里，所以宽度写进 CSS 变量 --table-viewport。
 */
function sync() {
    const element = scroller.value;
    if (!element) {
        return;
    }
    overflowing.x = element.scrollWidth > element.clientWidth + 1;
    overflowing.y = element.scrollHeight > element.clientHeight + 1;
    element.style.setProperty("--table-viewport", `${element.clientWidth}px`);
}

onMounted(() => {
    sync();
    if (typeof ResizeObserver !== "undefined" && scroller.value) {
        observer = new ResizeObserver(sync);
        observer.observe(scroller.value);
        const table = scroller.value.querySelector("table");
        if (table) {
            observer.observe(table);
        }
    }
    window.addEventListener("resize", sync);
});

onBeforeUnmount(() => {
    observer?.disconnect();
    observer = null;
    window.removeEventListener("resize", sync);
});
</script>

<template>
    <div
        ref="scroller"
        class="ef-table ef-focus-ring"
        :class="rootClass"
        :style="rootStyle"
        :data-header-variant="headerVariant"
        :data-size="size"
        :data-ruled="ruled ? '' : undefined"
        :data-overflowing="overflowing.x ? '' : undefined"
        :role="scrollable ? 'region' : undefined"
        :aria-label="scrollable ? label : undefined"
        :tabindex="scrollable ? 0 : undefined"
    >
        <table
            v-bind="tableAttrs"
            class="ef-table__native"
            :aria-label="label"
            :data-size="size"
            :data-header-variant="headerVariant"
        >
            <slot />
        </table>
    </div>
</template>

<style scoped>
.ef-table {
    position: relative;
    isolation: isolate;
    overflow: auto;
    color: var(--ef-ink);
    font-size: var(--text-sm);
    text-align: left;
    /* 冻结列的底：压在别的底色上时由使用方改这个变量 */
    --table-surface: var(--ef-surface);
}

.ef-table.ef-focus-ring:focus-visible {
    outline-offset: -2px;
}

.ef-table__native {
    width: 100%;
    border-collapse: separate;
    border-spacing: 0;
    color: inherit;
    font-size: inherit;
    text-align: inherit;
}

/* 每隔五行加重一条线，只数主行；第五行跟着明细时，加重的那条画在明细下面 */
.ef-table[data-ruled] :deep(tbody > tr:nth-child(5n of :not([data-detail])):not(:has(+ tr[data-detail])) > *) {
    border-bottom-color: var(--ef-line-strong);
}

.ef-table[data-ruled] :deep(tbody > tr:nth-child(5n of :not([data-detail])) + tr[data-detail] > *) {
    border-bottom-color: var(--ef-line-strong);
}
</style>
