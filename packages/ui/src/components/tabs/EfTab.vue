<script setup lang="ts">
import { computed, inject } from "vue";
import { TriangleRight } from "../../icons";
import { TABS_KEY } from "./types";

/**
 * 一个页签。对应 endfield-ui 的 Tab。
 * @description 选中时 roving tabindex 为 0，其余为 -1；点击或方向键都会切换。
 * 三种变体的外观不同，但都是原生 button。
 */
const props = withDefaults(defineProps<{
    /** 页签的值，与 TabPanel 对应 */
    value: string;
    /** 禁用：不可聚焦、不可切换 */
    disabled?: boolean;
}>(), {
    disabled: false
});

const emit = defineEmits<{
    click: [event: MouseEvent];
}>();

const context = inject(TABS_KEY, null);
const selected = computed<boolean>(() => context?.value.value === props.value);

/**
 * 值里可能有不能出现在 IDREF 里的字符，拼 id 之前先换掉。
 * @param value 页签的值
 * @returns 只含字母、数字、下划线与连字符的片段
 */
function toIdPart(value: string) {
    return value.replace(/[^\w-]/g, "_");
}

const tabId = computed<string | undefined>(() => {
    if (!context) {
        return undefined;
    }
    return `${context.baseId}-tab-${toIdPart(props.value)}`;
});

const panelId = computed<string | undefined>(() => {
    if (!context) {
        return undefined;
    }
    return `${context.baseId}-panel-${toIdPart(props.value)}`;
});

const sharedAttrs = computed(() => ({
    type: "button" as const,
    role: "tab",
    id: tabId.value,
    "aria-selected": selected.value,
    "aria-controls": panelId.value,
    tabindex: selected.value ? 0 : -1,
    disabled: props.disabled,
    "data-selected": selected.value ? "" : undefined
}));

/**
 * 点击切换；外层在 @click 里 preventDefault 时不再切换（与上游一致）。
 * @param event 原生点击事件
 */
function onClick(event: MouseEvent) {
    emit("click", event);
    if (event.defaultPrevented) {
        return;
    }
    context?.select(props.value);
}
</script>

<template>
    <button
        v-if="context?.variant === 'capsule'"
        v-bind="sharedAttrs"
        class="ef-tabs__tab ef-tabs__tab--capsule"
        :class="{ 'is-selected': selected, 'is-disabled': disabled }"
        @click="onClick"
    >
        <span class="ef-tabs__tab-label">
            <slot />
        </span>
    </button>

    <button
        v-else-if="context?.variant === 'wedge'"
        v-bind="sharedAttrs"
        class="ef-tabs__tab ef-tabs__tab--wedge"
        :class="{ 'is-selected': selected, 'is-disabled': disabled }"
        @click="onClick"
    >
        <slot />
    </button>

    <button
        v-else
        v-bind="sharedAttrs"
        class="ef-tabs__tab ef-tabs__tab--block"
        :class="{ 'is-selected': selected, 'is-disabled': disabled }"
        @click="onClick"
    >
        <span
            class="ef-tabs__tab-label"
            :class="{ 'is-shifted': selected }"
        >
            <slot />
        </span>
        <!-- 激活时文字左移、右侧箭头块淡入：新元素出现时旧元素让位 -->
        <span
            class="ef-tabs__arrow"
            aria-hidden="true"
        >
            <TriangleRight />
        </span>
    </button>
</template>

<style scoped>
.ef-tabs__tab {
    position: relative;
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    color: var(--ef-ink);
    font-family: inherit;
    font-weight: 500;
    line-height: 1;
    white-space: nowrap;
    cursor: pointer;
    background: transparent;
    border: 0;
    transition: background-color var(--duration-fast) var(--ease-standard),
        color var(--duration-fast) var(--ease-standard);
}

/* ---------- block ---------- */
.ef-tabs__tab--block {
    height: 2.5rem;
    padding: 0 2rem;
    font-size: var(--text-lg);
}

.ef-tabs__tab--block.ef-tabs__tab--sm {
    height: 2.25rem;
}

/* 页签之间的竖线：2px、三分之二高、不通顶 */
.ef-tabs__tab--block::before {
    position: absolute;
    top: 16.666%;
    left: 0;
    width: 2px;
    height: 66.666%;
    background-color: var(--ef-line);
    content: "";
}

.ef-tabs__tab--block:first-child::before,
.ef-tabs__tab--block[data-selected]::before,
.ef-tabs__tab--block[data-selected] + .ef-tabs__tab--block::before {
    display: none;
}

.ef-tabs__tab--block.is-selected {
    background-color: var(--ef-surface-muted);
}

.ef-tabs__tab--block:hover:not(.is-selected):not(.is-disabled) {
    background-color: color-mix(in srgb, var(--ef-ink) 5%, transparent);
}

.ef-tabs__tab--block:focus-visible {
    outline: 2px solid var(--ef-focus);
    outline-offset: -2px;
}

.ef-tabs__tab-label {
    display: inline-flex;
    transition: transform var(--duration-base) var(--ease-standard);
}

.ef-tabs__tab--block .ef-tabs__tab-label.is-shifted {
    transform: translateX(-0.75rem);
}

