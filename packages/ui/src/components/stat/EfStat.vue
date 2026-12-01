<script setup lang="ts">
import { computed, useSlots } from "vue";

defineOptions({ name: "EfStat" });

/**
 * 统计块。对应 endfield-ui 的 Stat。
 * @description 不装进卡片，只用左缘一条墨色竖线；微标前的 // 由组件加，并对读屏隐藏。
 * 并排几个时，让最重要的那个用 size="lg"。
 */
const props = withDefaults(defineProps<{
    /** 微标，说明这是什么数；前面的 // 由组件加 */
    label?: string;
    /** 主角：一个需要被一眼看到的数字 */
    value?: string | number;
    /** 单位，小一号、与数字基线对齐 */
    unit?: string;
    /** 增量，连同正负号一起传，如 +6%、−2% */
    delta?: string;
    /** up 渲染为增益签（默认）；down 渲染为危险色文字 */
    trend?: "up" | "down";
    /** md 是 text-4xl，lg 是 text-5xl */
    size?: "md" | "lg";
}>(), {
    label: undefined,
    value: undefined,
    unit: undefined,
    delta: undefined,
    trend: "up",
    size: "md"
});

const slots = useSlots();
const hasDelta = computed(() => (props.delta !== undefined && props.delta !== null)
    || Boolean(slots.delta));
</script>

<template>
    <div
        class="ef-stat"
        :data-size="size"
        :data-trend="trend"
    >
        <p class="ef-stat__label">
            <span aria-hidden="true">// </span>
            <slot name="label">
                {{ label }}
            </slot>
        </p>
        <p class="ef-stat__line">
            <span class="ef-stat__value">
                <slot name="value">{{ value }}</slot>
            </span>
            <span
                v-if="$slots.unit || unit !== undefined"
                class="ef-stat__unit"
            >
                <slot name="unit">{{ unit }}</slot>
            </span>
            <span
                v-if="hasDelta && trend === 'down'"
                class="ef-stat__delta-down"
            >
                <slot name="delta">{{ delta }}</slot>
            </span>
            <span
                v-else-if="hasDelta"
                class="ef-stat__delta-up"
            >
                <slot name="delta">{{ delta }}</slot>
            </span>
        </p>
    </div>
</template>

<style scoped>
.ef-stat {
    min-width: 0;
    padding-left: 1rem;
    color: var(--ef-ink);
    border-left: 4px solid var(--ef-ink);
}

.ef-stat__label {
    margin: 0;
    color: var(--ef-ink-secondary);
    font-family: var(--font-tech);
    font-size: var(--text-xs);
    letter-spacing: var(--tracking-label);
}

.ef-stat__line {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 0.25rem 0.5rem;
    margin: 0.5rem 0 0;
}

.ef-stat__value {
    min-width: 0;
    font-family: var(--font-tech);
    font-size: var(--text-4xl);
    font-weight: 500;
    line-height: 1;
    overflow-wrap: anywhere;
    font-variant-numeric: tabular-nums;
}

.ef-stat[data-size="lg"] .ef-stat__value {
    font-size: var(--text-5xl);
}

.ef-stat__unit {
    color: var(--ef-ink-secondary);
    font-size: var(--text-sm);
}

/* 增益签：荧光黄绿底墨字，两个主题下取值相同 */
.ef-stat__delta-up {
    display: inline-flex;
    align-items: center;
    padding: 0.125rem 0.375rem;
    color: var(--color-neutral-900);
    font-family: var(--font-tech);
    font-size: var(--text-xs);
    font-weight: 500;
    font-variant-numeric: tabular-nums;
    background-color: var(--color-gain);
}

.ef-stat__delta-down {
    color: var(--ef-danger);
    font-family: var(--font-tech);
    font-size: var(--text-sm);
    font-weight: 700;
    font-variant-numeric: tabular-nums;
}
</style>
