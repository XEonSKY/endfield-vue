<script setup lang="ts">
import { computed, inject, onBeforeUnmount } from "vue";
import { SIDE_RAIL_SUB_KEY } from "./types";

/**
 * 二级里的一项。对应 endfield-ui 的 SideRailSubItem。
 * @description 直接放在 SideRailSub 里；当前项加粗，引线在这一段换成粗条。
 * 收起侧轨时这一项是弹出菜单里的一个条目。
 */
const props = withDefaults(defineProps<{
    /** 当前所在的页面，输出 aria-current="page" */
    current?: boolean;
    /** 兼容别名：等同 current */
    active?: boolean;
    /** 禁用：按钮不可点，链接去掉地址 */
    disabled?: boolean;
    /** 传了就渲染成链接 */
    href?: string;
    target?: string;
    rel?: string;
}>(), {
    current: false,
    active: false,
    disabled: false,
    href: undefined,
    target: undefined,
    rel: undefined
});

const emit = defineEmits<{
    click: [event: MouseEvent];
}>();

const sub = inject(SIDE_RAIL_SUB_KEY, null);
const isCurrent = computed<boolean>(() => props.current || props.active);
const isLink = computed<boolean>(() => props.href !== undefined);
const inMenu = computed<boolean>(() => sub?.placement.value === "menu");

/* 把 current 交给父项：它据此显示当前的样子并自动展开 */
const flag = computed<boolean>(() => isCurrent.value);
if (sub) {
    sub.registerCurrent(flag);
    onBeforeUnmount(() => sub.unregisterCurrent(flag));
}

/**
 * 禁用时拦下跳转；正常时交给使用方，收起侧轨时顺带收起弹出的菜单。
 * @param event 原生点击事件
 */
function onClick(event: MouseEvent) {
    if (props.disabled) {
        event.preventDefault();
        return;
    }
    emit("click", event);
    if (inMenu.value) {
        sub?.close();
    }
}
</script>

<template>
    <li
        class="ef-side-rail-sub-item"
        :class="{ 'is-menu-item': inMenu }"
    >
        <component
            :is="isLink ? 'a' : 'button'"
            class="ef-side-rail-sub-item__link"
            :class="{ 'is-current': isCurrent, 'is-disabled': disabled }"
            :href="isLink ? (disabled ? undefined : href) : undefined"
            :target="isLink ? target : undefined"
            :rel="isLink ? rel : undefined"
            :role="isLink && disabled ? 'link' : undefined"
            :aria-disabled="disabled || undefined"
            :aria-current="isCurrent ? 'page' : undefined"
            :type="isLink ? undefined : 'button'"
            :disabled="isLink ? undefined : disabled"
            @click="onClick"
        >
            <span class="ef-side-rail-sub-item__label">
                <slot />
            </span>
            <span
                v-if="$slots.end"
                class="ef-side-rail-sub-item__end"
            >
                <slot name="end" />
            </span>
        </component>
    </li>
</template>

<style scoped>
.ef-side-rail-sub-item {
    list-style: none;
}

.ef-side-rail-sub-item__link {
    position: relative;
    display: flex;
    width: 100%;
    height: 2.5rem;
    align-items: center;
    padding: 0 1rem 0 3.5rem;
    color: var(--ef-ink-secondary);
    font-family: inherit;
    font-size: var(--text-sm);
    font-weight: 400;
    text-align: left;
    text-decoration: none;
    cursor: pointer;
    background: transparent;
    border: 0;
    gap: 0.75rem;
    transition: background-color var(--duration-fast) var(--ease-standard),
        color var(--duration-fast) var(--ease-standard);
}

.ef-side-rail-sub-item__link:hover:not(.is-disabled) {
    color: var(--ef-ink);
    background-color: var(--ef-surface-muted);
}

.ef-side-rail-sub-item__link:focus-visible {
    outline: 2px solid var(--ef-focus);
    outline-offset: -2px;
}

.ef-side-rail-sub-item__link.is-current {
    color: var(--ef-ink);
    font-weight: 700;
}

/* 引线在当前项这一段换成粗条：同样靠透明度切换 */
.ef-side-rail-sub-item__link::before {
    position: absolute;
    top: 0.5rem;
    bottom: 0.5rem;
    left: 31px;
    width: 3px;
    background-color: var(--ef-ink);
    content: "";
    opacity: 0;
    scale: 1 0.5;
    transition: opacity var(--duration-fast) var(--ease-standard),
        scale var(--duration-fast) var(--ease-exit);
}

.ef-side-rail-sub-item__link.is-current::before {
    opacity: 1;
    scale: 1;
}

.ef-side-rail-sub-item__link.is-disabled {
    color: var(--ef-ink-disabled);
    cursor: not-allowed;
}

.ef-side-rail-sub-item__label {
    min-width: 0;
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.ef-side-rail-sub-item__end {
    display: flex;
    flex-shrink: 0;
    align-items: center;
}

/* 弹出菜单里的条目：没有引线，左右留白按菜单走 */
.ef-side-rail-sub-item.is-menu-item .ef-side-rail-sub-item__link {
    height: 2.25rem;
    padding: 0 0.75rem;
}

.ef-side-rail-sub-item.is-menu-item .ef-side-rail-sub-item__link.is-current::before {
    top: 50%;
    bottom: auto;
    left: 0;
    width: 0.25rem;
    height: 1rem;
    transform: translateY(-50%);
}

/* 高对比模式下当前项的墨色粗条会被系统抹平：换成高亮色；禁用项写明灰 */
@media (forced-colors: active) {
    .ef-side-rail-sub-item__link.is-current::before {
        background-color: Highlight;
    }

    .ef-side-rail-sub-item__link.is-disabled {
        color: GrayText;
    }
}
</style>
