<script setup lang="ts">
import { computed, provide, useSlots } from "vue";
import { DATA_ROW_LAYOUT, type DataRowColumns, type DataRowLayout } from "./context";

defineOptions({ name: "EfDataRowList" });

/**
 * 数据行带。对应 endfield-ui 的 DataRowList。
 * @description 浅色画布上一条条深色的行，上面一条胶囊形列头；语义是一张表格。
 * 容器变窄时先收起走势列，再收起参考值列，列头跟着收。
 */
const props = withDefaults(defineProps<{
    /** 这张表的名称，读屏会读出来 */
    label?: string;
    /** 各列的列名；有没有走势列、参考值列也由它决定；不传就不画列头 */
    columns?: DataRowColumns;
}>(), {
    label: undefined,
    columns: undefined
});

const slots = useSlots();
const layout = computed<DataRowLayout>(() => ({
    trend: props.columns?.trend !== undefined || Boolean(slots.trend),
    reference: props.columns?.reference !== undefined || Boolean(slots.reference)
}));
/** 列名可以只走插槽；两者都没有时整条列头不画 */
const hasHeader = computed(() => Boolean(props.columns)
    || Boolean(slots.name || slots.trend || slots.value || slots.reference));

provide(DATA_ROW_LAYOUT, layout);

const gridClasses = computed(() => [
    "ef-data-row-list__grid",
    {
        "has-trend": layout.value.trend,
        "has-reference": layout.value.reference
    }
]);
</script>

<template>
    <div class="ef-data-row-list">
        <div
            :class="gridClasses"
            role="table"
            :aria-label="label"
        >
            <div
                v-if="hasHeader"
                class="ef-data-row-list__header"
                role="row"
            >
                <span
                    class="ef-data-row-list__header-cell"
                    role="columnheader"
                >
                    <span class="ef-data-row-list__header-label">
                        <slot name="name">{{ columns?.name }}</slot>
                    </span>
                </span>
                <span
                    v-if="layout.trend"
                    class="ef-data-row-list__header-cell is-trend"
                    role="columnheader"
                >
                    <span class="ef-data-row-list__header-label">
                        <slot name="trend">{{ columns?.trend }}</slot>
                    </span>
                </span>
                <span
                    class="ef-data-row-list__header-cell is-end"
                    role="columnheader"
                >
                    <span class="ef-data-row-list__header-label">
                        <slot name="value">{{ columns?.value }}</slot>
                    </span>
                </span>
                <span
                    v-if="layout.reference"
                    class="ef-data-row-list__header-cell is-reference is-end"
                    role="columnheader"
                >
                    <span class="ef-data-row-list__header-label">
                        <slot name="reference">{{ columns?.reference }}</slot>
                    </span>
                </span>
            </div>
            <slot />
        </div>
    </div>
</template>

<style scoped>
.ef-data-row-list {
    padding: 0.75rem;
    color: var(--ef-ink);
    background-color: var(--ef-surface-sunken);
    container-type: inline-size;
}

.ef-data-row-list__grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 0.375rem;
}

.ef-data-row-list__header {
    display: grid;
    grid-column: 1 / -1;
    grid-template-columns: subgrid;
    align-items: center;
    column-gap: 1rem;
    min-height: 1.5rem;
    padding-right: 0.75rem;
    padding-left: 1rem;
    font-size: var(--text-xs);
    background-color: var(--ef-surface-muted);
    border: 1px solid transparent;
    border-radius: 999px;
}

.ef-data-row-list__header-cell {
    position: relative;
    min-width: 0;
}

.ef-data-row-list__header-cell.is-end {
    text-align: right;
}

/* 列名之间的短竖线画在左边的缝里；截断写在内层，overflow 才不会把线裁掉 */
.ef-data-row-list__header-cell:not(:first-child)::before {
    position: absolute;
    top: 50%;
    left: -0.5rem;
    width: 1px;
    height: 0.75rem;
    content: "";
    background-color: var(--ef-line-strong);
    transform: translateY(-50%);
}

.ef-data-row-list__header-label {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

/* 窄容器先收起走势列，再收起参考值列 */
.ef-data-row-list__header-cell.is-trend {
    display: none;
}

.ef-data-row-list__header-cell.is-reference {
    display: none;
}

@container (min-width: 24rem) {
    .ef-data-row-list__grid.has-reference {
        grid-template-columns: minmax(0, 1fr) auto auto;
    }

    .ef-data-row-list__header-cell.is-reference {
        display: block;
    }
}

@container (min-width: 32rem) {
    .ef-data-row-list__grid.has-trend {
        grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr) auto;
    }

    .ef-data-row-list__grid.has-trend.has-reference {
        grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr) auto auto;
    }

    .ef-data-row-list__header-cell.is-trend {
        display: block;
    }
}
</style>
