<script setup lang="ts">
import { computed, inject } from "vue";
import {
    TABLE_CONTEXT,
    TABLE_CONTEXT_DEFAULT,
    type TableAlign
} from "./context";

defineOptions({ name: "EfTableCell" });

/**
 * 单元格。对应 endfield-ui 的 TableCell。
 * @description 默认渲染 <td>；rowHeader 时是 <th scope="row">。默认不折行，
 * 放不下就让表格横向滚动。
 */
const props = withDefaults(defineProps<{
    /** 数字：右对齐、等宽 */
    numeric?: boolean;
    /** 对齐：默认靠左，numeric 时靠右 */
    align?: TableAlign;
    /** 这一格是这一行的名称：渲染成 <th scope="row"> */
    rowHeader?: boolean;
    /** 行内操作：鼠标悬停或键盘聚焦这一行时才显示 */
    reveal?: boolean;
}>(), {
    numeric: false,
    align: undefined,
    rowHeader: false,
    reveal: false
});

const context = inject(TABLE_CONTEXT, computed(() => TABLE_CONTEXT_DEFAULT));
const resolvedAlign = computed<TableAlign>(() => props.align ?? (props.numeric ? "end" : "start"));

const classes = computed(() => [
    "ef-table__cell",
    `ef-table__cell--${resolvedAlign.value}`,
    `ef-table__cell--${context.value.size}`,
    {
        "is-numeric": props.numeric,
        "is-row-header": props.rowHeader,
        "is-sticky": context.value.sticky
    }
]);
</script>

<template>
    <component
        :is="rowHeader ? 'th' : 'td'"
        :scope="rowHeader ? 'row' : undefined"
        :class="classes"
    >
        <div
            v-if="reveal"
            class="ef-table__cell-reveal"
        >
            <slot />
        </div>
        <slot v-else />
    </component>
</template>

<style scoped>
.ef-table__cell {
    padding: 0.25rem 0.75rem;
    white-space: nowrap;
    border-bottom: 1px solid var(--ef-line);
}

.ef-table__cell--sm {
    height: 2.25rem;
}

.ef-table__cell--md {
    height: 2.75rem;
}

.ef-table__cell:first-child {
    padding-left: 1rem;
}

.ef-table__cell:last-child {
    padding-right: 1rem;
}

.ef-table__cell--start {
    text-align: left;
}

.ef-table__cell--center {
    text-align: center;
}

.ef-table__cell--end {
    text-align: right;
}

.ef-table__cell.is-numeric {
    font-family: var(--font-tech);
    font-variant-numeric: tabular-nums;
}

.ef-table__cell.is-row-header {
    font-weight: 500;
}

/* 冻结首列：只有第一格冻结；is-sticky 是整组下发的，其余格靠 :first-child 排除 */
.ef-table__cell.is-sticky:first-child {
    position: sticky;
    left: 0;
    z-index: 1;
    /* 冻结的格不能透明，滚过去的列会从它底下透出来 */
    background-color: var(--row-bg, var(--table-surface, var(--ef-surface)));
}

/* 横向溢出时右缘多一条线，看得出它下面压着东西 */
.ef-table[data-overflowing] .ef-table__cell.is-sticky:first-child {
    border-right: 1px solid var(--ef-line);
}

.ef-table__cell-reveal {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    vertical-align: middle;
    transition: opacity var(--duration-fast) var(--ease-standard);
}

@media (hover: hover) {
    .ef-table__cell-reveal {
        opacity: 0;
    }
}

/* 冻结列：系统会换掉半透明/实色底，滚过去的列要从它底下透出来，得用画布色压住 */
@media (forced-colors: active) {
    .ef-table__cell.is-sticky:first-child {
        background-color: Canvas;
    }

    .ef-table[data-overflowing] .ef-table__cell.is-sticky:first-child {
        border-right: 1px solid CanvasText;
    }
}
</style>
