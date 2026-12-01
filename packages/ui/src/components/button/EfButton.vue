<script setup lang="ts">
import { computed, useSlots } from "vue";
import { ArrowCorner, ChevronLeft } from "../../icons";
import EfSpinner from "../spinner/EfSpinner.vue";

/**
 * 按钮。对应 endfield-ui 的 Button。
 * @description 六种变体：control 深灰底（默认）、action 信号黄、light 浅灰点阵、
 * back 斜纹返回、text 下划线、danger 危险。可通过 href 渲染成链接。
 */
const props = withDefaults(defineProps<{
    /** control | action | light | back | text | danger */
    variant?: "control" | "action" | "light" | "back" | "text" | "danger";
    /** 三档：32 / 40 / 56px 高 */
    size?: "sm" | "md" | "lg";
    /** 提交中：显示旋转指示，尺寸不变，不响应点击 */
    loading?: boolean;
    /** 提交中显示的文字；传了之后按两段文字里较宽的一段定宽 */
    loadingText?: string;
    /** 撑满容器宽度 */
    block?: boolean;
    disabled?: boolean;
    /** 传了渲染成 <a>；禁用时去掉地址 */
    href?: string;
    /** 原生按钮类型 */
    type?: "button" | "submit" | "reset";
}>(), {
    variant: "control",
    size: "md",
    loading: false,
    loadingText: undefined,
    block: false,
    disabled: false,
    href: undefined,
    type: "button"
});

const emit = defineEmits<{
    click: [event: MouseEvent];
}>();

const slots = useSlots() as Record<string, (() => unknown) | undefined>;
const hasStart = computed<boolean>(() => Boolean(slots["icon-start"]));
const hasEnd = computed<boolean>(() => Boolean(slots["icon-end"]));
const inert = computed(() => props.disabled || props.loading);
const isText = computed(() => props.variant === "text");
const inlineIcon = computed(() => (props.size === "lg" ? 20 : props.size === "sm" ? 14 : 16));
/** back 没给图标时用默认左箭头，它也算一个起始图标，要和文字之间画竖线 */
const hasDefaultStart = computed<boolean>(() => props.variant === "back" && !hasStart.value);
const showStart = computed<boolean>(() => hasStart.value || hasDefaultStart.value);
/** 加载中：有起始图标时旋转方块换掉图标（action 的方块在分隔线右侧，text 的在末尾） */
const spinnerInStart = computed<boolean>(
    () => props.loading && showStart.value && !isText.value && props.variant !== "action"
);

const classes = computed(() => [
    `ef-btn--${props.variant}`,
    `ef-btn--${props.size}`,
    {
        "ef-btn--block": props.block,
        "ef-btn--loading": props.loading,
        "ef-btn--disabled": props.disabled,
        "ef-btn--text": isText.value
    }
]);

function onClick(event: MouseEvent) {
    if (inert.value) {
        event.preventDefault();
        return;
    }
    emit("click", event);
}
</script>

