<script setup lang="ts">
import { computed } from "vue";
import { useMenuContext } from "./menu";

/**
 * 菜单里的一个操作。对应 endfield-ui 的 DropdownMenuItem。
 * @description 传 href 就是链接项（默认点了不关菜单，让浏览器自己跳转）；
 * 操作项默认点了关闭并把焦点还给触发按钮。危险项用 tone="danger"。
 */
const props = withDefaults(defineProps<{
    /** neutral | danger，后者是删除一类的操作 */
    tone?: "neutral" | "danger";
    disabled?: boolean;
    /** 点了之后是否关掉菜单；操作项默认关，链接项默认不关 */
    closeOnClick?: boolean;
    /** 传了就渲染成 <a> */
    href?: string;
    target?: string;
    rel?: string;
}>(), {
    tone: "neutral",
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
const variant = computed(() => menu?.variant.value ?? "plain");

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
        class="ef-menu__item"
        :data-tone="tone"
        :data-variant="variant"
        :data-disabled="disabled ? '' : undefined"
        :href="href"
        :target="target"
        :rel="rel"
        role="menuitem"
        tabindex="-1"
        :aria-disabled="disabled ? 'true' : undefined"
        @click="onClick"
    >
        <span
            v-if="$slots['icon-start']"
            class="ef-menu__icon"
            aria-hidden="true"
        >
            <slot name="icon-start" />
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
    </a>
    <button
        v-else
        type="button"
        class="ef-menu__item"
        :data-tone="tone"
        :data-variant="variant"
        :data-disabled="disabled ? '' : undefined"
        role="menuitem"
        tabindex="-1"
        :aria-disabled="disabled ? 'true' : undefined"
        @click="onClick"
    >
        <span
            v-if="$slots['icon-start']"
            class="ef-menu__icon"
            aria-hidden="true"
        >
            <slot name="icon-start" />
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
    text-decoration: none;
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

/* 按下时底色再深一档：菜单行没有别的按压反馈可用 */
.ef-menu__item:active:not([data-disabled]) {
    background-color: color-mix(in srgb, var(--ef-ink) 9%, transparent);
}

.ef-menu__item:focus-visible {
    outline: 2px solid var(--ef-focus);
    outline-offset: -2px;
}

.ef-menu__item[data-tone="danger"] {
    color: var(--ef-danger);
}

.ef-menu__item[data-disabled] {
    color: var(--ef-ink-disabled);
    background-color: transparent;
    cursor: not-allowed;
}

.ef-menu__icon {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
}

.ef-menu__icon :deep(svg) {
    width: 1rem;
    height: 1rem;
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
