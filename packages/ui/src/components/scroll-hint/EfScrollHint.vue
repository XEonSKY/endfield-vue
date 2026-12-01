<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { ChevronDown } from "../../icons";

defineOptions({ name: "EfScrollHint" });

/**
 * 滚动提示。对应 endfield-ui 的 ScrollHint。
 * @description 只在确实还能往下滚、并且还没开始滚的时候出现，滚动开始后淡出。
 * 纯装饰，对读屏隐藏；位置由使用方定（首屏底部居中或右下）。
 */
const props = withDefaults(defineProps<{
    /** 上方的小字 */
    label?: string;
    /** line 细竖线 + 下坠光点（默认）| chevron 折线箭头 */
    variant?: "line" | "chevron";
    /** 看哪个滚动容器；不传就是整个页面 */
    target?: HTMLElement | null;
    /** 滚过多少像素算"已经开始滚动" */
    threshold?: number;
}>(), {
    label: "SCROLL",
    variant: "line",
    target: null,
    threshold: 8
});

const scrolled = ref(0);
const room = ref(0);

/** 确实还能往下滚，并且还没开始滚 */
const visible = computed(() => room.value > props.threshold && scrolled.value <= props.threshold);

let bound: HTMLElement | Window | null = null;

/** 量当前滚动位置：目标容器或整页 */
function update() {
    const element = props.target;
    if (element) {
        scrolled.value = element.scrollTop;
        room.value = element.scrollHeight - element.clientHeight - element.scrollTop;
        return;
    }
    if (typeof window === "undefined") {
        return;
    }
    const doc = document.documentElement;
    scrolled.value = window.scrollY;
    room.value = doc.scrollHeight - window.innerHeight - window.scrollY;
}

function bind() {
    if (typeof window === "undefined") {
        return;
    }
    bound?.removeEventListener("scroll", update);
    bound = props.target ?? window;
    bound.addEventListener("scroll", update, { passive: true });
    update();
}

onMounted(() => {
    bind();
    window.addEventListener("resize", update);
});

onBeforeUnmount(() => {
    bound?.removeEventListener("scroll", update);
    bound = null;
    if (typeof window !== "undefined") {
        window.removeEventListener("resize", update);
    }
});

watch(() => props.target, bind);
</script>

<template>
    <div
        class="ef-scroll-hint"
        :class="{ 'is-visible': visible }"
        :data-visible="visible ? '' : undefined"
        aria-hidden="true"
    >
        <span class="ef-scroll-hint__label">{{ label }}</span>
        <span
            v-if="variant === 'line'"
            class="ef-scroll-hint__line"
        >
            <span class="ef-scroll-hint__dot" />
        </span>
        <ChevronDown
            v-else
            class="ef-scroll-hint__chevron"
            :size="16"
        />
    </div>
</template>

<style scoped>
.ef-scroll-hint {
    display: inline-flex;
    flex-direction: column;
    align-items: center;
    gap: 0.5rem;
    color: var(--ef-ink-secondary);
    pointer-events: none;
    opacity: 0;
    transition: opacity var(--duration-base) var(--ease-standard);
}

.ef-scroll-hint.is-visible {
    opacity: 1;
}

.ef-scroll-hint__label {
    font-family: var(--font-tech);
    font-size: var(--text-micro);
    letter-spacing: var(--tracking-label);
    text-transform: uppercase;
}

.ef-scroll-hint__line {
    position: relative;
    width: 1px;
    height: 2.5rem;
    background-color: var(--ef-line-strong);
}

/* 光点骑在线上：6px 的点对 1px 的线，向左偏 2.5px */
.ef-scroll-hint__dot {
    position: absolute;
    top: 0;
    left: -2.5px;
    width: 0.375rem;
    height: 0.375rem;
    background-color: var(--ef-accent-ink);
    border-radius: 999px;
    animation: ef-scroll-hint 1.6s var(--ease-standard) infinite;
}

.ef-scroll-hint__chevron {
    color: var(--ef-accent-ink);
    animation: ef-scroll-hint 1.6s var(--ease-standard) infinite;
}
</style>
