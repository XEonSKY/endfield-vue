<script setup lang="ts">
import { computed, inject, useAttrs } from "vue";
import { TriangleRight } from "../../icons";
import { TABLE_ROW_CONTEXT } from "./context";

/**
 * 展开钮。对应 endfield-ui 的 TableExpander。
 * @description 放在能展开的行里，通常是第一格、名称前面；放在不能展开的行里不渲染。
 * 读屏名称默认"明细"，一张表里有很多个，建议写成"TR-2041 的明细"。
 */
defineOptions({ name: "EfTableExpander", inheritAttrs: false });

const props = withDefaults(defineProps<{
    /** 读屏名称；一张表里很多个时要写清是哪一行的 */
    label?: string;
    /** 原生按钮类型 */
    type?: "button" | "submit" | "reset";
}>(), {
    label: undefined,
    type: "button"
});

const emit = defineEmits<{
    click: [event: MouseEvent];
}>();

const attrs = useAttrs();
const row = inject(TABLE_ROW_CONTEXT, undefined);
const expanded = computed(() => Boolean(row?.value?.expanded));
/** 也接受原生 aria-label 写法；两者都没给时用"明细" */
const accessibleLabel = computed(() => props.label
    ?? (attrs["aria-label"] as string | undefined)
    ?? "明细");

function onClick(event: MouseEvent) {
    emit("click", event);
    if (!event.defaultPrevented) {
        row?.value?.toggle();
    }
}
</script>

<template>
    <button
        v-if="row"
        v-bind="$attrs"
        :type="type"
        class="ef-table__expander ef-focus-ring"
        :aria-label="accessibleLabel"
        :aria-expanded="expanded"
        :aria-controls="expanded ? row.detailId : undefined"
        @click="onClick"
    >
        <TriangleRight
            class="ef-table__expander-icon"
            :class="{ 'is-expanded': expanded }"
            :size="8"
            aria-hidden="true"
        />
    </button>
</template>

<style scoped>
.ef-table__expander {
    position: relative;
    display: inline-flex;
    width: 1.5rem;
    height: 1.5rem;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    color: var(--ef-ink-secondary);
    vertical-align: middle;
    cursor: pointer;
    background: transparent;
    border: 0;
    transition:
        color var(--duration-fast) var(--ease-standard),
        background-color var(--duration-fast) var(--ease-standard),
        transform calc(var(--duration-instant) * 2) var(--ease-standard);
}

.ef-table__expander:active {
    transform: scale(0.9);
}

/* 24px 不到触屏的最小点击区，用伪元素向外补到 40px */
.ef-table__expander::after {
    position: absolute;
    inset: -0.5rem;
    content: "";
}

.ef-table__expander.ef-focus-ring:focus-visible {
    outline-offset: 2px;
}

@media (hover: hover) {
    .ef-table__expander:hover {
        color: var(--ef-ink);
        background-color: color-mix(in srgb, var(--ef-ink) 5%, transparent);
    }
}

.ef-table__expander-icon {
    transition: transform var(--duration-fast) var(--ease-standard);
}

.ef-table__expander-icon.is-expanded {
    transform: rotate(90deg);
}
</style>
