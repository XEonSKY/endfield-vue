<script setup lang="ts">
import { computed } from "vue";

/**
 * 纯图标按钮。对应 endfield-ui 的 IconButton。
 * @description 必须是原生 <button>，且必须由调用方提供 aria-label——
 * 图标本身对读屏隐藏，可访问名称只能来自这个属性。
 */
const props = withDefaults(defineProps<{
    /** 可访问名称，纯图标控件必填 */
    ariaLabel: string;
    /**
     * plain 方形浅灰底（默认）；floating 圆形白底 + 阴影；
     * accent 方形、悬停/激活变信号黄；inverse 方形、悬停/激活变墨底。
     */
    variant?: "plain" | "floating" | "accent" | "inverse";
    /** 32 / 40 / 48px */
    size?: "sm" | "md" | "lg";
    /** 开关类按钮的激活状态，同时输出 aria-pressed */
    pressed?: boolean;
    disabled?: boolean;
    /** 原生按钮类型 */
    type?: "button" | "submit" | "reset";
}>(), {
    variant: "plain",
    size: "md",
    pressed: undefined,
    disabled: false,
    type: "button"
});

const emit = defineEmits<{
    click: [event: MouseEvent];
}>();

const classes = computed(() => [
    `ef-icon-btn--${props.variant}`,
    `ef-icon-btn--${props.size}`,
    {
        "is-pressed": props.pressed === true,
        "is-disabled": props.disabled
    }
]);

/**
 * 点击转发。
 * @description 原生 disabled 已经拦截点击；这里再挡一次是为了
 * 用 aria-disabled 场景下的事件也能被阻止。
 * @param event 鼠标事件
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
    <button
        class="ef-icon-btn"
        :class="classes"
        :type="type"
        :disabled="disabled"
        :aria-label="ariaLabel"
        :aria-pressed="pressed"
        :data-variant="variant"
        :data-size="size"
        @click="onClick"
    >
        <span
            class="ef-icon-btn__icon"
            aria-hidden="true"
        >
            <slot />
        </span>
    </button>
</template>

<style scoped>
.ef-icon-btn {
    position: relative;
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    padding: 0;
    font-family: inherit;
    line-height: 1;
    cursor: pointer;
    border: 0;
    border-radius: var(--radius-sm);
    transition: background-color var(--duration-fast) var(--ease-standard),
        color var(--duration-fast) var(--ease-standard);
}

.ef-icon-btn:focus-visible {
    outline: 2px solid var(--ef-focus);
    outline-offset: 2px;
}

.ef-icon-btn--sm {
    width: 2rem;
    height: 2rem;
}

.ef-icon-btn--md {
    width: 2.5rem;
    height: 2.5rem;
}

.ef-icon-btn--lg {
    width: 3rem;
    height: 3rem;
}

/* 32px 小于触屏建议的最小点击区，用伪元素向外补到 40px */
.ef-icon-btn--sm::after {
    position: absolute;
    inset: -0.25rem;
    content: "";
}

.ef-icon-btn--floating {
    border-radius: 999px;
}

.ef-icon-btn__icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
}

.ef-icon-btn--sm :slotted(svg) {
    width: 1rem;
    height: 1rem;
}

.ef-icon-btn--md :slotted(svg) {
    width: 1.25rem;
    height: 1.25rem;
}

.ef-icon-btn--lg :slotted(svg) {
    width: 1.5rem;
    height: 1.5rem;
}

/* plain：方形浅灰底，工具栏与顶栏的默认外观 */
.ef-icon-btn--plain {
    color: var(--ef-ink-secondary);
    background-color: var(--ef-surface-sunken);
}

.ef-icon-btn--plain:hover:not(:disabled) {
    color: var(--ef-ink);
    background-color: var(--ef-surface-muted);
}

.ef-icon-btn--plain:active:not(:disabled),
.ef-icon-btn--plain.is-pressed {
    color: var(--ef-ink);
    background-color: var(--ef-line);
}

/* floating：圆形白底 + 环境阴影，压在图像与深色版块上；有意不随主题翻转 */
.ef-icon-btn--floating {
    color: var(--color-neutral-900);
    background-color: var(--color-neutral-50);
    box-shadow: var(--shadow-sm);
}

.ef-icon-btn--floating:hover:not(:disabled) {
    background-color: var(--color-neutral-200);
}

.ef-icon-btn--floating:active:not(:disabled),
.ef-icon-btn--floating.is-pressed {
    background-color: var(--color-neutral-300);
}

/* accent：悬停或激活时变信号黄 */
.ef-icon-btn--accent {
    color: var(--ef-ink-secondary);
    background-color: var(--ef-surface-sunken);
}

.ef-icon-btn--accent:hover:not(:disabled) {
    color: var(--ef-on-action);
    background-color: var(--ef-action);
}

.ef-icon-btn--accent:active:not(:disabled),
.ef-icon-btn--accent.is-pressed {
    color: var(--ef-on-action);
    background-color: var(--ef-action-pressed);
}

/* inverse：悬停或激活时变墨底 */
.ef-icon-btn--inverse {
    color: var(--ef-ink-secondary);
    background-color: var(--ef-surface-sunken);
}

.ef-icon-btn--inverse:hover:not(:disabled) {
    color: var(--ef-accent-ink-inverse);
    background-color: var(--ef-surface-inverse);
}

.ef-icon-btn--inverse:active:not(:disabled),
.ef-icon-btn--inverse.is-pressed {
    color: var(--ef-accent-ink-inverse);
    background-color: var(--ef-surface-inverse);
}

/* 禁用：floating 仍是浅灰底 + 阴影，其余退成禁用色 */
.ef-icon-btn.is-disabled {
    cursor: not-allowed;
    color: var(--ef-ink-disabled);
    background-color: var(--ef-surface-sunken);
    box-shadow: none;
}

.ef-icon-btn--floating.is-disabled {
    color: var(--color-neutral-400);
    background-color: var(--color-neutral-50);
    box-shadow: var(--shadow-sm);
}

@media (forced-colors: active) {
    .ef-icon-btn {
        border: 1px solid ButtonText;
    }

    .ef-icon-btn.is-pressed {
        color: HighlightText;
        background-color: Highlight;
        border-color: Highlight;
    }

    .ef-icon-btn.is-disabled {
        color: GrayText;
        border-color: GrayText;
    }

    .ef-icon-btn--sm::after {
        inset: -5px;
    }
}
</style>
