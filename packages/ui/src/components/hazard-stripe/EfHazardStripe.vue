<script setup lang="ts">
import { computed } from "vue";
import type { HazardStripeSize } from "./types";

defineOptions({ name: "EfHazardStripe" });

/**
 * 警示条纹。对应 endfield-ui 的 HazardStripe。
 * @description 黄黑相间的窄条，和红色一样带"危险 / 施工"的含义。
 * 只做窄条：删除确认、不可逆操作区域的边缘；一个视口最多一处，普通内容不要用。
 * 它只是装饰，危险的含义必须另外用文字写出来。
 */
const props = withDefaults(defineProps<{
    /** 条高 6px 或 12px */
    size?: HazardStripeSize;
}>(), {
    size: "md"
});

const classes = computed(() => [
    "ef-hazard",
    "ef-hazard-stripe",
    "ef-hazard-stripe--" + props.size
]);
</script>

<template>
    <div
        :class="classes"
        :data-size="size"
        aria-hidden="true"
    />
</template>

<style scoped>
.ef-hazard-stripe {
    display: block;
    flex-shrink: 0;
    width: 100%;
    pointer-events: none;
    user-select: none;
}

.ef-hazard-stripe--sm {
    height: 6px;
}

.ef-hazard-stripe--md {
    height: 12px;
}

@media (forced-colors: active) {
    .ef-hazard-stripe {
        display: none;
    }
}

@media print {
    .ef-hazard-stripe {
        display: none;
    }
}
</style>
