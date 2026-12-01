<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useIntersectionObserver, usePreferredReducedMotion } from "@vueuse/core";

defineOptions({ name: "EfRollingNumber" });

/**
 * 滚动数字。对应 endfield-ui 的 RollingNumber。
 * @description 进入视口时从 0 滚到终值，只滚一次；值后来变了直接换，不再滚。
 * 读屏只读终值：终值一直在，滚的时候只是看不见；滚动的那一份对读屏隐藏。
 */
const props = withDefaults(defineProps<{
    /** 终值 */
    value: number;
    /** 把数值写成字；不传则带千分位，小数位数跟着 value */
    format?: (value: number) => string;
    /** 进入视口时从 0 滚到终值，默认开启 */
    animate?: boolean;
}>(), {
    format: undefined,
    animate: true
});

const root = ref<HTMLElement | null>(null);
const mounted = ref(false);
const done = ref(false);
const shown = ref(0);
const inView = ref(false);
/** 动画是否已经开始过：开始之后再来新值就直接换 */
const played = ref(false);
const reduced = usePreferredReducedMotion();

/** 滚动中的状态：服务端与首帧不滚，先给终值 */
const rolling = computed(() => mounted.value
    && props.animate
    && reduced.value !== "reduce"
    && !done.value);

const digits = computed(() => fractionDigits(props.value));

const write = computed(() => props.format ?? ((amount: number) => amount.toLocaleString("en-US", {
    minimumFractionDigits: digits.value,
    maximumFractionDigits: digits.value
})));

useIntersectionObserver(root, ([entry]) => {
    if (entry?.isIntersecting) {
        inView.value = true;
    }
}, { threshold: 0 });

let frame = 0;

/** 取消挂着的帧；服务端没有 requestAnimationFrame，跳过 */
function cancelFrame() {
    if (typeof cancelAnimationFrame !== "undefined") {
        cancelAnimationFrame(frame);
    }
}

/**
 * 一帧一帧把数字推向终值。
 * @description 减速曲线先快后慢，停得住；时长读 --duration-slower，读不到用 600ms。
 */
function play() {
    cancelFrame();
    const node = root.value;
    if (!node) {
        return;
    }
    played.value = true;
    const duration = readDuration(node);
    let started: number | undefined;
    const step = (now: number) => {
        started ??= now;
        const progress = Math.min((now - started) / duration, 1);
        if (progress >= 1) {
            done.value = true;
            shown.value = props.value;
            return;
        }
        shown.value = Number((props.value * decelerate(progress)).toFixed(digits.value));
        frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
}

watch(
    [rolling, inView],
    ([isRolling, visible]) => {
        if (isRolling && visible) {
            play();
            return;
        }
        cancelFrame();
    },
    { immediate: true }
);

// 滚动开始后值变了：直接换，不再滚——不然就成了持续的"数字翻动"
watch(
    () => props.value,
    () => {
        if (done.value || !played.value) {
            shown.value = props.value;
            return;
        }
        cancelFrame();
        done.value = true;
        shown.value = props.value;
    }
);

onMounted(() => {
    mounted.value = true;
});

onBeforeUnmount(() => {
    cancelFrame();
});

/** 从终值取小数位数，滚的过程中位数不变 */
function fractionDigits(value: number): number {
    const fraction = new Intl.NumberFormat("en-US", {
        maximumFractionDigits: 20,
        useGrouping: false
    })
        .format(value)
        .split(".")[1];
    return fraction ? fraction.length : 0;
}

/** 减速：1 - (1 - p)^3，不带过冲 */
function decelerate(progress: number): number {
    return 1 - (1 - progress) ** 3;
}

/** 读入场时长；单位是 ms 就直接用，是秒就换算 */
function readDuration(node: Element): number {
    const fallback = 600;
    const raw = getComputedStyle(node).getPropertyValue("--duration-slower");
    const amount = Number.parseFloat(raw);
    if (!Number.isFinite(amount) || amount <= 0) {
        return fallback;
    }
    return raw.trim().endsWith("ms") ? amount : amount * 1000;
}
</script>

<template>
    <span
        ref="root"
        class="ef-rolling-number"
        :class="{ 'is-rolling': rolling }"
        :data-rolling="rolling ? '' : undefined"
    >
        <!-- 终值一直在：占着宽度，读屏读的也是它；打印出来也是它 -->
        <span
            class="ef-rolling-number__final"
            :class="{ 'is-hidden': rolling }"
        >{{ write(props.value) }}</span>
        <span
            v-if="rolling"
            class="ef-rolling-number__moving"
            aria-hidden="true"
        >{{ write(shown) }}</span>
    </span>
</template>

<style scoped>
.ef-rolling-number {
    display: inline-block;
}

.ef-rolling-number.is-rolling {
    position: relative;
}

.ef-rolling-number__final.is-hidden {
    opacity: 0;
}

.ef-rolling-number__moving {
    position: absolute;
    inset: 0;
}

@media print {
    .ef-rolling-number__final.is-hidden {
        opacity: 1;
    }

    .ef-rolling-number__moving {
        display: none;
    }
}
</style>
