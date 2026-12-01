<script setup lang="ts">
import { computed } from "vue";

defineOptions({ name: "EfTerm" });

/**
 * 正文里着色的机制词。对应 endfield-ui 的 Term。
 * @description 着色的同时加粗，不只靠颜色；用在页面表面上，反转块上这些颜色不够亮。
 * 同一个产品里"颜色 → 含义"的对应必须唯一并写成一张表。
 */
const props = withDefaults(defineProps<{
    /** accent（默认）数值 | info 机制 | success 增益 | warning 代价 | danger 伤害 */
    tone?: "accent" | "info" | "success" | "warning" | "danger";
}>(), {
    tone: "accent"
});

const classes = computed(() => ["ef-term", `ef-term--${props.tone}`]);
</script>

<template>
    <strong :class="classes">
        <span
            v-if="$slots.icon"
            class="ef-term__icon"
            aria-hidden="true"
        >
            <slot name="icon" />
        </span>
        <slot />
    </strong>
</template>

<style scoped>
.ef-term {
    font-weight: 700;
}

.ef-term--accent {
    color: var(--ef-accent-ink);
}

.ef-term--info {
    color: var(--ef-info);
}

.ef-term--success {
    color: var(--ef-success);
}

.ef-term--warning {
    color: var(--ef-warning);
}

.ef-term--danger {
    color: var(--ef-danger);
}

.ef-term__icon {
    display: inline-flex;
    margin-right: 0.2em;
    vertical-align: -0.125em;
}

.ef-term__icon :deep(svg) {
    width: 1em;
    height: 1em;
}
</style>
