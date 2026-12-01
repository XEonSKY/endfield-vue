<script setup lang="ts">
import { computed, ref } from "vue";
import { Check } from "../../icons";
import { useMenuContext } from "./menu";

/**
 * 菜单里的开关项。对应 endfield-ui 的 DropdownMenuCheckboxItem。
 * @description 行首一个 16px 小方格，未选时也在，认得出这一项能勾。
 * 点了默认不关菜单，可以连着改几项。
 */
const props = withDefaults(defineProps<{
    /** 受控勾选状态，支持 v-model:checked */
    checked?: boolean;
    /** 非受控时的初始状态 */
    defaultChecked?: boolean;
    disabled?: boolean;
    /** 勾了之后是否关掉菜单，默认不关：可以连着改几项 */
    closeOnClick?: boolean;
}>(), {
    checked: undefined,
    defaultChecked: false,
    disabled: false,
    closeOnClick: false
});

const emit = defineEmits<{
    "update:checked": [checked: boolean];
    change: [checked: boolean];
}>();

const menu = useMenuContext();
const inner = ref(props.defaultChecked);
const isChecked = computed(() => props.checked ?? inner.value);
const variant = computed(() => menu?.variant.value ?? "plain");

function onClick() {
    if (props.disabled) {
        return;
    }
    const next = !isChecked.value;
    if (props.checked === undefined) {
        inner.value = next;
    }
    emit("update:checked", next);
    emit("change", next);
    if (props.closeOnClick) {
        menu?.close(true);
    }
}
</script>

<template>
    <button
        type="button"
        class="ef-menu__item"
        :data-variant="variant"
        :data-disabled="disabled ? '' : undefined"
        role="menuitemcheckbox"
        tabindex="-1"
        :aria-checked="isChecked ? 'true' : 'false'"
        :aria-disabled="disabled ? 'true' : undefined"
        @click="onClick"
    >
        <span
            class="ef-menu__check"
            :data-checked="isChecked ? '' : undefined"
            aria-hidden="true"
        >
            <span class="ef-menu__check-box">
                <Check
                    v-if="isChecked"
                    :size="10"
                    stroke-width="4"
                />
            </span>
        </span>
        <span class="ef-menu__label">
            <slot />
        </span>
        <span
            v-if="$slots.end"
            class="ef-menu__end"
        >
            <slot name="end" />
        </span>
    </button>
</template>

<style scoped>
.ef-menu__item {
    position: relative;
    display: flex;
    width: 100%;
    min-height: 2.25rem;
    align-items: center;
    gap: 0.5rem;
    padding: 0.375rem 0.75rem;
    color: inherit;
    font: inherit;
    font-size: var(--text-sm);
    line-height: 1.4;
    text-align: left;
    background: transparent;
    border: 0;
    border-radius: 0;
    cursor: default;
    user-select: none;
    transition: background-color var(--duration-fast) var(--ease-standard),
        color var(--duration-fast) var(--ease-standard);
}

.ef-menu__item:hover,
.ef-menu__item:focus-visible {
    background-color: color-mix(in srgb, var(--ef-ink) 5%, transparent);
}

.ef-menu__item:active:not([data-disabled]) {
    background-color: color-mix(in srgb, var(--ef-ink) 9%, transparent);
}

.ef-menu__item:focus-visible {
    outline: 2px solid var(--ef-focus);
    outline-offset: -2px;
}

.ef-menu__item[data-disabled] {
    color: var(--ef-ink-disabled);
    background-color: transparent;
    cursor: not-allowed;
}

/* 行首的小方格：未选是凹陷底 + 描边，已选是反转块 + 对勾 */
.ef-menu__check {
    display: flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    width: 1rem;
    height: 1rem;
}

.ef-menu__check-box {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 1rem;
    height: 1rem;
    border: 2px solid var(--ef-line-strong);
    background-color: var(--ef-surface-sunken);
    transition:
        background-color var(--duration-fast) var(--ease-standard),
        border-color var(--duration-fast) var(--ease-standard);
}

.ef-menu__check[data-checked] .ef-menu__check-box {
    color: var(--ef-accent-ink-inverse);
    background-color: var(--ef-surface-inverse);
    border-color: var(--ef-surface-inverse);
}

/* 勾是从方格中长出来的：只缩放图标本身，方格尺寸不动 */
.ef-menu__check[data-checked] .ef-menu__check-box svg {
    animation: ef-menu-check-in var(--duration-fast) var(--ease-exit) both;
}

@keyframes ef-menu-check-in {
    from {
        opacity: 0;
        transform: scale(0.6);
    }
}

.ef-menu__item[data-disabled] .ef-menu__check-box {
    color: var(--ef-ink-disabled);
    background-color: var(--ef-surface-sunken);
    border-color: var(--ef-ink-disabled);
}

/* 祖先声明了菱形方案时跟着换形 */
[data-choice="diamond"] .ef-menu__check-box {
    width: 0.75rem;
    height: 0.75rem;
    rotate: 45deg;
}

[data-choice="diamond"] .ef-menu__check-box > svg {
    display: none;
}

[data-choice="diamond"] .ef-menu__check[data-checked] .ef-menu__check-box {
    background-color: var(--ef-surface-inverse);
    border-color: var(--ef-surface-inverse);
}

.ef-menu__label {
    min-width: 0;
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.ef-menu__end {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    margin-left: 1rem;
    color: var(--ef-ink-secondary);
    font-size: var(--text-xs);
}
</style>