.ef-tabs__arrow {
    position: absolute;
    top: 50%;
    right: 0.5rem;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 1.5rem;
    height: 1.5rem;
    color: var(--ef-ink);
    background-color: var(--ef-surface-raised);
    opacity: 0;
    transform: translateY(-50%);
    transition: opacity var(--duration-base) var(--ease-standard);
    pointer-events: none;
}

.ef-tabs__arrow :deep(svg) {
    width: 0.75rem;
    height: 0.75rem;
}

.ef-tabs__tab--block.is-selected .ef-tabs__arrow {
    opacity: 1;
}

/* ---------- wedge ---------- */
.ef-tabs__tab--wedge {
    height: 2.5rem;
    padding: 0 2.25rem 0 1.5rem;
    font-size: var(--text-lg);
    isolation: isolate;
}

/* 楔形画在伪元素上：按钮本身不裁切，焦点环才是完整的 */
.ef-tabs__tab--wedge::before {
    position: absolute;
    inset: 0;
    z-index: -1;
    background-color: transparent;
    clip-path: polygon(0 0, 100% 0, calc(100% - 10px) 100%, 0 100%);
    content: "";
    transition: background-color var(--duration-fast) var(--ease-standard);
}

.ef-tabs__tab--wedge:hover:not(.is-selected):not(.is-disabled)::before {
    background-color: color-mix(in srgb, var(--ef-ink) 5%, transparent);
}

.ef-tabs__tab--wedge.is-selected {
    color: var(--ef-on-action);
}

.ef-tabs__tab--wedge.is-selected::before {
    background-color: var(--ef-action);
}

.ef-tabs__tab--wedge:focus-visible {
    outline: 2px solid var(--ef-focus);
    outline-offset: -2px;
}

/* 普通的焦点色在暗色主题下也是黄的，压在黄楔上看不见；再往里收 2px */
.ef-tabs__tab--wedge.is-selected:focus-visible {
    outline: 2px solid var(--ef-on-action);
    outline-offset: -4px;
}

/* ---------- capsule ---------- */
.ef-tabs__tab--capsule {
    z-index: 1;
    height: 2rem;
    padding: 0 1rem;
    font-size: var(--text-sm);
    background-color: transparent;
    border: 1px solid var(--ef-line-strong);
    border-radius: 9999px;
}

.ef-tabs__tab--capsule .ef-tabs__tab-label {
    position: relative;
    z-index: 1;
}

.ef-tabs__tab--capsule.is-selected {
    color: var(--ef-ink-inverse);
    background-color: transparent;
    border-color: transparent;
}

.ef-tabs__tab--capsule:not(.is-selected):not(.is-disabled):hover {
    background-color: color-mix(in srgb, var(--ef-ink) 5%, transparent);
}

.ef-tabs__tab--capsule:focus-visible {
    outline: 2px solid var(--ef-focus);
    outline-offset: 2px;
}

.ef-tabs__tab--capsule.is-disabled:not(.is-selected) {
    border-color: var(--ef-line);
}

/* ---------- 共用状态 ---------- */
.ef-tabs__tab.is-disabled {
    color: var(--ef-ink-disabled);
    cursor: not-allowed;
}

.ef-tabs__tab--block.is-disabled::before {
    background-color: var(--ef-line);
}

/* 肩上一档尺寸：sm 在容器里显得小一档 */
.ef-tabs[data-size="sm"] .ef-tabs__tab--block {
    height: 2.25rem;
    padding: 0 1.75rem;
    font-size: var(--text-base);
}

.ef-tabs[data-size="sm"] .ef-tabs__tab--block .ef-tabs__tab-label.is-shifted {
    transform: translateX(-0.625rem);
}

.ef-tabs[data-size="sm"] .ef-tabs__tab--block .ef-tabs__arrow {
    right: 0.375rem;
    width: 1.25rem;
    height: 1.25rem;
}

.ef-tabs[data-size="sm"] .ef-tabs__tab--block .ef-tabs__arrow :deep(svg) {
    width: 0.625rem;
    height: 0.625rem;
}

.ef-tabs[data-size="sm"] .ef-tabs__tab--wedge {
    height: 2.25rem;
    padding: 0 2rem 0 1.25rem;
    font-size: var(--text-base);
}

.ef-tabs[data-size="sm"] .ef-tabs__tab--capsule {
    height: 1.75rem;
    padding: 0 0.75rem;
    font-size: var(--text-xs);
}

/* 高对比模式：底色被系统换掉，选中的胶囊与楔形改用系统的「选中」色 */
@media (forced-colors: active) {
    .ef-tabs__tab--capsule.is-selected {
        color: HighlightText;
        border-color: Highlight;
        forced-color-adjust: none;
    }

    .ef-tabs__tab--capsule.is-selected:focus-visible {
        outline-color: Highlight;
    }

    .ef-tabs__tab--wedge.is-selected {
        color: HighlightText;
        forced-color-adjust: none;
    }

    .ef-tabs__tab--wedge.is-selected::before {
        background-color: Highlight;
    }

    .ef-tabs__tab--wedge.is-selected:focus-visible {
        outline-color: HighlightText;
    }
}
</style>
