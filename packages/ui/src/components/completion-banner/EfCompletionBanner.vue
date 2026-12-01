<script setup lang="ts">
import { computed, ref } from "vue";
import { useIntersectionObserver } from "@vueuse/core";
import type { CompletionBannerLevel } from "./types";

/**
 * 完成横幅。对应 endfield-ui 的 CompletionBanner。
 * @description 一个阶段全部完成时，头部区域做一次明暗反转：亮色主题下是深底黄字，
 * 暗色主题下是浅底深字。只在真正的里程碑上用，日常的"保存成功"用提示条就够了。
 */
defineOptions({ name: "EfCompletionBanner" });

const props = withDefaults(defineProps<{
    /** 一句话说明完成了什么 */
    title?: string;
    /** 背后的巨型描边词，默认 COMPLETED；传 null 去掉 */
    word?: string | null;
    /** 标题下的一行说明 */
    description?: string;
    /** 标题层级，默认 3（<h3>） */
    level?: CompletionBannerLevel;
    /** 进入视口时播放一次入场：色带从左擦入，随后出字 */
    animate?: boolean;
}>(), {
    title: undefined,
    word: "COMPLETED",
    description: undefined,
    level: 3,
    animate: true
});

const root = ref<HTMLElement | null>(null);
const inView = ref(false);

/** 入场只在第一次进入视口时播放，之后不再重播 */
const { stop, isSupported } = useIntersectionObserver(
    root,
    (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
            inView.value = true;
            stop();
        }
    },
    { threshold: 0 }
);

// 没有 IntersectionObserver 的环境（SSR、测试）直接播，否则整块会一直裁着看不见
if (!isSupported.value) {
    inView.value = true;
}

const pending = computed(() => props.animate && !inView.value);
const playing = computed(() => props.animate && inView.value);
</script>

<template>
    <div
        ref="root"
        class="ef-completion"
        :class="{ 'is-pending': pending, 'is-playing': playing }"
        data-theme="inverse"
        role="status"
    >
        <span
            v-if="word !== null"
            class="ef-completion__word ef-ghost-outline"
            aria-hidden="true"
        >
            <slot name="word">{{ word }}</slot>
        </span>

        <div class="ef-completion__inner">
            <!-- 强调色跟着这块底走：亮色页面上是黄字压墨底，暗色页面上是深黄字压近白底 -->
            <div
                class="ef-completion__body"
                :class="{ 'is-playing': playing }"
            >
                <component
                    :is="`h${level}`"
                    class="ef-completion__title"
                >
                    <slot name="title">
                        {{ title }}
                    </slot>
                </component>
                <p
                    v-if="description || $slots.description"
                    class="ef-completion__description"
                >
                    <slot name="description">
                        {{ description }}
                    </slot>
                </p>
                <slot />
            </div>

            <div
                v-if="$slots.action"
                class="ef-completion__action"
                :class="{ 'is-playing': playing }"
            >
                <slot name="action" />
            </div>
        </div>
    </div>
</template>

<style scoped>
.ef-completion {
    position: relative;
    isolation: isolate;
    overflow: clip;
    color: var(--ef-ink);
    background-color: var(--ef-surface);
    /* 上游按这一块自己的宽度排版（@container），不跟视口 */
    container-type: inline-size;
}

.ef-completion.is-pending {
    clip-path: inset(0 100% 0 0);
}

.ef-completion.is-playing {
    /* 上游 animate-wipe-in = 300ms ease-out both */
    animation: ef-wipe-in var(--duration-base) var(--ease-exit) both;
}

/* 背后的巨型描边词：贴右下角、向左淡出，不从标题和说明后面穿过 */
.ef-completion__word {
    position: absolute;
    right: -0.5rem;
    bottom: -0.75rem;
    z-index: -1;
    display: none;
    --ghost-ink: color-mix(in srgb, var(--ef-ink) 28%, transparent);

    font-family: var(--font-display);
    font-size: var(--text-5xl);
    font-weight: 800;
    line-height: 1;
    letter-spacing: var(--tracking-ghost);
    white-space: nowrap;
    -webkit-mask-image: linear-gradient(to left, black 45%, transparent);
    mask-image: linear-gradient(to left, black 45%, transparent);
}

.ef-completion__inner {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem 1.5rem;
    padding: 1rem;
}

.ef-completion__body {
    min-width: 0;
    padding-left: 0.75rem;
    border-left: 4px solid var(--ef-accent-ink);
}

.ef-completion__body.is-playing {
    --shift-x: calc(var(--motion-shift-lg) * -1);

    animation: ef-shift-in var(--duration-base) var(--ease-exit) calc(var(--duration-instant) * 4) both;
}

.ef-completion__title {
    margin: 0;
    color: var(--ef-accent-ink);
    font-size: var(--text-lg);
    font-weight: 700;
    line-height: 1.3;
    overflow-wrap: anywhere;
}

.ef-completion__description {
    margin: 0.25rem 0 0;
    color: color-mix(in srgb, var(--ef-ink) 70%, transparent);
    font-size: var(--text-sm);
    overflow-wrap: anywhere;
}

.ef-completion__action {
    flex-shrink: 0;
}

.ef-completion__action.is-playing {
    animation: ef-fade-in var(--duration-base) var(--ease-exit) calc(var(--duration-instant) * 4) both;
}

/* 窄的时候放不下巨型描边词：它只会从标题后面穿过去 */
@container (min-width: 28rem) {
    .ef-completion__word {
        display: block;
    }

    .ef-completion__inner {
        padding: 1.25rem 1.5rem;
    }

    .ef-completion__title {
        font-size: var(--text-xl);
    }
}
</style>
