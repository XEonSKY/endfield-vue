<script setup lang="ts">
import { computed, ref } from "vue";
import { useIntersectionObserver } from "@vueuse/core";
import { sparklinePath } from "./path";

defineOptions({ name: "EfSparkline" });

/**
 * 行内的小型图表。对应 endfield-ui 的 Sparkline。
 * @description 没有坐标轴、网格和图例，只有一块面积或一条折线；撑满给它的盒子。
 * 进入视口时从左擦出来一次；不传 label 时是纯装饰，对读屏隐藏。
 */
const props = withDefaults(defineProps<{
    /** 一串数值，按先后顺序；少于两个点什么都不画 */
    data: readonly number[];
    /** area 填充的面积（默认）| line 折线 */
    variant?: "area" | "line";
    /** info 量值蓝（默认）| danger 异常红 | accent 强调 | neutral 次要墨色 */
    tone?: "info" | "danger" | "accent" | "neutral";
    /** 纵向范围的下端 */
    min?: number;
    /** 纵向范围的上端 */
    max?: number;
    /** 传了它才是以名称命名的图；不传则对读屏隐藏 */
    label?: string;
    /** 进入视口时从左擦出一次，默认开启 */
    animate?: boolean;
}>(), {
    variant: "area",
    tone: "info",
    min: undefined,
    max: undefined,
    label: undefined,
    animate: true
});

const root = ref<SVGSVGElement | null>(null);
const inView = ref(false);

const path = computed(() => sparklinePath(props.data, { min: props.min, max: props.max }));
const pending = computed(() => props.animate && !inView.value);
const playing = computed(() => props.animate && inView.value);

useIntersectionObserver(root, ([entry]) => {
    if (entry?.isIntersecting) {
        inView.value = true;
    }
}, { threshold: 0 });

const classes = computed(() => [
    "ef-sparkline",
    {
        "is-pending": pending.value,
        "is-playing": playing.value
    }
]);
</script>

<template>
    <svg
        ref="root"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        :class="classes"
        :data-variant="variant"
        :data-tone="tone"
        :role="label ? 'img' : undefined"
        :aria-label="label"
        :aria-hidden="label ? undefined : 'true'"
        focusable="false"
    >
        <template v-if="path">
            <path
                v-if="variant === 'area'"
                class="ef-sparkline__area"
                :d="path.area"
            />
            <path
                v-else
                class="ef-sparkline__line"
                :d="path.line"
                fill="none"
                stroke-width="1.5"
                stroke-linejoin="miter"
                vector-effect="non-scaling-stroke"
            />
        </template>
    </svg>
</template>

<style scoped>
.ef-sparkline {
    display: block;
    width: 100%;
    height: 2rem;
    /* 折线贴着上下边缘时，线宽的一半会落在盒子外面 */
    overflow: visible;
}

.ef-sparkline.is-pending {
    clip-path: inset(0 100% 0 0);
}

.ef-sparkline.is-playing {
    --wipe-bleed: 4px;
    animation: ef-wipe-in var(--duration-slower) var(--ease-exit) both;
}

.ef-sparkline[data-tone="info"] .ef-sparkline__area {
    fill: var(--color-data);
}

.ef-sparkline[data-tone="danger"] .ef-sparkline__area {
    fill: var(--color-alert);
}

.ef-sparkline[data-tone="accent"] .ef-sparkline__area {
    fill: var(--ef-accent-ink);
}

.ef-sparkline[data-tone="neutral"] .ef-sparkline__area {
    fill: var(--ef-ink-secondary);
}

.ef-sparkline__area {
    fill-opacity: 0.75;
}

.ef-sparkline[data-tone="info"] .ef-sparkline__line {
    stroke: var(--color-data);
}

.ef-sparkline[data-tone="danger"] .ef-sparkline__line {
    stroke: var(--color-alert);
}

.ef-sparkline[data-tone="accent"] .ef-sparkline__line {
    stroke: var(--ef-accent-ink);
}

.ef-sparkline[data-tone="neutral"] .ef-sparkline__line {
    stroke: var(--ef-ink-secondary);
}

/* 高对比模式：图上的颜色系统不换，压在使用方页面的底色上可能看不清，四档都换成字色 */
@media (forced-colors: active) {
    .ef-sparkline__area {
        fill: CanvasText;
    }

    .ef-sparkline__line {
        stroke: CanvasText;
    }
}
</style>
