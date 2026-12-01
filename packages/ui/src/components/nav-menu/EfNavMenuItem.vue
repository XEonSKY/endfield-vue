<script setup lang="ts">
import { computed, inject } from "vue";
import { ArrowRight } from "../../icons";
import { NAV_MENU_CLOSE_KEY } from "./types";

/**
 * 全屏菜单里的一个栏目。对应 endfield-ui 的 NavMenuItem。
 * @description 图标后面跟一条竖向分隔线；当前项是信号黄底、加粗、左缘一条墨色竖条，
 * 不只靠颜色区分。点击后默认收起整块菜单。
 */
const props = withDefaults(defineProps<{
    /** 当前所在的栏目，输出 aria-current="page" */
    current?: boolean;
    /** 禁用：按钮不可点，链接去掉地址 */
    disabled?: boolean;
    /** 点了之后是否关掉菜单，默认关 */
    closeOnClick?: boolean;
    /** 传了就渲染成链接 */
    href?: string;
    target?: string;
    rel?: string;
}>(), {
    current: false,
    disabled: false,
    closeOnClick: true,
    href: undefined,
    target: undefined,
    rel: undefined
});

const emit = defineEmits<{
    click: [event: MouseEvent];
}>();

const close = inject(NAV_MENU_CLOSE_KEY, () => {});
const isLink = computed<boolean>(() => props.href !== undefined);

/**
 * 禁用时拦下跳转；正常时交给使用方，再按需收起菜单。
 * @param event 原生点击事件
 */
function onClick(event: MouseEvent) {
    if (props.disabled) {
        event.preventDefault();
        return;
    }
    emit("click", event);
    if (props.closeOnClick && !event.defaultPrevented) {
        close();
    }
}
</script>

<template>
    <li class="ef-nav-menu__item">
        <component
            :is="isLink ? 'a' : 'button'"
            class="ef-nav-menu__link"
            :class="{ 'is-current': current, 'is-disabled': disabled }"
            :href="isLink ? (disabled ? undefined : href) : undefined"
            :target="isLink ? target : undefined"
            :rel="isLink ? rel : undefined"
            :role="isLink && disabled ? 'link' : undefined"
            :aria-disabled="disabled || undefined"
            :aria-current="current ? 'page' : undefined"
            :type="isLink ? undefined : 'button'"
            :disabled="isLink ? undefined : disabled"
            @click="onClick"
        >
            <span
                v-if="$slots.icon"
                class="ef-nav-menu__icon"
                aria-hidden="true"
            >
                <slot name="icon" />
            </span>
            <span
                v-if="$slots.icon"
                class="ef-nav-menu__divider"
                aria-hidden="true"
            />
            <span class="ef-nav-menu__label">
                <slot />
            </span>
            <ArrowRight
                class="ef-nav-menu__arrow"
                :size="16"
                aria-hidden="true"
            />
        </component>
    </li>
</template>

<style scoped>
.ef-nav-menu__item {
    /* 逐条从左滑入：第一项等整层淡入过半，之后每项晚 50ms，第六项起一起到 */
    animation: ef-nav-menu-item-in var(--duration-base) var(--ease-exit) both;
    animation-delay: 100ms;
}

.ef-nav-menu__item:nth-child(2) {
    animation-delay: 150ms;
}

.ef-nav-menu__item:nth-child(3) {
    animation-delay: 200ms;
}

.ef-nav-menu__item:nth-child(4) {
    animation-delay: 250ms;
}

.ef-nav-menu__item:nth-child(5) {
    animation-delay: 300ms;
}

.ef-nav-menu__item:nth-child(n + 6) {
    animation-delay: 350ms;
}

@keyframes ef-nav-menu-item-in {
    from {
        opacity: 0;
        transform: translateX(calc(var(--motion-shift-lg) * -1));
    }
}

.ef-nav-menu__link {
    position: relative;
    display: flex;
    width: 100%;
    height: 3.5rem;
    align-items: center;
    padding: 0 1rem;
    color: var(--ef-ink);
    font-family: inherit;
    font-size: var(--text-base);
    font-weight: 500;
    text-align: left;
    text-decoration: none;
    cursor: pointer;
    background-color: var(--ef-surface-sunken);
    border: 0;
    gap: 0.75rem;
    transition: background-color var(--duration-fast) var(--ease-standard),
        color var(--duration-fast) var(--ease-standard);
}

.ef-nav-menu__link:hover:not(.is-disabled):not(.is-current) {
    background-color: var(--ef-surface-muted);
}

.ef-nav-menu__link:active:not(.is-disabled):not(.is-current) {
    background-color: var(--ef-line);
}

.ef-nav-menu__link:focus-visible {
    outline: 2px solid var(--ef-focus);
    outline-offset: -4px;
}

.ef-nav-menu__link.is-current {
    color: var(--ef-on-action);
    font-weight: 700;
    background-color: var(--ef-action);
}

/* 黄和旁边的浅灰明度接近，另加左缘一条竖条，不只靠颜色 */
.ef-nav-menu__link.is-current::before {
    position: absolute;
    top: 0;
    bottom: 0;
    left: 0;
    width: 0.25rem;
    background-color: var(--ef-on-action);
    content: "";
}

/* 普通焦点色在暗色主题下也是黄的，压在黄底上看不见 */
.ef-nav-menu__link.is-current:focus-visible {
    outline: 2px solid var(--ef-on-action);
    outline-offset: -4px;
}

.ef-nav-menu__link.is-disabled {
    color: var(--ef-ink-disabled);
    cursor: not-allowed;
    background-color: var(--ef-surface-sunken);
}

.ef-nav-menu__icon {
    display: flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    width: 1.5rem;
    height: 1.5rem;
    color: var(--ef-ink-secondary);
    transition: color var(--duration-fast) var(--ease-standard);
}

.ef-nav-menu__icon :deep(svg) {
    width: 1.25rem;
    height: 1.25rem;
}

.ef-nav-menu__link.is-current .ef-nav-menu__icon {
    color: var(--ef-on-action);
}

.ef-nav-menu__divider {
    flex-shrink: 0;
    width: 1px;
    height: 1.25rem;
    background-color: var(--ef-line-strong);
    transition: background-color var(--duration-fast) var(--ease-standard);
}

.ef-nav-menu__link.is-current .ef-nav-menu__divider {
    background-color: var(--ef-on-action);
}

.ef-nav-menu__label {
    min-width: 0;
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

/* 悬停时箭头往去向挪 2px；当前项不挪，它已经在那一页了 */
.ef-nav-menu__arrow {
    flex-shrink: 0;
    color: var(--ef-ink-secondary);
    transition: translate var(--duration-fast) var(--ease-standard),
        color var(--duration-fast) var(--ease-standard);
}

.ef-nav-menu__link:hover:not(.is-disabled):not(.is-current) .ef-nav-menu__arrow {
    translate: 2px 0;
}

.ef-nav-menu__link.is-current .ef-nav-menu__arrow {
    color: var(--ef-on-action);
}

.ef-nav-menu__link.is-disabled .ef-nav-menu__icon,
.ef-nav-menu__link.is-disabled .ef-nav-menu__arrow {
    color: var(--ef-ink-disabled);
}
</style>