<template>
    <component
        :is="href ? 'a' : 'button'"
        class="ef-btn ef-focus-ring"
        :class="classes"
        :href="href ? (inert ? undefined : href) : undefined"
        :type="href ? undefined : type"
        :disabled="href ? undefined : disabled"
        :role="href && inert ? 'link' : undefined"
        :aria-disabled="inert || undefined"
        :aria-busy="loading || undefined"
        :data-variant="variant"
        :data-size="size"
        :data-loading="loading ? '' : undefined"
        @click="onClick"
    >
        <!-- 无图标时，加载中的旋转方块放在左侧留白的正中 -->
        <span
            v-if="loading && !showStart && !isText && variant !== 'action'"
            class="ef-btn__spinner ef-btn__spinner--plain"
            aria-hidden="true"
        >
            <EfSpinner :label="null" />
        </span>

        <span
            v-if="showStart"
            class="ef-btn__icon"
            :class="{ 'ef-btn__icon--spinner': spinnerInStart }"
        >
            <EfSpinner
                v-if="spinnerInStart"
                :label="null"
            />
            <slot
                v-else-if="hasStart"
                name="icon-start"
            />
            <ChevronLeft
                v-else
                :size="inlineIcon"
                aria-hidden="true"
            />
        </span>
        <span
            v-if="showStart && !isText"
            class="ef-btn__divider"
            aria-hidden="true"
        />

        <span class="ef-btn__label">
            <span
                v-if="loadingText !== undefined"
                class="ef-btn__stack"
            >
                <span
                    :class="{ 'is-hidden': loading }"
                    :aria-hidden="loading || undefined"
                >
                    <slot />
                </span>
                <span
                    :class="{ 'is-hidden': !loading }"
                    :aria-hidden="!loading || undefined"
                >{{ loadingText }}</span>
            </span>
            <slot v-else />
        </span>

        <span
            v-if="hasEnd"
            class="ef-btn__icon"
        >
            <slot name="icon-end" />
        </span>
        <template v-else-if="isText">
            <span
                v-if="loading"
                class="ef-btn__icon ef-btn__icon--spinner"
                aria-hidden="true"
            >
                <EfSpinner :label="null" />
            </span>
            <ArrowCorner
                v-else
                class="ef-btn__end-arrow"
                :size="inlineIcon"
                aria-hidden="true"
            />
        </template>

        <template v-if="variant === 'action'">
            <span
                class="ef-btn__action-divider"
                aria-hidden="true"
            />
            <span
                v-if="loading"
                class="ef-btn__spinner ef-btn__spinner--action"
                aria-hidden="true"
            >
                <EfSpinner :label="null" />
            </span>
        </template>
    </component>
</template>

<style scoped>
.ef-btn {
    position: relative;
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    font-family: inherit;
    font-weight: 500;
    line-height: 1;
    white-space: nowrap;
    user-select: none;
    cursor: pointer;
    border: 0;
    border-radius: var(--radius-sm);
    text-decoration: none;
    transition: background-color var(--duration-fast) var(--ease-standard),
        color var(--duration-fast) var(--ease-standard),
        transform calc(var(--duration-fast) / 2) var(--ease-standard);
}

.ef-btn:active:not(.ef-btn--disabled) {
    transform: translateY(1px);
}

.ef-btn:focus-visible {
    outline: 2px solid var(--ef-focus);
    outline-offset: 2px;
}

/* 三档尺寸 */
.ef-btn--sm {
    height: 2rem;
    gap: 0.375rem;
    font-size: var(--text-sm);
}

.ef-btn--md {
    height: 2.5rem;
    gap: 0.5rem;
    font-size: var(--text-base);
}

.ef-btn--lg {
    height: 3.5rem;
    gap: 0.625rem;
    font-size: var(--text-lg);
}

/* 没有记号的三种：左右留白对称 */
.ef-btn--control.ef-btn--sm,
.ef-btn--light.ef-btn--sm,
.ef-btn--danger.ef-btn--sm {
    min-width: 4rem;
    padding: 0 1rem;
}

.ef-btn--control.ef-btn--md,
.ef-btn--light.ef-btn--md,
.ef-btn--danger.ef-btn--md {
    min-width: 6rem;
    padding: 0 1.5rem;
}

.ef-btn--control.ef-btn--lg,
.ef-btn--light.ef-btn--lg,
.ef-btn--danger.ef-btn--lg {
    min-width: 10rem;
    padding: 0 2rem;
}

/* action：文字在分隔线左侧居中，右侧留窄条 */
.ef-btn--action.ef-btn--sm {
    min-width: 4rem;
    padding-left: 1rem;
    padding-right: 2rem;
}

.ef-btn--action.ef-btn--md {
    min-width: 6rem;
    padding-left: 1.5rem;
    padding-right: 2.75rem;
}

.ef-btn--action.ef-btn--lg {
    min-width: 10rem;
    padding-left: 2rem;
    padding-right: 3.75rem;
}

/* back：左箭头 + 斜纹 */
.ef-btn--back.ef-btn--sm {
    min-width: 4rem;
    padding: 0 0.875rem;
}

.ef-btn--back.ef-btn--md {
    min-width: 6rem;
    padding: 0 1.25rem;
}

.ef-btn--back.ef-btn--lg {
    min-width: 10rem;
    padding: 0 1.75rem;
}

/* 变体配色 */
.ef-btn--control {
    color: var(--ef-on-button);
    background-color: var(--ef-button);
    box-shadow: var(--shadow-xs);
}

