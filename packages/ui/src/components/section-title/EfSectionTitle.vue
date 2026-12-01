<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { ArrowCorner } from "../../icons";
import type { SectionTitleLevel, SectionTitleTone, SectionTitleVariant } from "./types";

defineOptions({ name: "EfSectionTitle" });

/**
 * 分节标题。对应 endfield-ui 的 SectionTitle。
 * @description 四种形态：standard 灰色滑块 + 斜箭头 + 英文（默认）、plain 短竖条、
 * band 通栏信号黄色带、side 竖排侧签。standard 进入视口时播一次入场：
 * 滑块滑入 → 箭头转正 → 文字淡入，每步错开 100ms。
 */
const props = withDefaults(defineProps<{
    /** standard | plain | band | side */
    variant?: SectionTitleVariant;
    /** 英文结构层：standard 的栏目名、side 的大字。写真实的栏目名 */
    latin?: string;
    /** band 主题上方的小号副题 */
    subtitle?: string;
    /** standard 顶部的微文字行，如 "// 新闻　2026.10.08" */
    meta?: string;
    /** 标题层级，默认 2 */
    level?: SectionTitleLevel;
    /** standard 进入视口时播放一次入场，默认开启 */
    animate?: boolean;
    /** 英文只是标题的翻译时对读屏隐藏，避免重复朗读。默认隐藏 */
    latinHidden?: boolean;
    /** side 的底色：accent 信号黄，muted 浅灰 */
    tone?: SectionTitleTone;
}>(), {
    variant: "standard",
    latin: undefined,
    subtitle: undefined,
    meta: undefined,
    level: 2,
    animate: true,
    latinHidden: true,
    tone: "accent"
});

const headingTag = computed(() => "h" + props.level);

const root = ref<HTMLElement | null>(null);
const inView = ref(false);
let observer: IntersectionObserver | null = null;

/** 只有 standard 带入场；其余三种是静态的 */
const revealing = computed(() => props.variant === "standard" && props.animate);
const pending = computed(() => revealing.value && !inView.value);
const playing = computed(() => revealing.value && inView.value);

/**
 * 进入视口后把 inView 置为 true，并立刻断开观察：入场只播一次。
 * @description 没有 IntersectionObserver 时直接视为已进入，避免标题永远藏着。
 */
