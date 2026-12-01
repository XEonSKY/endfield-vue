<script setup lang="ts">
import { computed } from "vue";

/**
 * 环形进度。对应 endfield-ui 的 ProgressRing。
 * @description 细圆环轨道 + 从 12 点方向顺时针的黄色弧；中心可放数值、图标或头像。
 * 不传 value 即不确定进度：一段弧匀速旋转；减少动态效果时换成虚线环。
 */
defineOptions({ name: "EfProgressRing" });

const props = withDefaults(defineProps<{
    /** 当前值；不传即不确定进度 */
    value?: number;
    /** 最大值 */
    max?: number;
    /** 直径，像素 */
    size?: number;
    /** 线宽，像素；缺省取直径的 9% */
    thickness?: number;
    /** 在中心显示百分比数值，不带 % */
    showValue?: boolean;
}>(), {
    value: undefined,
    max: 100,
    size: 48,
    thickness: undefined,
    showValue: false
});

const stroke = computed(() => props.thickness ?? Math.max(2, Math.round(props.size * 0.09)));
const radius = computed(() => (props.size - stroke.value) / 2);
const circumference = computed(() => 2 * Math.PI * radius.value);
const indeterminate = computed(() => props.value === undefined);
const current = computed(() => {
    if (props.value === undefined) {
        return 0;
    }
    return Math.min(Math.max(props.value, 0), props.max);
});
const ratio = computed(() => (props.max > 0 ? current.value / props.max : 0));
const dashOffset = computed(() => circumference.value * (1 - ratio.value));
const centerFontSize = computed(() => Math.round(props.size * 0.3));
</script>

<template>
    <div
        class="ef-progress-ring"
        role="progressbar"
        :aria-valuemin="0"
        :aria-valuemax="max"
        :aria-valuenow="indeterminate ? undefined : current"
        :style="{ width: `${size}px`, height: `${size}px` }"
    >
        <!-- 整张图逆时针转 90°，弧的起点就落在 12 点方向 -->
        <svg
            class="ef-progress-ring__svg"
            :width="size"
            :height="size"
            :viewBox="`0 0 ${size} ${size}`"
            aria-hidden="true"
        >
            <circle
                class="ef-progress-ring__track"
                :cx="size / 2"
                :cy="size / 2"
                :r="radius"
                fill="none"
                :stroke-width="stroke"
            />
            <template v-if="indeterminate">
                <circle
                    class="ef-progress-ring__arc ef-progress-ring__arc--spin"
                    :cx="size / 2"
                    :cy="size / 2"
                    :r="radius"
                    fill="none"
                    :stroke-width="stroke"
                    :stroke-dasharray="`${circumference / 4} ${circumference}`"
                />
                <!-- 减少动态效果时换成虚线环：静止的一段弧会被看成"进度 25%" -->
                <circle
                    class="ef-progress-ring__arc ef-progress-ring__arc--dash"
                    :cx="size / 2"
                    :cy="size / 2"
                    :r="radius"
                    fill="none"
                    :stroke-width="stroke"
                    :stroke-dasharray="`${stroke} ${stroke * 2}`"
                />
            </template>
            <circle
                v-else-if="ratio > 0"
                class="ef-progress-ring__arc"
                :cx="size / 2"
                :cy="size / 2"
                :r="radius"
                fill="none"
                :stroke-width="stroke"
                :stroke-dasharray="circumference"
                :stroke-dashoffset="dashOffset"
            />
        </svg>

        <span
            v-if="$slots.default"
            class="ef-progress-ring__center"
        >
            <slot />
        </span>
        <span
            v-else-if="showValue && !indeterminate"
            class="ef-progress-ring__value"
            :style="{ fontSize: `${centerFontSize}px` }"
        >{{ Math.round(ratio * 100) }}</span>
    </div>
</template>

<style scoped>
.ef-progress-ring {
    position: relative;
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    color: var(--ef-ink);
}

.ef-progress-ring__svg {
    position: absolute;
    inset: 0;
    transform: rotate(-90deg);
}

.ef-progress-ring__track {
    stroke: var(--ef-line);
}

.ef-progress-ring__arc {
    stroke: var(--ef-action);
    transition: stroke-dashoffset var(--duration-base) var(--ease-standard);
}

.ef-progress-ring__arc--spin {
    transform-origin: center;
    animation: ef-spin 1s linear infinite;
}

.ef-progress-ring__arc--dash {
    display: none;
}

.ef-progress-ring__center {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
}

.ef-progress-ring__value {
    position: relative;
    font-family: var(--font-tech);
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    line-height: 1;
}

/* 减少动态效果：旋转的弧换成虚线环，静止的一段弧不会被看成固定进度 */
@media (prefers-reduced-motion: reduce) {
    .ef-progress-ring__arc--spin {
        display: none;
    }

    .ef-progress-ring__arc--dash {
        display: block;
    }

    .ef-progress-ring__arc {
        transition: none;
    }
}

/* 高对比模式：轨道收成一条细线，弧用系统的"选中"色 —— 细对粗，不靠两种系统色区分 */
@media (forced-colors: active) {
    .ef-progress-ring__track {
        stroke: CanvasText;
        stroke-width: 1;
    }

    .ef-progress-ring__arc {
        stroke: Highlight;
    }
}
</style>