.ef-btn--control:hover:not(.ef-btn--disabled) {
    color: var(--color-white);
    background-color: var(--ef-button-hover);
}

.ef-btn--control:active:not(.ef-btn--disabled) {
    color: var(--color-white);
    background-color: var(--ef-button-pressed);
}

.ef-btn--action {
    color: var(--ef-on-action);
    background-color: var(--ef-action);
    box-shadow: var(--shadow-md);
}

.ef-btn--action:active:not(.ef-btn--disabled) {
    background-color: var(--ef-action-pressed);
}

.ef-btn--danger {
    color: var(--color-white);
    background-color: var(--color-alert-fill);
    box-shadow: var(--shadow-xs);
}

.ef-btn--danger:hover:not(.ef-btn--disabled) {
    background-color: var(--color-alert-fill-hover);
}

.ef-btn--danger:active:not(.ef-btn--disabled) {
    background-color: var(--color-alert-fill-pressed);
}

/* light 有意不随主题翻转：本来就是给深色底用的 */
.ef-btn--light {
    color: var(--color-neutral-900);
    background-color: var(--color-neutral-100);
    box-shadow: var(--shadow-xs);
    background-image: radial-gradient(
        circle,
        var(--dot-color, color-mix(in srgb, var(--color-neutral-900) 8%, transparent)) var(--dot-size, 0.5px),
        transparent calc(var(--dot-size, 0.5px) + 0.5px)
    );
    background-size: var(--dot-gap, 4px) var(--dot-gap, 4px);
}

.ef-btn--light:hover:not(.ef-btn--disabled) {
    background-color: var(--color-neutral-50);
}

.ef-btn--light:active:not(.ef-btn--disabled) {
    background-color: var(--color-neutral-200);
}

.ef-btn--back {
    color: var(--color-white);
    background-color: var(--ef-control);
    box-shadow: var(--shadow-xs);
    background-image: repeating-linear-gradient(
        -45deg,
        var(--color-neutral-700) 0 1.5px,
        transparent 0 calc(var(--hatch-size) * 0.7071)
    );
}

.ef-btn--back:hover:not(.ef-btn--disabled) {
    background-color: var(--color-neutral-600);
}

.ef-btn--back:active:not(.ef-btn--disabled) {
    background-color: var(--ef-control-pressed);
}

/* text：无底、下划线、斜箭头 */
.ef-btn--text {
    height: auto;
    padding: 0.25rem 0;
    color: var(--ef-ink);
    background: transparent;
    border-bottom: 1px solid currentColor;
    border-radius: 0;
}

.ef-btn--text:active:not(.ef-btn--disabled) {
    color: var(--ef-ink-secondary);
}

.ef-btn--disabled {
    cursor: not-allowed;
}

.ef-btn--disabled:not(.ef-btn--text) {
    color: var(--ef-on-disabled);
    background-color: var(--ef-disabled);
    background-image: none;
    box-shadow: none;
}

.ef-btn--text.ef-btn--disabled {
    color: var(--ef-ink-disabled);
}

.ef-btn--loading {
    pointer-events: none;
}

.ef-btn--block {
    display: flex;
    width: 100%;
}

/* 内部部件 */
.ef-btn__icon,
.ef-btn__end-arrow {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
}

/* text 变体的末尾箭头：悬停时轻轻斜着走半格 */
.ef-btn__end-arrow {
    transition: transform var(--duration-base) var(--ease-standard);
}

.ef-btn--text:hover:not(.ef-btn--disabled) .ef-btn__end-arrow {
    transform: translate(0.125rem, 0.125rem);
}

/* 换掉起始图标的那颗方块：占住图标的格子，方块本身固定 8px */
.ef-btn__icon--spinner :deep(.ef-spinner) {
    width: 0.5rem;
    height: 0.5rem;
}

.ef-btn--sm .ef-btn__icon--spinner {
    width: 0.875rem;
    height: 0.875rem;
}

.ef-btn--md .ef-btn__icon--spinner {
    width: 1rem;
    height: 1rem;
}

.ef-btn--lg .ef-btn__icon--spinner {
    width: 1.25rem;
    height: 1.25rem;
}

.ef-btn__divider {
    flex-shrink: 0;
    width: 1px;
    background-color: currentColor;
    opacity: 0.3;
}