onMounted(() => {
    if (!revealing.value) {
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

const classes = computed(() => [
    "ef-section-title",
    "ef-section-title--" + props.variant,
    props.variant === "side" ? "ef-section-title--" + props.tone : ""
]);
</script>

<template>
    <header
        ref="root"
        :class="classes"
    >
        <template v-if="variant === 'plain'">
            <span
                class="ef-section-title__bar"
                aria-hidden="true"
            />
            <component
                :is="headingTag"
                class="ef-section-title__heading ef-section-title__heading--plain"
            >
                <slot />
            </component>
        </template>

        <template v-else-if="variant === 'band'">
            <div class="ef-section-title__band-inner">
                <div
                    v-if="$slots.illustration"
                    class="ef-section-title__illustration"
                    aria-hidden="true"
                >
                    <slot name="illustration" />
                </div>
                <div class="ef-section-title__band-text">
                    <p
                        v-if="subtitle"
                        class="ef-section-title__subtitle"
                    >
                        {{ subtitle }}
                    </p>
                    <component
                        :is="headingTag"
                        class="ef-section-title__band-title"
                    >
                        <slot />
                    </component>
                </div>
            </div>
        </template>

        <template v-else-if="variant === 'side'">
            <div
                v-if="$slots.illustration"
                class="ef-section-title__illustration"
                aria-hidden="true"
            >
                <slot name="illustration" />
            </div>
            <component
                :is="headingTag"
                class="ef-section-title__side-title"
            >
                <slot />
            </component>
            <p
                v-if="latin"
                class="ef-section-title__side-latin"
                :aria-hidden="latinHidden || undefined"
            >
                {{ latin }}
            </p>
        </template>

        <template v-else>
            <p
                v-if="meta"
                class="ef-section-title__meta"
                :class="{ 'is-pending': pending, 'is-playing': playing }"
            >
                {{ meta }}
            </p>
            <!-- 放不下时英文折到滑块下面一行，而不是顶出容器 -->
            <div class="ef-section-title__row">
                <span
                    class="ef-section-title__slider"
                    aria-hidden="true"
                >
                    <!-- 滑块在亮暗两个主题下都是浅灰，所以箭头固定用墨色 -->
                    <span
                        class="ef-section-title__slider-inner"
                        :class="{ 'is-pending': pending, 'is-playing': playing }"
                    >
                        <ArrowCorner
                            class="ef-section-title__arrow"
                            :class="{ 'is-pending': pending, 'is-playing': playing }"
                            :size="20"
                        />
                    </span>
                </span>
                <p
                    v-if="latin"
                    class="ef-section-title__latin"
                    :aria-hidden="latinHidden || undefined"
                    :class="{ 'is-pending': pending, 'is-playing': playing }"
                >
                    {{ latin }}
                </p>
            </div>
            <component
                :is="headingTag"
                class="ef-section-title__heading"
                :class="{ 'is-pending': pending, 'is-playing': playing }"
            >
                <slot />
            </component>
        </template>
    </header>
</template>

<style scoped>
/* ---------------- standard ---------------- */
.ef-section-title__meta {
    margin: 0 0 0.5rem;
    color: var(--ef-ink-secondary);
    font-family: var(--font-tech);
    font-size: var(--text-xs);
    line-height: 1.25;
}

.ef-section-title__row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0 0.5rem;
}

.ef-section-title__slider {
    position: relative;
    display: block;
    flex-shrink: 0;
    width: 6.5rem;
    height: 2rem;
    overflow: hidden;
}

.ef-section-title__slider-inner {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: flex-end;
    padding-right: 0.375rem;
    color: var(--color-neutral-900);
    background-color: var(--color-neutral-300);
}

.ef-section-title__slider-inner.is-pending {
    transform: translateX(-100%);
}

.ef-section-title__slider-inner.is-playing {
    animation: ef-slide-in var(--duration-base) var(--ease-exit) both;
}

.ef-section-title__arrow.is-pending {
    transform: rotate(-45deg);
}

.ef-section-title__arrow.is-playing {
    animation: ef-turn-in var(--duration-base) var(--ease-exit) calc(var(--duration-instant) * 2) both;
}

.ef-section-title__latin {
    max-width: 100%;
    margin: 0;
    color: var(--ef-ink);
    font-family: var(--font-latin);
    font-size: var(--text-xl);
    font-weight: 500;
    line-height: 2rem;
    text-transform: uppercase;
    overflow-wrap: anywhere;
}

.ef-section-title__heading {
    margin: 0.25rem 0 0;
    color: var(--ef-ink);
    font-size: var(--text-2xl);
    font-weight: 700;
    /* 与上游 text-2xl 自带的 1.1 行高一致；不写会继承正文的 1.6 */
    line-height: 1.1;
    overflow-wrap: anywhere;
}

.is-pending {
    opacity: 0;
}

.is-playing {
    animation: ef-fade-in var(--duration-base) var(--ease-exit) calc(var(--duration-instant) * 4) both;
}

/* ---------------- plain ---------------- */
.ef-section-title--plain {
    display: flex;
    align-items: center;
    gap: 0.75rem;
}

.ef-section-title__bar {
    flex-shrink: 0;
    width: 4px;
    height: 1.5rem;
    background-color: var(--ef-ink);
}

.ef-section-title__heading--plain {
    min-width: 0;
    margin: 0;
}

/* ---------------- band ---------------- */
.ef-section-title--band {
    container-type: inline-size;
    color: var(--ef-on-action);
    background-color: var(--ef-action);
}

.ef-section-title__band-inner {
    display: flex;
    align-items: center;
    gap: 1rem;
    min-height: 4rem;
    padding: 1rem;
}

.ef-section-title__band-text {
    min-width: 0;
}

.ef-section-title__subtitle {
    margin: 0;
    font-family: var(--font-latin);
    font-size: var(--text-base);
    font-weight: 300;
    /* leading-tight */
    line-height: 1.25;
    text-transform: uppercase;
    overflow-wrap: anywhere;
}

.ef-section-title__band-title {
    margin: 0;
    font-family: var(--font-latin);
    font-size: var(--text-xl);
    font-weight: 500;
    line-height: 1.1;
    text-transform: uppercase;
    overflow-wrap: anywhere;
}

/* 色带按自身宽度响应，不看视口：它可能被放进窄栏里 */
@container (min-width: 20rem) {
    .ef-section-title__band-title {
        font-size: var(--text-2xl);
    }
}

@container (min-width: 24rem) {
    .ef-section-title__illustration {
        display: block;
    }
}

@container (min-width: 28rem) {
    .ef-section-title__band-inner {
        min-height: 6rem;
        gap: 1.5rem;
        padding: 1rem 2.5rem;
    }

    .ef-section-title__subtitle {
        font-size: var(--text-lg);
    }

    .ef-section-title__band-title {
        font-size: var(--text-3xl);
        line-height: 1;
    }
}

/* ---------------- 插图位（band / side 共用） ---------------- */
.ef-section-title__illustration {
    flex-shrink: 0;
}

.ef-section-title--band .ef-section-title__illustration {
    display: none;
}

/* ---------------- side ---------------- */
.ef-section-title--side {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.75rem;
    padding: 0.75rem 1rem;
}

.ef-section-title--side.ef-section-title--accent {
    color: var(--ef-on-action);
    background-color: var(--ef-action);
}

.ef-section-title--side.ef-section-title--muted {
    color: var(--ef-ink);
    background-color: var(--ef-surface-muted);
}

.ef-section-title__side-title {
    margin: 0;
    font-size: var(--text-sm);
    font-weight: 500;
    line-height: 1.4;
}

.ef-section-title__side-latin {
    max-width: 100%;
    margin: 0;
    font-family: var(--font-latin);
    font-size: var(--text-2xl);
    font-weight: 500;
    line-height: 1.1;
    text-transform: uppercase;
    overflow-wrap: anywhere;
}

/* 竖排用 writing-mode 而不是 transform：它参与布局，宽度会自动贴合文字 */
@media (min-width: 768px) {
    .ef-section-title--side {
        align-self: stretch;
        padding: 1.5rem 0.75rem;
        writing-mode: vertical-rl;
    }
}
</style>
