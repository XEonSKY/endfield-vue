<script setup lang="ts">
import { computed } from "vue";
import { Close } from "../../icons";

/**
 * 标签。对应 endfield-ui 的 Tag。
 * @description 直角小签，用来放归档性的、不变的信息：媒体类型、活动分类、
 * 日期、名值对。可关闭时在右侧补一个原生按钮，键盘与读屏都能操作。
 */
const props = withDefaults(defineProps<{
    /** solid | outline | inverse | muted | accent | gain */
    variant?: "solid" | "outline" | "inverse" | "muted" | "accent" | "gain";
    /** sm 20px / md 28px 高 */
    size?: "sm" | "md";
    /** 等宽数字，用于日期与编号 */
    numeric?: boolean;
    /** 左上角加一个小红角，标出一组里需要留意的那个 */
    marked?: boolean;
    /** 显示移除按钮 */
    closable?: boolean;
    /** 移除按钮的可访问名称 */
    closeLabel?: string;
}>(), {
    variant: "solid",
    size: "md",
    numeric: false,
    marked: false,
    closable: false,
    closeLabel: "移除"
});

const emit = defineEmits<{
    close: [event: MouseEvent];
}>();

const iconSize = computed(() => (props.size === "sm" ? 10 : 12));

const classes = computed(() => [
    `ef-tag--${props.variant}`,
    `ef-tag--${props.size}`,
    {
        "is-numeric": props.numeric,
        "is-marked": props.marked,
        "is-closable": props.closable
    }
]);

/**
 * 移除。
 * @description 阻止冒泡，避免点关闭时顺带触发外层卡片的点击；
 * 是否真的移除由调用方决定，组件只负责发出事件。
 * @param event 鼠标事件
 */
function onClose(event: MouseEvent) {
    event.stopPropagation();
    emit("close", event);
}
</script>

<template>
    <span
        class="ef-tag"
        :class="classes"
        :data-variant="variant"
        :data-marked="marked ? '' : undefined"
    >
        <span class="ef-tag__label">
            <slot />
        </span>
        <button
            v-if="closable"
            type="button"
            class="ef-tag__close ef-focus-ring"
            :aria-label="closeLabel"
            @click="onClose"
        >
            <Close
                :size="iconSize"
                aria-hidden="true"
            />
        </button>
    </span>
</template>

<style scoped>
.ef-tag {
    position: relative;
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    font-weight: 500;
    line-height: 1;
    white-space: nowrap;
}

.ef-tag--sm {
    height: 1.25rem;
    padding: 0 0.375rem;
    font-size: var(--text-xs);
}

.ef-tag--md {
    height: 1.75rem;
    padding: 0 0.625rem;
    font-size: var(--text-sm);
}

.ef-tag--sm.is-closable {
    padding-right: 0.125rem;
}

.ef-tag--md.is-closable {
    padding-right: 0.25rem;
}

/* 变体配色 */
.ef-tag--solid {
    color: var(--ef-on-control);
    background-color: var(--ef-control);
    border-radius: var(--radius-xs);
}

.ef-tag--outline {
    color: var(--ef-ink);
    background-color: var(--ef-surface);
    border: 1px solid var(--ef-line-strong);
}

.ef-tag--inverse {
    color: var(--ef-ink-inverse);
    background-color: var(--ef-surface-inverse);
}

.ef-tag--muted {
    color: var(--ef-ink);
    background-color: var(--ef-surface-sunken);
}

.ef-tag--accent {
    color: var(--ef-on-action);
    background-color: var(--ef-action);
}

/* 有意不随主题翻转：增益色按"填充 + 墨字"取的角色色 */
.ef-tag--gain {
    color: var(--color-neutral-900);
    background-color: var(--color-gain);
}

/* 数字：等宽、加粗，日期与编号对齐 */
.ef-tag.is-numeric {
    font-family: var(--font-tech);
    font-weight: 700;
    font-variant-numeric: tabular-nums;
}

/* 小红角：左上角一个直角三角形 */
.ef-tag.is-marked::before {
    position: absolute;
    top: 0;
    left: 0;
    width: 0.375rem;
    height: 0.375rem;
    content: "";
    background-color: var(--color-alert);
    clip-path: polygon(0 0, 100% 0, 0 100%);
}

.ef-tag__label {
    display: inline-flex;
    align-items: center;
    min-width: 0;
}

.ef-tag__close {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    width: 1rem;
    height: 1rem;
    padding: 0;
    margin-left: 0.25rem;
    color: inherit;
    cursor: pointer;
    background: transparent;
    border: 0;
    border-radius: var(--radius-xs);
    transition: background-color var(--duration-fast) var(--ease-standard);
}

.ef-tag--sm .ef-tag__close {
    width: 0.875rem;
    height: 0.875rem;
}

.ef-tag__close:hover {
    background-color: color-mix(in srgb, currentColor 18%, transparent);
}

.ef-tag__close:focus-visible {
    outline: 2px solid var(--ef-focus);
    outline-offset: 1px;
}

/* 高对比模式下各变体的底都被系统换成画布色：补一圈线，标出的角改用高亮色 */
@media (forced-colors: active) {
    .ef-tag {
        border: 1px solid CanvasText;
    }

    .ef-tag.is-marked::before {
        background-color: Highlight;
    }

    .ef-tag__close:hover {
        outline: 1px solid CanvasText;
        outline-offset: -1px;
    }
}
</style>
