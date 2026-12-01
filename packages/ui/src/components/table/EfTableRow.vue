<script setup lang="ts">
import { computed, inject, nextTick, onBeforeUnmount, onMounted, provide, ref, useId, useSlots, watch } from "vue";
import {
    TABLE_ROW_CONTEXT,
    TABLE_SECTION,
    type TableRowContextValue
} from "./context";

defineOptions({ name: "EfTableRow", inheritAttrs: false });

/**
 * 表格的一行。对应 endfield-ui 的 TableRow。
 * @description 传了 detail 插槽就能展开：展开时这一行下面多出一行通栏明细；
 * 展开状态可以受控（expanded + @update:expanded）或由行自己记着。
 */
const props = withDefaults(defineProps<{
    /** 选中：浅灰底 + 左缘黄条，输出 aria-selected */
    selected?: boolean;
    /** 受控的展开状态；不传则由 defaultExpanded 自己记着 */
    expanded?: boolean;
    /** 非受控时一开始是否展开 */
    defaultExpanded?: boolean;
}>(), {
    selected: false,
    expanded: undefined,
    defaultExpanded: false
});

const emit = defineEmits<{
    "update:expanded": [expanded: boolean];
    "expanded-change": [expanded: boolean];
}>();

const slots = useSlots();
const section = inject(TABLE_SECTION, "body");
const hasDetail = computed(() => Boolean(slots.detail));
const detailId = `ef-table-detail-${useId()}`;

/** 非受控状态 */
const innerExpanded = ref(props.defaultExpanded);
const open = computed(() => (props.expanded === undefined ? innerExpanded.value : props.expanded));
const expandable = computed(() => hasDetail.value);

const rowElement = ref<HTMLTableRowElement | null>(null);
const detailMounted = ref(open.value);
const detailOpen = ref(open.value);
/** 明细占几列：挂上之后按这一行各格的 colSpan 量出来 */
const colspan = ref(1);
let closeTimer: number | undefined;

function measureColspan() {
    const element = rowElement.value;
    if (!element) {
        return;
    }
    let total = 0;
    for (const cell of Array.from(element.cells)) {
        total += cell.colSpan;
    }
    if (total > 0) {
        colspan.value = total;
    }
}

function toggle() {
    if (!expandable.value) {
        return;
    }
    const next = !open.value;
    if (props.expanded === undefined) {
        innerExpanded.value = next;
    }
    emit("update:expanded", next);
    emit("expanded-change", next);
}

/**
 * 展开：先挂上明细再撑开，让高度有起点；收起：先收回去，过渡走完再卸掉。
 */
watch(open, async (value) => {
    if (typeof window === "undefined") {
        return;
    }
    window.clearTimeout(closeTimer);
    if (value) {
        detailMounted.value = true;
        await nextTick();
        measureColspan();
        requestAnimationFrame(() => {
            detailOpen.value = true;
        });
        return;
    }
    detailOpen.value = false;
    closeTimer = window.setTimeout(() => {
        if (!open.value) {
            detailMounted.value = false;
        }
    }, 220);
});

const rowContext = computed<TableRowContextValue | null>(() => (expandable.value
    ? {
        expanded: open.value,
        toggle,
        detailId
    }
    : null));

provide(TABLE_ROW_CONTEXT, rowContext);

onMounted(() => {
    if (detailMounted.value) {
        measureColspan();
    }
});

onBeforeUnmount(() => {
    if (typeof window !== "undefined") {
        window.clearTimeout(closeTimer);
    }
});
</script>

<template>
    <tr
        v-if="section === 'head'"
        v-bind="$attrs"
        class="ef-table__row"
        :class="{ 'is-selected': selected }"
    >
        <slot />
    </tr>
    <template v-else>
        <tr
            ref="rowElement"
            v-bind="$attrs"
            class="ef-table__row"
            :class="{ 'is-selected': selected, 'is-expanded': open }"
            :aria-selected="selected || undefined"
            :data-selected="selected ? '' : undefined"
            :data-expanded="open ? '' : undefined"
        >
            <slot />
        </tr>
        <tr
            v-if="detailMounted"
            :id="detailId"
            class="ef-table__detail-row"
            data-detail=""
            :inert="!detailOpen || undefined"
        >
            <td
                class="ef-table__detail-cell"
                :colspan="colspan"
            >
                <div
                    class="ef-table__detail-clip"
                    :class="{ 'is-open': detailOpen }"
                >
                    <div class="ef-table__detail-body">
                        <slot name="detail" />
                    </div>
                </div>
            </td>
        </tr>
    </template>
