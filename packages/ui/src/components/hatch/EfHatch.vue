<script setup lang="ts">
import { computed } from "vue";
import type { HatchDensity } from "./types";

defineOptions({ name: "EfHatch" });

/**
 * 斜纹装饰块。对应 endfield-ui 的 Hatch。
 * @description 一块 45° 斜纹，纯装饰：尺寸、位置、底色由使用方通过 class / style 给。
 * 只限制在条带和控件上，不要铺满整页，也不要压在正文下面。
 */
const props = withDefaults(defineProps<{
    /** fine | mid | bold */
    density?: HatchDensity;
}>(), {
    density: "bold"
});

/** 细、中两档要靠工具类叠加改色，粗档就是基准 */
const DENSITY_CLASS: Record<HatchDensity, string> = {
    bold: "",
    mid: "ef-hatch-mid",
    fine: "ef-hatch-fine"
};

const classes = computed(() => [
    "ef-hatch",
    DENSITY_CLASS[props.density],
    "ef-hatch--" + props.density
]);
</script>

<template>
    <div
        :class="classes"
        :data-density="density"
        aria-hidden="true"
    />
</template>

<style scoped>
.ef-hatch {
    display: block;
    flex-shrink: 0;
    width: 100%;
    pointer-events: none;
    user-select: none;
}

/* 高对比与打印时整个去掉：它不承担任何含义 */
@media (forced-colors: active) {
    .ef-hatch {
        display: none;
    }
}

@media print {
    .ef-hatch {
        display: none;
    }
}
</style>
