<script setup lang="ts">
import { computed, ref } from "vue";

/**
 * 筛选胶囊。对应 endfield-ui 的 FilterChip。
 * @description 一个可以独立开关的条件，几个并排就是多选筛选。
 * 细边、全圆角，选中时反转为墨底；读屏通过 aria-pressed 得知当前状态。
 */
const props = withDefaults(defineProps<{
    /** 受控的选中状态；不传时组件自己维护 */
    selected?: boolean;
    /** 非受控时的初始状态 */
    defaultSelected?: boolean;
    /** sm 28px / md 32px 高 */
    size?: "sm" | "md";
    disabled?: boolean;
    /** 原生按钮类型 */
    type?: "button" | "submit" | "reset";
}>(), {
    selected: undefined,
    defaultSelected: false,
    size: "md",
    disabled: false,
    type: "button"
});

const emit = defineEmits<{
    "update:selected": [selected: boolean];
}>();

/** 非受控时的内部状态 */
const inner = ref<boolean>(props.defaultSelected);

const isOn = computed<boolean>(() => props.selected ?? inner.value);

const classes = computed(() => [
    `ef-filter-chip--${props.size}`,
    {
        "is-selected": isOn.value,
        "is-disabled": props.disabled
    }
]);

/**
 * 切换选中。
 * @description 调用方在 @click 里 preventDefault 时不再切换，便于做二次确认；
 * 受控模式下只发事件，不直接改 props。
 * @param event 鼠标事件
 */
function onClick(event: MouseEvent) {
    if (event.defaultPrevented || props.disabled) {
        return;
    }
    const next = !isOn.value;
    if (props.selected === undefined) {
        inner.value = next;
    }
    emit("update:selected", next);
}
</script>

<template>
    <button
        class="ef-filter-chip ef-focus-ring"
        :class="classes"
        :type="type"
        :disabled="disabled"
        :aria-pressed="isOn"
        :data-selected="isOn ? '' : undefined"
        @click="onClick"
    >
        <slot />
    </button>
</template>

<style scoped>
.ef-filter-chip {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    font-weight: 500;
    line-height: 1;
    white-space: nowrap;
    cursor: pointer;
    border: 1px solid var(--ef-line-strong);
    border-radius: 999px;
    transition: background-color var(--duration-fast) var(--ease-standard),
        color var(--duration-fast) var(--ease-standard),
        border-color var(--duration-fast) var(--ease-standard),
        transform calc(var(--duration-fast) / 2) var(--ease-standard);
}

.ef-filter-chip:active:not(:disabled) {
    transform: scale(0.98);
}

.ef-filter-chip--sm {
    height: 1.75rem;
    padding: 0 0.75rem;
    font-size: var(--text-xs);
}

.ef-filter-chip--md {
    height: 2rem;
    padding: 0 1rem;
    font-size: var(--text-sm);
}

.ef-filter-chip:hover:not(:disabled):not(.is-selected) {
    background-color: color-mix(in srgb, var(--ef-ink) 5%, transparent);
}

/* 选中：反转为墨底，边线消失 */
.ef-filter-chip.is-selected {
    color: var(--ef-ink-inverse);
    background-color: var(--ef-surface-inverse);
    border-color: transparent;
}

.ef-filter-chip.is-disabled {
    color: var(--ef-ink-disabled);
    cursor: not-allowed;
    border-color: var(--ef-line);
}

.ef-filter-chip.is-selected.is-disabled {
    color: var(--ef-on-disabled);
    background-color: var(--ef-disabled);
    border-color: transparent;
}

/* 高对比模式下自绘底色会被系统覆盖，改用系统的选中色 */
@media (forced-colors: active) {
    .ef-filter-chip.is-selected {
        color: HighlightText;
        background-color: Highlight;
        border-color: Highlight;
        forced-color-adjust: none;
    }

    .ef-filter-chip.is-selected:focus-visible {
        outline-color: Highlight;
    }

    .ef-filter-chip.is-disabled {
        color: GrayText;
        border-color: GrayText;
    }
}
</style>
