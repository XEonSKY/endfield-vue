<script setup lang="ts">
import { computed } from "vue";
import { useMenuContext, useMenuRadioGroup } from "./menu";

/**
 * 单选组里的一项。对应 endfield-ui 的 DropdownMenuRadioItem。
 * @description 选中状态靠行底色和左缘墨条表达，不用对勾。
 * 选了之后默认关闭菜单并把焦点还给触发按钮。
 */
const props = withDefaults(defineProps<{
    /** 这一项的值 */
    value: string;
    disabled?: boolean;
    /** 选了之后是否关掉菜单，默认关 */
    closeOnClick?: boolean;
}>(), {
    disabled: false,
    closeOnClick: true
});

const menu = useMenuContext();
const group = useMenuRadioGroup();
const variant = computed(() => menu?.variant.value ?? "plain");
const isChecked = computed(() => group?.value.value === props.value);
const isDisabled = computed(() => props.disabled || Boolean(group?.disabled.value));

function onClick() {
    if (isDisabled.value || !group) {
        return;
    }
    group.select(props.value);
    if (props.closeOnClick) {
        menu?.close(true);
    }
}
</script>

<template>
    <button
        type="button"
        class="ef-menu__item"
        :class="{ 'is-current': isChecked }"
        :data-variant="variant"
        :data-disabled="isDisabled ? '' : undefined"
        role="menuitemradio"
        tabindex="-1"
        :aria-checked="isChecked ? 'true' : 'false'"
        :aria-disabled="isDisabled ? 'true' : undefined"
        @click="onClick"
    >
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

.ef-menu__item:active:not([data-disabled]):not(.is-current) {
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

/* 左缘 3px 墨条：每一项都画，靠透明度切换，选中时才从中间长出来 */
.ef-menu__item::before {
    position: absolute;
    top: 0;
    bottom: 0;
    left: 0;
    width: 3px;
    background-color: var(--ef-ink);
    content: "";
    opacity: 0;
    scale: 1 0.4;
    transition: opacity var(--duration-fast) var(--ease-standard),
        scale var(--duration-fast) var(--ease-exit);
}

/* 当前项：浅灰底 + 墨条，悬停不盖掉它 */
.ef-menu__item.is-current {
    font-weight: 500;
    background-color: var(--ef-surface-muted);
}

.ef-menu__item.is-current::before {
    opacity: 1;
    scale: 1;
}

/* strong 面板的当前项是整行黄底；焦点环换成压得住黄底的颜色，并往里收 */
.ef-menu__item.is-current[data-variant="strong"] {
    color: var(--ef-on-action);
    background-color: var(--ef-action);
}

.ef-menu__item.is-current[data-variant="strong"]::before {
    display: none;
}

.ef-menu__item.is-current[data-variant="strong"]:focus-visible {
    outline-color: var(--ef-on-action);
    outline-offset: -4px;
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
