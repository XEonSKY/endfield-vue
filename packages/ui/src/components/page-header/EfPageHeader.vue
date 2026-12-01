<script setup lang="ts">
import { computed, useSlots } from "vue";

/**
 * 页头。对应 endfield-ui 的 PageHeader。
 * @description 一页一个：这是哪一页、怎么回去、在这一页能做什么。
 * 按自身宽度响应——行动区放不下时整块折到标题下面，而不是把标题挤成一个字一行。
 */
const props = withDefaults(defineProps<{
    /** 页面标题；也可以用 #title 插槽 */
    title?: string;
    /** 标题层级，默认 1；页头用在抽屉、分栏里时改小 */
    level?: 1 | 2 | 3;
    /** 标题上面的微文字行，如 "// ARCHIVE　共 128 条" */
    meta?: string;
    /** 标题下面的一段说明 */
    description?: string;
    /** 兼容别名：等同 description */
    subtitle?: string;
    /** 底下加一条分隔线 */
    divider?: boolean;
    /** 吸在滚动容器顶上，自带实底和底线；吸顶时不播入场 */
    sticky?: boolean;
    /** 挂上时播放一次入场：微文字行 → 标题 → 说明，默认开启 */
    animate?: boolean;
}>(), {
    title: undefined,
    level: 1,
    meta: undefined,
    description: undefined,
    subtitle: undefined,
    divider: false,
    sticky: false,
    animate: true
});

const slots = useSlots();

const headingTag = computed(() => `h${props.level}`);
const showMeta = computed<boolean>(() => props.meta !== undefined || Boolean(slots["meta"]));
const showDescription = computed<boolean>(() => {
    const text = props.description ?? props.subtitle;
    return text !== undefined || Boolean(slots["description"]);
});
const descriptionText = computed(() => props.description ?? props.subtitle);

/* 入场只动这三行字：面包屑、返回、行动区是能点的，位置在动的东西不好点 */
const reveal = computed<boolean>(() => props.animate && !props.sticky);
const firstStep = computed<number>(() => (showMeta.value ? 1 : 0));

/**
 * 按节拍给出动画延迟：微文字行先来，标题晚 100ms，说明再晚 100ms。
 * @param step 这一行在节拍里的序号
 * @returns 内联样式对象；不播入场时是 undefined
 */
function revealStyle(step: number) {
    if (!reveal.value) {
        return undefined;
    }
    return step === 0 ? undefined : { animationDelay: `${step * 100}ms` };
}
</script>

<template>
    <header
        class="ef-page-header"
        :class="{
            'has-divider': divider && !sticky,
            'is-sticky': sticky
        }"
        :data-sticky="sticky ? '' : undefined"
    >
        <slot name="breadcrumb" />

        <div class="ef-page-header__main">
            <p
                v-if="showMeta"
                class="ef-page-header__meta"
                :class="{ 'is-reveal': reveal }"
            >
                <slot name="meta">
                    {{ meta }}
                </slot>
            </p>

            <div class="ef-page-header__row">
                <div class="ef-page-header__title-row">
                    <div
                        v-if="$slots.back"
                        class="ef-page-header__back"
                    >
                        <slot name="back" />
                    </div>
                    <div class="ef-page-header__text">
                        <component
                            :is="headingTag"
                            class="ef-page-header__title"
                            :class="{ 'is-reveal': reveal }"
                            :style="revealStyle(firstStep)"
                        >
                            <slot name="title">
                                {{ title }}
                            </slot>
                        </component>
                        <p
                            v-if="showDescription"
                            class="ef-page-header__description"
                            :class="{ 'is-reveal': reveal }"
                            :style="revealStyle(firstStep + 1)"
                        >
                            <slot name="description">
                                {{ descriptionText }}
                            </slot>
                        </p>
                    </div>
                </div>

                <div
                    v-if="$slots.actions"
                    class="ef-page-header__actions"
                    data-actions
                >
                    <slot name="actions" />
                </div>
            </div>
        </div>

        <slot />
    </header>
</template>

<style scoped>
.ef-page-header {
    container-type: inline-size;
    display: flex;
    flex-direction: column;
    color: var(--ef-ink);
    gap: 1rem;
}

.ef-page-header.has-divider {
    padding-bottom: 1.5rem;
    border-bottom: 1px solid var(--ef-line);
}

.ef-page-header.is-sticky {
    position: sticky;
    top: 0;
    z-index: var(--z-float);
    padding-top: 1rem;
    padding-bottom: 1rem;
    background-color: var(--ef-surface);
    border-bottom: 1px solid var(--ef-line);
}

.ef-page-header__main {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
}

.ef-page-header__meta {
    margin: 0;
    color: var(--ef-ink-secondary);
    font-family: var(--font-tech);
    font-size: var(--text-xs);
}

.ef-page-header__row {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    justify-content: space-between;
    column-gap: 1.5rem;
    row-gap: 1rem;
}

/* 标题这一组至少留 16rem：行动区挤不进来就整块折下去 */
.ef-page-header__title-row {
    display: flex;
    min-width: 0;
    flex: 1 1 16rem;
    align-items: flex-start;
    gap: 1rem;
}

/* 返回放在和标题第一行同样高的一格里居中 */
.ef-page-header__back {
    display: flex;
    flex-shrink: 0;
    align-items: center;
    height: 2.5rem;
}

.ef-page-header__text {
    display: flex;
    min-width: 0;
    flex-direction: column;
    gap: 0.25rem;
}

.ef-page-header__title {
    min-width: 0;
    margin: 0;
    font-size: var(--text-2xl);
    font-weight: 700;
    line-height: 2.5rem;
    overflow-wrap: anywhere;
}

.ef-page-header__description {
    max-width: 65ch;
    margin: 0;
    color: var(--ef-ink-secondary);
    font-size: var(--text-sm);
}

/* 容器够宽时放大一档：标题 48px 行高，返回与行动区同样高 */
@container (min-width: 28rem) {
    .ef-page-header__title {
        font-size: var(--text-3xl);
        line-height: 3rem;
    }

    .ef-page-header__back {
        height: 3rem;
    }

    .ef-page-header__actions {
        min-height: 3rem;
    }
}

.ef-page-header__actions {
    display: flex;
    min-height: 2.5rem;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
}

/* 入场：从左 8px 淡入归位，挂上就播——页头在页面最上面，不用等它进视口 */
.ef-page-header__meta.is-reveal,
.ef-page-header__title.is-reveal,
.ef-page-header__description.is-reveal {
    animation: ef-page-header-shift-in var(--duration-base) var(--ease-exit) both;
}

@keyframes ef-page-header-shift-in {
    from {
        opacity: 0;
        transform: translateX(calc(var(--motion-shift-lg) * -1));
    }
}
</style>
