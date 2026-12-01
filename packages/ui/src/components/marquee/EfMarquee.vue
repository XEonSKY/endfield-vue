<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";

defineOptions({ name: "EfMarquee" });

/**
 * 跑马灯。对应 endfield-ui 的 Marquee。
 * @description 内容复制一份首尾相接，匀速走到一半后停顿一下再循环；
 * 系统开启"减少动态效果"时静止在起点。纯装饰的巨字给它加 aria-hidden。
 */
const props = withDefaults(defineProps<{
    /** 走完一程的秒数，默认 20；内容越长给得越大 */
    duration?: number;
    /** 首尾两份内容之间的间隔，任意 CSS 长度 */
    gap?: string;
    /** 鼠标悬停或焦点落到里面时暂停，默认开 */
    pauseOnHover?: boolean;
    /** 由使用方控制的暂停 */
    paused?: boolean;
    /** 只在内容放不下时才动；放得下就是一行普通的文字 */
    overflowOnly?: boolean;
}>(), {
    duration: 20,
    gap: "2rem",
    pauseOnHover: true,
    paused: false,
    overflowOnly: false
});

const root = ref<HTMLDivElement | null>(null);
const copy = ref<HTMLDivElement | null>(null);
/** 量出来之前先当它放得下：先静止、再动起来，比先动一下再停住自然 */
const fits = ref(true);

const moving = computed(() => !(props.overflowOnly && fits.value));
const copyStyle = computed(() => (moving.value ? { marginRight: props.gap } : undefined));
const trackStyle = computed(() => (moving.value ? { animationDuration: `${props.duration}s` } : undefined));

/** 内容宽度是否放得下；容器宽度或内容变化时重新判断 */
function measure() {
    const rootElement = root.value;
    const copyElement = copy.value;
    if (!rootElement || !copyElement) {
        return;
    }
    fits.value = copyElement.getBoundingClientRect().width <= rootElement.clientWidth + 0.5;
}

let observer: ResizeObserver | null = null;

onMounted(() => {
    measure();
    if (typeof ResizeObserver !== "undefined") {
        observer = new ResizeObserver(measure);
        if (root.value) {
            observer.observe(root.value);
        }
        if (copy.value) {
            observer.observe(copy.value);
        }
    }
    window.addEventListener("resize", measure);
});

onBeforeUnmount(() => {
    observer?.disconnect();
    observer = null;
    if (typeof window !== "undefined") {
        window.removeEventListener("resize", measure);
    }
});
</script>

<template>
    <div
        ref="root"
        class="ef-marquee"
        :class="{
            'is-pause-on-hover': pauseOnHover,
            'is-paused': paused
        }"
        :data-moving="moving ? '' : undefined"
    >
        <div
            class="ef-marquee__track"
            :class="{ 'is-moving': moving }"
            :style="trackStyle"
        >
            <div
                ref="copy"
                class="ef-marquee__copy"
                :style="copyStyle"
            >
                <slot />
            </div>
            <!-- 副本只为首尾相接：对读屏隐藏、不可聚焦 -->
            <div
                v-if="moving"
                class="ef-marquee__copy ef-marquee__copy--clone"
                :style="copyStyle"
                aria-hidden="true"
                inert
            >
                <slot />
            </div>
        </div>
    </div>
</template>

<style scoped>
.ef-marquee {
    display: flex;
    overflow: hidden;
}

.ef-marquee__track {
    display: flex;
    width: max-content;
    flex-shrink: 0;
}

.ef-marquee__track.is-moving {
    animation: ef-marquee var(--marquee-duration, 20s) linear infinite;
}

.ef-marquee.is-pause-on-hover:hover .ef-marquee__track,
.ef-marquee.is-pause-on-hover:focus-within .ef-marquee__track,
.ef-marquee.is-paused .ef-marquee__track {
    animation-play-state: paused;
}

.ef-marquee__copy {
    display: flex;
    flex-shrink: 0;
    align-items: center;
}

/* 减少动态效果：停在起点，副本不显示 */
@media (prefers-reduced-motion: reduce) {
    .ef-marquee__track.is-moving {
        animation: none;
    }

    .ef-marquee__copy--clone {
        display: none;
    }
}
</style>
