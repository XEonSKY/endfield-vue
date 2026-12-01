<script setup lang="ts">
import { computed, useSlots } from "vue";

/**
 * 资源胶囊。对应 endfield-ui 的 ResourceChip。
 * @description 货币、材料的当前数量——会变的状态，所以是胶囊而不是标签。
 * 图标放左端圆形底托里；数量用等宽数字。给了 label 之后数字对读屏隐藏，
 * 由完整说明（如"燃料 1,280"）代替。
 */
const props = withDefaults(defineProps<{
    /** 给读屏的完整说明；提供后数字本身对辅助技术隐藏 */
    label?: string;
    /** sm 24px / md 28px 高 */
    size?: "sm" | "md";
}>(), {
    label: undefined,
    size: "md"
});

const slots = useSlots();

const classes = computed(() => [
    `ef-resource-chip--${props.size}`,
    { "has-icon": Boolean(slots.icon) }
]);
</script>

<template>
    <span
        class="ef-resource-chip"
        :class="classes"
        :data-size="size"
    >
        <span
            v-if="$slots.icon"
            class="ef-resource-chip__icon"
            aria-hidden="true"
        >
            <slot name="icon" />
        </span>
        <span
            class="ef-resource-chip__value"
            :aria-hidden="label ? 'true' : undefined"
        >
            <slot />
        </span>
        <span
            v-if="label"
            class="ef-resource-chip__label"
        >{{ label }}</span>
    </span>
</template>

<style scoped>
.ef-resource-chip {
    position: relative;
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    font-family: var(--font-tech);
    font-weight: 700;
    line-height: 1;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
    /* 有意不随主题翻转：control 系列在两个主题下取值相同 */
    color: var(--ef-on-control);
    background-color: var(--ef-control);
    border-radius: 999px;
}

.ef-resource-chip--sm {
    height: 1.5rem;
    gap: 0.25rem;
    padding-right: 0.625rem;
    font-size: var(--text-xs);
}

.ef-resource-chip--md {
    height: 1.75rem;
    gap: 0.375rem;
    padding-right: 0.75rem;
    font-size: var(--text-sm);
}

.ef-resource-chip--sm.has-icon {
    padding-left: 0.125rem;
}

.ef-resource-chip--md.has-icon {
    padding-left: 0.25rem;
}

.ef-resource-chip--sm:not(.has-icon) {
    padding-left: 0.625rem;
}

.ef-resource-chip--md:not(.has-icon) {
    padding-left: 0.75rem;
}

.ef-resource-chip__icon {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    width: 1.25rem;
    height: 1.25rem;
    background-color: color-mix(in srgb, var(--ef-on-control) 15%, transparent);
    border-radius: 999px;
}

.ef-resource-chip--sm .ef-resource-chip__icon {
    width: 1.25rem;
    height: 1.25rem;
}

.ef-resource-chip__icon :slotted(svg) {
    width: 0.75rem;
    height: 0.75rem;
}

/* 读屏专用说明 */
.ef-resource-chip__label {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
}

/* 高对比模式下深色胶囊底被换成画布色：补一圈线，图标托也补线才看得出是两层 */
@media (forced-colors: active) {
    .ef-resource-chip {
        border: 1px solid CanvasText;
    }

    .ef-resource-chip__icon {
        border: 1px solid CanvasText;
        background-color: Canvas;
    }
}
</style>
