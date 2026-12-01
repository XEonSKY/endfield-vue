<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import type { BracketTitleLevel } from "./types";

defineOptions({ name: "EfBracketTitle" });

/**
 * 方括号标题。对应 endfield-ui 的 BracketTitle。
 * @description 把名称包在一对方括号里 [ 名称 ]：人物、地点、物品的名称，
 * 语气是"一个被归档的条目"。进入视口时括号先淡入、名称晚 100ms；只淡入、不位移。
 * 普通的分节标题请用 EfSectionTitle。
 */
const props = withDefaults(defineProps<{
    /** 标题层级，默认 3 */
    level?: BracketTitleLevel;
    /** 进入视口时播放一次入场，默认开启 */
    animate?: boolean;
}>(), {
    level: 3,
    animate: true
});

const headingTag = computed(() => "h" + props.level);

const root = ref<HTMLElement | null>(null);
const inView = ref(false);
let observer: IntersectionObserver | null = null;

const pending = computed(() => props.animate && !inView.value);
const playing = computed(() => props.animate && inView.value);

/**
 * 进入视口后置为已进入并断开观察：入场只播一次。
 * @description 没有 IntersectionObserver 时直接视为已进入，避免标题永远藏着。
 */
onMounted(() => {
    if (!props.animate) {
        return;
    }
    if (typeof IntersectionObserver === "undefined") {
        inView.value = true;
        return;
    }
    observer = new IntersectionObserver(
        (entries) => {
            if (entries.some((entry) => entry.isIntersecting)) {
                inView.value = true;
                observer?.disconnect();
                observer = null;
            }
        },
        { rootMargin: "0px", threshold: 0 }
    );
    if (root.value) {
        observer.observe(root.value);
    }
});

onBeforeUnmount(() => {
    observer?.disconnect();
    observer = null;
});
</script>

<template>
    <component
        :is="headingTag"
        ref="root"
        class="ef-bracket-title"
    >
        <span
            class="ef-bracket-title__bracket ef-bracket-title__bracket--open"
            :class="{ 'is-pending': pending, 'is-playing': playing }"
            aria-hidden="true"
        >[</span>
        <span
            class="ef-bracket-title__name"
            :class="{ 'is-pending': pending, 'is-playing': playing }"
        >
            <slot />
        </span>
        <span
            class="ef-bracket-title__bracket ef-bracket-title__bracket--close"
            :class="{ 'is-pending': pending, 'is-playing': playing }"
            aria-hidden="true"
        >]</span>
    </component>
</template>

<style scoped>
.ef-bracket-title {
    margin: 0;
    color: var(--ef-ink);
    font-size: var(--text-4xl);
    font-weight: 700;
    /* 与上游 text-4xl 自带的 1 行高一致；不写会继承正文的 1.6 */
    line-height: 1;
    overflow-wrap: anywhere;
}

/* 括号比名称轻一档，颜色退到三级墨色 */
.ef-bracket-title__bracket {
    color: var(--ef-ink-tertiary);
    font-weight: 500;
}

.ef-bracket-title__bracket--open {
    margin-right: 0.4em;
}

.ef-bracket-title__bracket--close {
    margin-left: 0.4em;
}

.is-pending {
    opacity: 0;
}

.is-playing {
    animation: ef-fade-in var(--duration-base) var(--ease-exit) both;
}

.ef-bracket-title__name.is-playing {
    animation-delay: calc(var(--duration-instant) * 2);
}
</style>
