<script setup lang="ts">
import { useMenuContext } from "../dropdown-menu/menu";

/**
 * 展开条里的一项。对应 endfield-ui 的 FlyoutBarItem。
 * @description 子元素是图标，也可以再带文字；只有图标时必须给 aria-label。
 * 传 href 就是链接项（默认点了不关展开条）。
 */
const props = withDefaults(defineProps<{
    /** 只有图标时的可访问名称 */
    ariaLabel?: string;
    disabled?: boolean;
    /** 点了之后是否关掉；操作项默认关，链接项默认不关 */
    closeOnClick?: boolean;
    /** 传了就渲染成 <a> */
    href?: string;
    target?: string;
    rel?: string;
}>(), {
    ariaLabel: undefined,
    disabled: false,
    closeOnClick: undefined,
    href: undefined,
    target: undefined,
    rel: undefined
});

const emit = defineEmits<{
    click: [event: MouseEvent];
}>();

const menu = useMenuContext();

function onClick(event: MouseEvent) {
    if (props.disabled) {
        event.preventDefault();
        return;
    }
    emit("click", event);
    const shouldClose = props.closeOnClick ?? props.href === undefined;
    if (shouldClose) {
        menu?.close(true);
    }
}
</script>

<template>
    <a
        v-if="href !== undefined"
        class="ef-flyout__item"
        :data-disabled="disabled ? '' : undefined"
        :href="href"
        :target="target"
        :rel="rel"
        role="menuitem"
        tabindex="-1"
        :aria-label="ariaLabel"
        :aria-disabled="disabled ? 'true' : undefined"
        @click="onClick"
    >
        <slot />
    </a>
    <button
        v-else
        type="button"
        class="ef-flyout__item"
        :data-disabled="disabled ? '' : undefined"
        role="menuitem"
        tabindex="-1"
        :aria-label="ariaLabel"
        :aria-disabled="disabled ? 'true' : undefined"
        @click="onClick"
    >
        <slot />
    </button>
</template>

<style scoped>
.ef-flyout__item {
    display: inline-flex;
    min-width: 2.5rem;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    padding: 0 0.625rem;
    color: inherit;
    font: inherit;
    font-size: var(--text-sm);
    text-decoration: none;
    background: transparent;
    border: 0;
    border-radius: 0;
    cursor: default;
    user-select: none;
    transition: color var(--duration-fast) var(--ease-standard),
        background-color var(--duration-fast) var(--ease-standard);
}

.ef-flyout__item :deep(svg) {
    width: 1.25rem;
    height: 1.25rem;
    flex-shrink: 0;
}

.ef-flyout__item:hover,
.ef-flyout__item:focus-visible {
    color: var(--ef-ink);
    background-color: color-mix(in srgb, var(--ef-ink) 8%, transparent);
}

.ef-flyout__item:active:not([data-disabled]) {
    background-color: color-mix(in srgb, var(--ef-ink) 14%, transparent);
}

.ef-flyout__item:focus-visible {
    outline: 2px solid var(--ef-focus);
    outline-offset: -2px;
}

.ef-flyout__item[data-disabled] {
    color: var(--ef-ink-disabled);
    cursor: not-allowed;
}
</style>
