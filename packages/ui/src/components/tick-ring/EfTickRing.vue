<script setup lang="ts">
import { computed } from "vue";

defineOptions({ name: "EfTickRing" });

/**
 * 刻度圆环。对应 endfield-ui 的 TickRing。
 * @description 细内环 + 一圈刻度 + 两段不对称的粗弧，围住一个主体（模型、头像、地图焦点）。
 * 纯装饰，只用在展示性的画面上；颜色继承文字，压在深色画面上时给外层加 data-theme="dark"。
 * 它不承载数据；表示进度请用 EfProgressRing。
 */
const props = withDefaults(defineProps<{
    /** 直径：数字按像素处理，也可以传 "100%" 这类长度（高度跟着宽度走），默认 240 */
    size?: number | string;
    /** 外圈刻度的根数，默认 40 */
    ticks?: number;
    /** 整体缓慢匀速旋转（60 秒一圈） */
    spin?: boolean;
}>(), {
    size: 240,
    ticks: 40,
    spin: false
});

const count = computed(() => Math.max(1, Math.round(props.ticks)));

const rootStyle = computed(() => ({
    width: typeof props.size === "number" ? props.size + "px" : props.size
}));

/** 把周长归一化成"每根刻度 10 个单位"：短线 1.5、间隔 8.5 */
const circumference = computed(() => count.value * 10);
</script>

<template>
    <div
        class="ef-tick-ring"
        :style="rootStyle"
    >
        <svg
            class="ef-tick-ring__svg"
            :class="{ 'is-spinning': spin }"
            viewBox="0 0 240 240"
            fill="none"
            stroke="currentColor"
            aria-hidden="true"
            focusable="false"
        >
            <circle
                cx="120"
                cy="120"
                r="96"
                stroke-opacity="0.35"
            />
            <circle
                :data-ticks="count"
                cx="120"
                cy="120"
                r="114"
                stroke-opacity="0.5"
                :stroke-width="8"
                :pathLength="circumference"
                stroke-dasharray="1.5 8.5"
            />
            <!-- 两段弧一长一短、不对称摆放：等长对称的两段会被看成加载指示 -->
            <path
                d="M120 6A114 114 0 0 1 218.7 63M81 227.1A114 114 0 0 1 25.5 183.7"
                stroke-opacity="0.55"
                :stroke-width="5"
            />
        </svg>
        <div
            v-if="$slots.default"
            class="ef-tick-ring__content"
        >
            <slot />
        </div>
    </div>
</template>

<style scoped>
.ef-tick-ring {
    position: relative;
    display: inline-grid;
    flex-shrink: 0;
    aspect-ratio: 1;
    place-items: center;
    color: var(--ef-ink);
}

.ef-tick-ring__svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
}

.ef-tick-ring__svg.is-spinning {
    animation: ef-spin 60s linear infinite;
}

.ef-tick-ring__content {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
}

@media (prefers-reduced-motion: reduce) {
    .ef-tick-ring__svg.is-spinning {
        animation: none;
    }
}
</style>
