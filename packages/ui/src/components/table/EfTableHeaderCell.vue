<script setup lang="ts">
import { computed, getCurrentInstance, inject } from "vue";
import { TriangleRight } from "../../icons";
import {
    TABLE_CONTEXT,
    TABLE_CONTEXT_DEFAULT,
    type TableAlign,
    type TableSortDirection
} from "./context";

defineOptions({ name: "EfTableHeaderCell" });

/**
 * 列头。对应 endfield-ui 的 TableHeaderCell，渲染成 <th scope="col">。
 * @description 传 @sort 或 sortable 时列名变成铺满整格的按钮，右侧一个 8px 三角；
 * 数字列的三角放在左边，列名的右缘才能和下面的数字对齐。
 */
const props = withDefaults(defineProps<{
    /** 数字列：右对齐、等宽 */
    numeric?: boolean;
    /** 对齐：默认靠左，numeric 时靠右 */
    align?: TableAlign;
    /** 这一列当前的排序方向；没按它排就不传 */
    sort?: TableSortDirection | null;
    /** 不绑 @sort 时也能把列头变成排序按钮 */
    sortable?: boolean;
}>(), {
    numeric: false,
    align: undefined,
    sort: null,
    sortable: false
});

const emit = defineEmits<{
    sort: [next: TableSortDirection];
}>();

const context = inject(TABLE_CONTEXT, computed(() => TABLE_CONTEXT_DEFAULT));
const instance = getCurrentInstance();

/** 有 @sort 监听器或显式 sortable 才渲染按钮 */
const canSort = computed(() => props.sortable || Boolean(instance?.vnode.props?.onSort));
const resolvedAlign = computed<TableAlign>(() => props.align ?? (props.numeric ? "end" : "start"));

function onSort() {
    emit("sort", props.sort === "ascending" ? "descending" : "ascending");
}

const classes = computed(() => [
    "ef-table__header-cell",
    `ef-table__header-cell--${resolvedAlign.value}`,
    {
        "is-numeric": props.numeric,
        "is-sortable": canSort.value,
        "is-sticky": context.value.sticky,
        "is-sticky-head": context.value.stickyHeader
    }
]);
</script>

<template>
    <th
        scope="col"
        :aria-sort="sort ?? undefined"
        :class="classes"
    >
        <button
            v-if="canSort"
            type="button"
            class="ef-table__sort ef-focus-ring"
            @click="onSort"
        >
            <span class="ef-table__sort-label">
                <slot />
            </span>
            <TriangleRight
                class="ef-table__sort-icon"
                :class="{ 'is-active': sort, 'is-ascending': sort === 'ascending' }"
                :size="8"
                aria-hidden="true"
            />
        </button>
        <slot v-else />
    </th>
</template>

<style scoped>
.ef-table__header-cell {
    height: 2rem;
    padding: 0 0.75rem;
    font-weight: 500;
    white-space: nowrap;
    color: var(--ef-ink);
    background-color: var(--ef-surface);
    border-bottom: 0;
}

.ef-table__header-cell:first-child {
    padding-left: 1rem;
}

.ef-table__header-cell:last-child {
    padding-right: 1rem;
}

.ef-table__header-cell--start {
    text-align: left;
}

.ef-table__header-cell--center {
    text-align: center;
}

.ef-table__header-cell--end {
    text-align: right;
}

.ef-table__header-cell.is-numeric {
    font-family: var(--font-tech);
    font-variant-numeric: tabular-nums;
}

[data-header-variant="muted"] .ef-table__header-cell {
    background-color: var(--ef-surface-muted);
}

.ef-table__header-cell.is-sortable {
    padding: 0;
}

/*
 * 冻结首列：只有每一行的第一格冻结。is-sticky 是整组下发的，
 * 不按 :first-child 收窄的话每个列头都会停在左缘、互相压住
 */
.ef-table__header-cell.is-sticky:first-child {
    position: sticky;
    left: 0;
    z-index: 1;
}

.ef-table__header-cell.is-sticky-head {
    position: sticky;
    top: 0;
    z-index: 1;
}

.ef-table__header-cell.is-sticky.is-sticky-head {
    z-index: 2;
}

.ef-table__sort {
    display: flex;
    width: 100%;
    height: 2rem;
    align-items: center;
    gap: 0.375rem;
    padding: 0 0.75rem;
    color: inherit;
    font: inherit;
    font-weight: 500;
    text-align: inherit;
    cursor: pointer;
    background: transparent;
    border: 0;
}

.ef-table__header-cell--end .ef-table__sort {
    flex-direction: row-reverse;
}

.ef-table__header-cell--center .ef-table__sort {
    justify-content: center;
}

.ef-table__sort.ef-focus-ring:focus-visible {
    outline-offset: -2px;
}

.ef-table__header-cell.is-sortable:first-child .ef-table__sort {
    padding-left: 1rem;
}

.ef-table__header-cell.is-sortable:last-child .ef-table__sort {
    padding-right: 1rem;
}

.ef-table__sort-label {
    min-width: 0;
}

.ef-table__sort-icon {
    flex-shrink: 0;
    opacity: 0.4;
    transform: rotate(90deg);
    transition: opacity var(--duration-fast) var(--ease-standard),
        rotate var(--duration-fast) var(--ease-standard);
}

.ef-table__sort:hover .ef-table__sort-icon {
    opacity: 1;
}

.ef-table__sort-icon.is-ascending {
    transform: rotate(-90deg);
}

.ef-table__sort-icon.is-active {
    color: var(--ef-accent-ink);
    opacity: 1;
}

/* 高对比模式下表头底色与强调色都会被系统接管：用画布色和高亮色保住分层 */
@media (forced-colors: active) {
    .ef-table__header-cell {
        background-color: Canvas;
    }

    .ef-table__sort-icon.is-active {
        color: Highlight;
    }

    /* 冻结列的右缘：和单元格用同一条系统色分界 */
    .ef-table[data-overflowing] .ef-table__header-cell.is-sticky:first-child {
        border-right: 1px solid CanvasText;
    }
}
</style>