.ef-btn--sm .ef-btn__divider {
    height: 0.75rem;
}

.ef-btn--md .ef-btn__divider {
    height: 0.875rem;
}

.ef-btn--lg .ef-btn__divider {
    height: 1rem;
}

.ef-btn__label {
    display: inline-flex;
    align-items: center;
}

.ef-btn__stack {
    display: grid;
    justify-items: center;
}

.ef-btn__stack > span {
    grid-column: 1;
    grid-row: 1;
}

.ef-btn__stack > .is-hidden {
    visibility: hidden;
}

.ef-btn__spinner {
    pointer-events: none;
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
}

.ef-btn__spinner > * {
    display: block;
}

/* 旋转方块跟随按钮的档位缩放，不能沿用 EfSpinner 的默认 16px */
.ef-btn__spinner :deep(.ef-spinner) {
    width: 100%;
    height: 100%;
}

/* 没有起始图标时，方块缩在左侧留白里：尺寸比图标那一档小 */
.ef-btn--sm .ef-btn__spinner--plain {
    left: 5px;
    width: 0.375rem;
    height: 0.375rem;
}

.ef-btn--md .ef-btn__spinner--plain {
    left: 0.5rem;
    width: 0.5rem;
    height: 0.5rem;
}

.ef-btn--lg .ef-btn__spinner--plain {
    left: 11px;
    width: 0.625rem;
    height: 0.625rem;
}

/* action 的方块在分隔线右侧的窄条里 */
.ef-btn--sm .ef-btn__spinner--action {
    right: 3px;
    width: 0.5rem;
    height: 0.5rem;
}

.ef-btn--md .ef-btn__spinner--action {
    right: 5px;
    width: 0.5rem;
    height: 0.5rem;
}

.ef-btn--lg .ef-btn__spinner--action {
    right: 0.375rem;
    width: 0.75rem;
    height: 0.75rem;
}

/* 高对比模式：底色被系统换成页面色，带底色的变体要靠一圈线保住边界；
   细分隔线、分隔条、旋转方块改用按钮的字色，禁用时统一灰字色 */
@media (forced-colors: active) {
    .ef-btn:not(.ef-btn--text) {
        border: 1px solid ButtonText;
    }

    .ef-btn--disabled {
        color: GrayText;
    }

    .ef-btn--disabled:not(.ef-btn--text) {
        border-color: GrayText;
    }

    .ef-btn__divider,
    .ef-btn__action-divider {
        opacity: 1;
        background-color: ButtonText;
    }

    .ef-btn--disabled .ef-btn__divider,
    .ef-btn--disabled .ef-btn__action-divider {
        background-color: GrayText;
    }

    .ef-btn__icon--spinner :deep(.ef-spinner__square),
    .ef-btn__spinner :deep(.ef-spinner__square) {
        background-color: ButtonText;
    }

    .ef-btn--disabled .ef-btn__icon--spinner :deep(.ef-spinner__square),
    .ef-btn--disabled .ef-btn__spinner :deep(.ef-spinner__square) {
        background-color: GrayText;
    }
}

/* action 右侧的分隔线 */
.ef-btn__action-divider {
    pointer-events: none;
    position: absolute;
    top: 17.5%;
    height: 65%;
    background-color: color-mix(in srgb, var(--ef-on-action) 10%, transparent);
    transition: background-color var(--duration-fast) var(--ease-standard);
}

.ef-btn--sm .ef-btn__action-divider {
    right: 0.875rem;
    width: 2px;
}

.ef-btn--md .ef-btn__action-divider {
    right: 1.125rem;
    width: 3px;
}

.ef-btn--lg .ef-btn__action-divider {
    right: 1.5rem;
    width: 3px;
}

.ef-btn--action:hover:not(.ef-btn--disabled) .ef-btn__action-divider {
    background-color: color-mix(in srgb, var(--ef-on-action) 15%, transparent);
}

.ef-btn--action:active:not(.ef-btn--disabled) .ef-btn__action-divider {
    background-color: color-mix(in srgb, var(--ef-on-action) 20%, transparent);
}

.ef-btn--disabled .ef-btn__action-divider {
    background-color: color-mix(in srgb, var(--ef-on-disabled) 20%, transparent);
}
</style>
