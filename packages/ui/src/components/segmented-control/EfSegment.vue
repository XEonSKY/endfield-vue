<script setup lang="ts">
import { computed, inject, useAttrs } from "vue";
import { SEGMENTED_CONTEXT } from "./types";

/**
 * 分段选择里的一段。对应 endfield-ui 的 Segment。
 * @description 里面是一个真的单选按钮，键盘方向键由浏览器原生处理；
 * 焦点环画在这一段上（输入框被完全覆盖），并提到相邻段之上。
 */
defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<{
    /** 这一段代表的值 */
    value: string;
    /** 单独禁用这一段；不传时跟随整条 */
    disabled?: boolean;
}>(), {
    value: "",
    disabled: undefined
});

const attrs = useAttrs();
const injected = inject(SEGMENTED_CONTEXT, null);

if (!injected) {
    throw new Error("<EfSegment> 必须放在 <EfSegmentedControl> 里");
}

/** 抛错之后窄化成一个确定存在的上下文，模板里不必再做判空 */
const context = injected;

/** class / style 给这一段的外壳，其余属性（含 aria-label）给里面的 input */
const inputAttrs = computed(() => {
    const { class: _class, style: _style, ...rest } = attrs;
    return rest;
});

const isDisabled = computed(() => props.disabled ?? context.disabled.value);
const isSelected = computed(() => context.value.value === props.value);

function onChange() {
    context?.select(props.value);
}
</script>

<template>
    <label
        :class="['ef-segment', $attrs.class, { 'is-selected': isSelected, 'is-disabled': isDisabled }]"
        :style="$attrs.style as any"
        :data-selected="isSelected ? '' : undefined"
        :data-disabled="isDisabled ? '' : undefined"
    >
        <input
            v-bind="inputAttrs"
            type="radio"
            class="ef-segment__input"
            :name="context.name"
            :value="value"
            :checked="isSelected"
            :disabled="isDisabled"
            :required="context.required.value"
            :aria-invalid="context.invalid.value || undefined"
            @change="onChange"
        >
        <span
            v-if="$slots.icon"
            class="ef-segment__icon"
            aria-hidden="true"
        >
            <slot name="icon" />
        </span>
        <span
            v-if="$slots.default"
            class="ef-segment__label"
        >
            <slot />
        </span>
    </label>
</template>

<style scoped>
.ef-segment {
    position: relative;
    z-index: 1;
    display: flex;
    min-width: 0;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    padding: 0 1rem;
    color: var(--ef-ink-secondary);
    font-weight: 500;
    white-space: nowrap;
    user-select: none;
    cursor: pointer;
    transition:
        background-color var(--duration-fast) var(--ease-standard),
        color var(--duration-fast) var(--ease-standard);
}

/* 尺寸跟着轨道上的 data-size 走 */
.ef-segmented[data-size="sm"] .ef-segment {
    gap: 0.375rem;
    padding: 0 0.75rem;
}

.ef-segmented[data-size="lg"] .ef-segment {
    gap: 0.625rem;
    padding: 0 1.5rem;
}

.ef-segment__icon {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
}

.ef-segmented[data-size="sm"] .ef-segment__icon :deep(svg) {
    width: 0.875rem;
    height: 0.875rem;
}

.ef-segmented[data-size="md"] .ef-segment__icon :deep(svg) {
    width: 1rem;
    height: 1rem;
}

.ef-segmented[data-size="lg"] .ef-segment__icon :deep(svg) {
    width: 1.25rem;
    height: 1.25rem;
}

.ef-segment__label {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    pointer-events: none;
}

/* 输入框完全覆盖这一段：整段可点，键盘焦点落在它上面 */
.ef-segment__input {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    margin: 0;
    appearance: none;
    background: transparent;
    border: 0;
    outline: none;
    cursor: inherit;
}

.ef-segment:has(.ef-segment__input:focus-visible) {
    z-index: 2;
    outline: 2px solid var(--ef-focus);
    outline-offset: 2px;
}

.ef-segment:not([data-disabled]):hover {
    background-color: color-mix(in srgb, var(--ef-ink) 5%, transparent);
    color: var(--ef-ink);
}

/* 按下时加深一档；选中的底由滑动的墨块画，这里不碰 */
.ef-segment:not([data-disabled]):not([data-selected]):active {
    background-color: color-mix(in srgb, var(--ef-ink) 10%, transparent);
}

/* 选中不加粗：加粗会让这一段变宽，整条跟着跳 */
.ef-segment[data-selected] {
    color: var(--ef-ink-inverse);
    background-color: var(--ef-surface-inverse);
}

/* 轨道量到了位置，选中的底由滑动的那一层来画 */
.ef-segmented[data-indicator] .ef-segment[data-selected] {
    background-color: transparent;
}

.ef-segment[data-selected][data-disabled] {
    color: var(--ef-on-disabled);
    background-color: var(--ef-disabled);
}

.ef-segmented[data-indicator] .ef-segment[data-selected][data-disabled] {
    background-color: transparent;
}

.ef-segment[data-disabled] {
    cursor: not-allowed;
}

.ef-segment[data-disabled]:not([data-selected]) {
    color: var(--ef-ink-disabled);
}

@media (forced-colors: active) {
    .ef-segment[data-selected] {
        color: HighlightText;
        background-color: Highlight;
        forced-color-adjust: none;
    }

    .ef-segmented[data-indicator] .ef-segment[data-selected] {
        background-color: transparent;
    }

    .ef-segment[data-selected][data-disabled] {
        color: Canvas;
        background-color: GrayText;
    }

    .ef-segment[data-disabled]:not([data-selected]) {
        color: GrayText;
    }

    .ef-segment:has(.ef-segment__input:focus-visible) {
        outline-color: Highlight;
    }
}
</style>
