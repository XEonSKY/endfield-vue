<script setup lang="ts">
import { inject, onBeforeUnmount, onMounted } from "vue";
import { Check } from "../../icons";
import { SELECT_CONTEXT } from "./types";

/**
 * 下拉面板里的一个选项。对应 endfield-ui 的 SelectItem。
 * @description 只在用子元素自定义面板时写；直接传 items 时由 EfSelect 自己渲染。
 * 多选时行首多一个小方格，单选时当前项铺整行底色（深色面板里是黄底墨字）。
 */
const props = withDefaults(defineProps<{
    /** 这个选项的值 */
    value: string;
    disabled?: boolean;
}>(), {
    disabled: false
});

const ctx = inject(SELECT_CONTEXT);

if (!ctx) {
    throw new Error("EfSelectItem 必须放在 EfSelect 里使用");
}

const { multiple, panelVariant, activeValue, isSelected, select, hover, optionId, register, unregister } = ctx;

onMounted(() => register({ value: props.value, isDisabled: () => props.disabled }));
onBeforeUnmount(() => unregister(props.value));

/** 指针经过时把键盘位置也移过来：两种输入方式共用同一个高亮 */
function onPointerEnter(): void {
    if (!props.disabled) {
        hover(props.value);
    }
}

/** 点选：禁用的项不响应 */
function onClick(): void {
    if (!props.disabled) {
        select(props.value);
    }
}
</script>

<template>
    <div
        :id="optionId(value)"
        class="ef-select__item"
        role="option"
        :aria-selected="isSelected(value)"
        :aria-disabled="disabled || undefined"
        :data-select-value="value"
        :data-panel-variant="panelVariant"
        :data-active="activeValue === value ? '' : undefined"
        :data-disabled="disabled ? '' : undefined"
        @click="onClick"
        @pointerenter="onPointerEnter"
    >
        <span
            v-if="multiple"
            class="ef-select__check"
            aria-hidden="true"
        >
            <Check
                v-if="isSelected(value)"
                :size="10"
                stroke-width="4"
            />
        </span>
        <span class="ef-select__label">
            <slot>{{ value }}</slot>
        </span>
    </div>
</template>

<style scoped>
.ef-select__item {
    position: relative;
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: 2.25rem;
    padding: 6px 12px;
    font-size: var(--text-sm);
    color: var(--ef-ink);
    cursor: default;
    user-select: none;
    transition: background-color var(--duration-fast) var(--ease-standard),
        color var(--duration-fast) var(--ease-standard);
}

/* 不是当前项的选项才有悬停底：当前项的底不能被悬停盖掉 */
.ef-select__item[data-active]:not([aria-selected="true"]) {
    background-color: color-mix(in srgb, var(--ef-ink) 5%, transparent);
}

/* 当前项：浅灰底 + 左缘墨色条 */
.ef-select__item[aria-selected="true"][data-panel-variant="plain"] {
    font-weight: 500;
    background-color: var(--ef-surface-muted);
}

.ef-select__item[aria-selected="true"][data-panel-variant="plain"]::before {
    position: absolute;
    inset-block: 0;
    left: 0;
    width: 3px;
    content: "";
    background-color: var(--ef-ink);
}

/* 深色面板里的当前项：整行黄底墨字 */
.ef-select__item[aria-selected="true"][data-panel-variant="strong"] {
    font-weight: 500;
    color: var(--ef-on-action);
    background-color: var(--ef-action);
}

.ef-select__item[data-active][aria-selected="true"] {
    background-color: var(--ef-line);
}

.ef-select__item[data-active][aria-selected="true"][data-panel-variant="strong"] {
    background-color: var(--ef-action-pressed);
}

.ef-select__item[data-disabled] {
    color: var(--ef-ink-disabled);
    cursor: not-allowed;
}

.ef-select__label {
    min-width: 0;
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

/* 多选的小方格：16px，画法同复选框——未选是凹陷底 + 2px 描边，已选是反转块 + 对勾 */
.ef-select__check {
    display: flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    width: 16px;
    height: 16px;
    color: var(--ef-accent-ink-inverse);
    background-color: var(--ef-surface-sunken);
    border: 2px solid var(--ef-line-strong);
    transition:
        background-color var(--duration-fast) var(--ease-standard),
        border-color var(--duration-fast) var(--ease-standard),
        color var(--duration-fast) var(--ease-standard);
}

/* 对勾出现时从中间弹出来一点，和复选框同一套响应 */
.ef-select__check svg {
    animation: ef-select-check-in var(--duration-fast) var(--ease-standard);
}

.ef-select__item[aria-selected="true"] .ef-select__check {
    background-color: var(--ef-surface-inverse);
    border-color: var(--ef-surface-inverse);
}

/* 禁用的那一格：底退回凹陷底，描边和对勾都是灰字色 */
.ef-select__item[data-disabled] .ef-select__check {
    color: var(--ef-ink-disabled);
    background-color: var(--ef-surface-sunken);
    border-color: var(--ef-ink-disabled);
}

@keyframes ef-select-check-in {
    from {
        opacity: 0;
        scale: 0.6;
    }
}
</style>