</template>

<style scoped>
.ef-table__row {
    transition: background-color var(--duration-fast) var(--ease-standard);
}

.ef-table__row > :deep(*) {
    border-bottom: 1px solid var(--ef-line);
}

.ef-table__row:last-child > :deep(*) {
    border-bottom: 0;
}

.ef-table__row.is-selected {
    background-color: var(--ef-surface-muted);
}

.ef-table__row.is-selected > :deep(*:first-child) {
    box-shadow: inset 4px 0 0 var(--ef-action);
}

/* 左缘的黄条是一层内阴影：让它跟着选中一起淡入，不硬切 */
.ef-table__row > :deep(*:first-child) {
    transition: box-shadow var(--duration-fast) var(--ease-standard);
}

/* 悬停：墨色 5% 叠在表格的底上；冻结列用同一个实色 --row-bg */
@media (hover: hover) {
    .ef-table__row:not(.is-selected):hover {
        background-color: color-mix(in srgb, var(--ef-ink) 5%, var(--table-surface, var(--ef-surface)));
    }
}

.ef-table__row > :deep(*) {
    --row-bg: var(--table-surface, var(--ef-surface));
}

@media (hover: hover) {
    .ef-table__row:not(.is-selected):hover > :deep(*) {
        --row-bg: color-mix(in srgb, var(--ef-ink) 5%, var(--table-surface, var(--ef-surface)));
    }
}

.ef-table__row.is-selected > :deep(*) {
    --row-bg: var(--ef-surface-muted);
}

/* 行内操作：有鼠标的设备上平时藏着，悬停或焦点进入这一行时显示 */
@media (hover: hover) {
    .ef-table__row:hover :deep(.ef-table__cell-reveal) {
        opacity: 1;
    }
}

.ef-table__row:focus-within :deep(.ef-table__cell-reveal) {
    opacity: 1;
}

/* 后面跟着明细时，主行的下边线让给明细 */
.ef-table__row:has(+ .ef-table__detail-row) > :deep(*) {
    border-bottom-color: transparent;
}

.ef-table__detail-row[inert] {
    pointer-events: none;
}

.ef-table__detail-cell {
    padding: 0;
    border-bottom: 1px solid var(--ef-line);
    background-color: var(--ef-surface-sunken);
}

.ef-table__row:last-child + .ef-table__detail-row > .ef-table__detail-cell {
    border-bottom: 0;
}

/* 横向滚动时明细钉在容器的左缘，宽度是看得见的那一段 */
.ef-table__detail-row {
    position: relative;
}

.ef-table__detail-clip {
    position: sticky;
    left: 0;
    display: grid;
    grid-template-rows: 0fr;
    width: var(--table-viewport, 100%);
    /* 明细跟着高度一起淡出：只收高度的话，最后一行会"啪"地消失 */
    opacity: 0;
    transition:
        grid-template-rows var(--duration-fast) var(--ease-standard),
        opacity var(--duration-fast) var(--ease-standard);
}

.ef-table__detail-clip.is-open {
    grid-template-rows: 1fr;
    opacity: 1;
    transition-duration: var(--duration-base);
}

.ef-table__detail-body {
    min-height: 0;
    overflow: hidden;
    padding: 0.75rem 1rem;
    font-size: var(--text-sm);
    white-space: normal;
}

/* 高对比模式下选中行的浅灰底与左缘阴影都会消失：改用系统高亮色的左边线 */
@media (forced-colors: active) {
    .ef-table__row.is-selected > :deep(*:first-child) {
        border-left: 4px solid Highlight;
    }
}
</style>
