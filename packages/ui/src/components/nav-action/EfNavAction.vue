<script setup lang="ts">
import { computed, inject } from "vue";
import { TriangleRight } from "../../icons";
import { NAV_ACTION_LAYOUT_KEY, type NavActionLayout } from "./types";

/**
 * 主行动块。对应 endfield-ui 的 NavAction。
 * @description 反转配色的一整块，悬停时变成信号黄；侧轨、顶栏、全屏菜单的底部放的都是它。
 * 一个界面里只放一个，指向产品最主要的那个去处。
 */
const props = withDefaults(defineProps<{
    /** 摆法；不传时沿用外层容器给的值，再退回 inline */
    layout?: NavActionLayout;
    /** 传了就渲染成链接 */
    href?: string;
    /** 链接的 target */
    target?: string;
    /** 链接的 rel */
    rel?: string;
    /** 禁用：按钮不可点，链接去掉地址但仍读出"不可用" */
    disabled?: boolean;
    /** 原生按钮类型 */
    type?: "button" | "submit" | "reset";
}>(), {
    layout: undefined,
    href: undefined,
    target: undefined,
    rel: undefined,
    disabled: false,
    type: "button"
});

const emit = defineEmits<{
    click: [event: MouseEvent];
}>();

/** 外层没给上下文时 inject 拿到 null */
const inherited = inject(NAV_ACTION_LAYOUT_KEY, null);

const resolvedLayout = computed<NavActionLayout>(() => props.layout ?? inherited?.value ?? "inline");
const isLink = computed<boolean>(() => props.href !== undefined);
const stacked = computed<boolean>(() => resolvedLayout.value === "stacked");

const classes = computed(() => [
    `ef-nav-action--${resolvedLayout.value}`,
    { "is-disabled": props.disabled }
]);

/**
 * 禁用时拦下默认行为；正常时只把事件交给使用方。
 * @param event 原生点击事件
 */
function onClick(event: MouseEvent) {
    if (props.disabled) {
        event.preventDefault();
        return;
    }
    emit("click", event);
}
</script>

<template>
    <component
        :is="isLink ? 'a' : 'button'"
        class="ef-nav-action ef-focus-ring"
        :class="classes"
        :href="isLink ? (disabled ? undefined : href) : undefined"
        :target="isLink ? target : undefined"
        :rel="isLink ? rel : undefined"
        :role="isLink && disabled ? 'link' : undefined"
        :aria-disabled="disabled || undefined"
        :type="isLink ? undefined : type"
        :disabled="isLink ? undefined : disabled"
        :data-layout="resolvedLayout"
        @click="onClick"
    >
        <span
            class="ef-nav-action__icon"
            aria-hidden="true"
        >
            <slot name="icon">
                <TriangleRight />
            </slot>
        </span>
        <span
            class="ef-nav-action__divider"
            aria-hidden="true"
        />
        <span
            class="ef-nav-action__label"
            :class="{ 'is-vertical': stacked }"
        >
            <slot />
        </span>
    </component>
</template>

<style scoped>
.ef-nav-action {
    flex-shrink: 0;
    color: var(--ef-ink-inverse);
    font-weight: 500;
    white-space: nowrap;
    text-decoration: none;
    user-select: none;
    cursor: pointer;
    background-color: var(--ef-surface-inverse);
    border: 0;
    border-radius: var(--radius-sm);
    transition: background-color var(--duration-fast) var(--ease-standard),
        color var(--duration-fast) var(--ease-standard),
        transform var(--duration-instant) var(--ease-standard);
}

.ef-nav-action:hover:not(.is-disabled) {
    color: var(--ef-on-action);
    background-color: var(--ef-action);
}

/* 按压：整块下沉 1px，只是视觉位移，不改变它在栏里占的位置 */
.ef-nav-action:active:not(.is-disabled) {
    color: var(--ef-on-action);
    background-color: var(--ef-action-pressed);
    transform: translateY(1px);
}

.ef-nav-action:focus-visible {
    outline: 2px solid var(--ef-focus);
    outline-offset: 2px;
}

/* inline：顶栏里的 40px 横块 */
.ef-nav-action--inline {
    display: inline-flex;
    align-items: center;
    height: 2.5rem;
    padding: 0 1rem;
    font-size: var(--text-sm);
    gap: 0.625rem;
}

/* block：展开的侧轨与全屏菜单底部的 48px 通宽条 */
.ef-nav-action--block {
    display: flex;
    align-items: center;
    width: 100%;
    height: 3rem;
    padding: 0 1rem;
    font-size: var(--text-base);
    gap: 0.75rem;
}

/* stacked：收起的侧轨里 48px 宽、文字竖排 */
.ef-nav-action--stacked {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    width: 3rem;
    min-height: 6rem;
    padding: 0.75rem 0;
    font-size: var(--text-sm);
    gap: 0.5rem;
}

.ef-nav-action.is-disabled {
    color: var(--ef-on-disabled);
    cursor: not-allowed;
    background-color: var(--ef-disabled);
}

.ef-nav-action__icon {
    display: flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
}

.ef-nav-action__icon :deep(svg) {
    width: 0.75rem;
    height: 0.75rem;
}

.ef-nav-action__divider {
    flex-shrink: 0;
    width: 1px;
    height: 1rem;
    background-color: currentColor;
    opacity: 0.3;
}

.ef-nav-action--stacked .ef-nav-action__divider {
    width: 1rem;
    height: 1px;
}

.ef-nav-action__label {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
}

.ef-nav-action__label.is-vertical {
    letter-spacing: var(--tracking-label);
    writing-mode: vertical-rl;
}
</style>
