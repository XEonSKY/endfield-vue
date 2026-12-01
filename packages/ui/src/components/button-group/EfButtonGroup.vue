<script setup lang="ts">
import { computed } from "vue";

/**
 * 按钮组。对应 endfield-ui 的 ButtonGroup。
 * @description 把一组按钮按可预测的间距排开：横排默认靠右，让主要行动落在最右；
 * 竖排时按钮等宽。横排放不下时整组换行，不挤压按钮本身。
 */
const props = withDefaults(defineProps<{
    /** 横排时的水平对齐：start 靠左、end 靠右、between 两端分开 */
    align?: "start" | "end" | "between";
    /** 横排或竖排；竖排时按钮等宽 */
    orientation?: "horizontal" | "vertical";
    /** 按钮间距：8px 或 12px */
    gap?: "sm" | "md";
}>(), {
    align: "end",
    orientation: "horizontal",
    gap: "md"
});

const classes = computed(() => [
    `ef-btn-group--${props.orientation}`,
    `ef-btn-group--gap-${props.gap}`,
    props.orientation === "horizontal" ? `ef-btn-group--align-${props.align}` : null
]);
</script>

<template>
    <div
        role="group"
        class="ef-btn-group"
        :class="classes"
        :data-orientation="orientation"
        :data-gap="gap"
    >
        <slot />
    </div>
</template>

<style scoped>
.ef-btn-group {
    display: flex;
}

.ef-btn-group--horizontal {
    flex-wrap: wrap;
    align-items: center;
}

.ef-btn-group--vertical {
    flex-direction: column;
    align-items: stretch;
}

.ef-btn-group--gap-sm {
    gap: 0.5rem;
}

.ef-btn-group--gap-md {
    gap: 0.75rem;
}

.ef-btn-group--align-start {
    justify-content: flex-start;
}

.ef-btn-group--align-end {
    justify-content: flex-end;
}

.ef-btn-group--align-between {
    justify-content: space-between;
}
</style>
