<script setup lang="ts">
import { computed, useSlots, type Component } from "vue";
import EfPlayMark from "../play-button/EfPlayMark.vue";
import type { MediaCardRatio } from "./types";

defineOptions({ name: "EfMediaCard" });

/**
 * 媒体卡。对应 endfield-ui 的 MediaCard。
 * @description 图片 + 微标行 + 标题，标题与标签都在图片之外。传了 href 整卡可点：
 * 标题是链接，点击范围用伪元素铺满整张卡，整卡仍然只有一个可点击元素。
 * 不要在里面再放按钮或链接。
 */
const props = withDefaults(defineProps<{
    /** 标题文字；要更复杂的结构用 title 插槽 */
    title?: string;
    /** 微标行里的类目，组件在前面加 // */
    category?: string;
    /** 微标行里的日期 */
    date?: string;
    /** 类型标签（如 PV），放在图片下方的微标行里，不叠在图上 */
    tag?: string;
    /** 媒体区的宽高比 */
    ratio?: MediaCardRatio;
    /** 这张卡是一段影像：媒体区左下角多一个播放记号 */
    video?: boolean;
    /** video 时加在标题前、读屏才听得到的那个词 */
    videoLabel?: string;
    /** 传了就整卡可点 */
    href?: string;
    target?: string;
    rel?: string;
    /** 用这个元素代替标题里的 <a>（路由库的链接组件） */
    linkComponent?: string | Component;
    /** 标题的层级 */
    level?: 2 | 3 | 4 | 5 | 6;
}>(), {
    title: undefined,
    category: undefined,
    date: undefined,
    tag: undefined,
    ratio: "16/9",
    video: false,
    videoLabel: "视频",
    href: undefined,
    target: undefined,
    rel: undefined,
    linkComponent: "a",
    level: 3
});

const slots = useSlots();

const isLink = computed<boolean>(() => props.href !== undefined);
const hasCategory = computed<boolean>(() => (
    (props.category !== undefined && props.category !== null) || Boolean(slots.category)
));
const hasDate = computed<boolean>(() => (
    (props.date !== undefined && props.date !== null) || Boolean(slots.date)
));
const hasTag = computed<boolean>(() => (
    (props.tag !== undefined && props.tag !== null) || Boolean(slots.tag)
));
const hasMeta = computed<boolean>(() => hasCategory.value || hasDate.value);
const hasTop = computed<boolean>(() => hasTag.value || hasMeta.value);
const headingTag = computed<string>(() => `h${props.level}`);

/** 比例到修饰类：斜杠不能出现在类名里 */
const ratioClass = computed<string>(() => `ef-media-card__media--${props.ratio.replace("/", "-")}`);
</script>

<template>
    <article
        class="ef-media-card"
        :class="{ 'is-link': isLink }"
    >
        <div
            class="ef-media-card__media"
            :class="ratioClass"
        >
            <div class="ef-media-card__slot">
                <slot name="media">
                    <slot />
                </slot>
            </div>
            <EfPlayMark
                v-if="video"
                class="ef-media-card__mark"
                aria-hidden="true"
            />
            <span
                v-if="isLink"
                class="ef-media-card__line"
                aria-hidden="true"
            />
        </div>

        <p
            v-if="hasTop"
            class="ef-media-card__meta"
        >
            <slot name="tag">
                {{ tag }}
            </slot>
            <span
                v-if="hasMeta"
                class="ef-media-card__kicker"
            >
                <span aria-hidden="true">// </span>
                <slot name="category">{{ category }}</slot><template v-if="hasCategory && hasDate">　</template><slot name="date">{{ date }}</slot>
            </span>
        </p>

        <component
            :is="headingTag"
            class="ef-media-card__title"
        >
            <!-- 播放记号是画给眼睛看的；读屏在标题前听到同一件事 -->
            <span
                v-if="video"
                class="ef-media-card__sr"
            >{{ videoLabel }}：</span>
            <component
                :is="linkComponent"
                v-if="isLink"
                class="ef-media-card__link"
                :href="href"
                :target="target"
                :rel="rel"
            >
                <slot name="title">
                    {{ title }}
                </slot>
            </component>
            <slot
                v-else
                name="title"
            >
                {{ title }}
            </slot>
        </component>
    </article>
</template>

<style scoped>
.ef-media-card {
    position: relative;
    display: flex;
    flex-direction: column;
    min-width: 0;
    color: var(--ef-ink);
}

/* 媒体区自己裁切：播放记号、悬停线都不许越界 */
.ef-media-card__media {
    position: relative;
    overflow: clip;
    background-color: var(--ef-surface-muted);
    border-radius: var(--radius-md);
    transition: transform calc(var(--duration-instant) * 2) var(--ease-standard);
}

.ef-media-card__media--16-9 {
    aspect-ratio: 16 / 9;
}

.ef-media-card__media--4-3 {
    aspect-ratio: 4 / 3;
}

.ef-media-card__media--1-1 {
    aspect-ratio: 1 / 1;
}

.ef-media-card__media--3-4 {
    aspect-ratio: 3 / 4;
}

/* 只让媒体槽里的内容撑满：播放记号和悬停线是装饰，不能被拉伸 */
.ef-media-card__slot {
    width: 100%;
    height: 100%;
}

.ef-media-card__slot :deep(> *) {
    width: 100%;
    height: 100%;
}

.ef-media-card__slot :deep(> img),
.ef-media-card__slot :deep(> video) {
    object-fit: cover;
}

.ef-media-card__mark {
    position: absolute;
    bottom: 0.5rem;
    left: 0.5rem;
    pointer-events: none;
}

/* 悬停：一条底边强调线从左充出。不放大、不上浮 */
.ef-media-card__line {
    position: absolute;
    right: 0;
    bottom: 0;
    left: 0;
    height: 4px;
    pointer-events: none;
    background-color: var(--ef-action);
    transform: scaleX(0);
    transform-origin: left;
    transition: transform var(--duration-base) var(--ease-standard);
}

.ef-media-card:hover .ef-media-card__line,
.ef-media-card:has(.ef-media-card__link:focus-visible) .ef-media-card__line {
    transform: scaleX(1);
}

/* 按下时媒体区只缩 0.5%，像被按进去一点，不是整张卡换尺寸 */
.ef-media-card:has(.ef-media-card__link:active) .ef-media-card__media {
    transform: scale(0.995);
}

/* 行高按类型标签的高度留足：一排卡片里有的带标签、有的不带，标题仍然对齐 */
.ef-media-card__meta {
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem 0.5rem;
    align-items: center;
    min-height: 1.25rem;
    margin: 0.75rem 0 0;
    color: var(--ef-ink-secondary);
    font-size: var(--text-xs);
}

.ef-media-card__kicker {
    font-family: var(--font-tech);
}

.ef-media-card__title {
    margin: 0.375rem 0 0;
    font-size: var(--text-base);
    font-weight: 500;
    overflow-wrap: anywhere;
}

.ef-media-card__link {
    color: inherit;
    text-decoration: none;
    outline: none;
}

/* 点击范围铺满整张卡；焦点环画在卡片上 */
.ef-media-card__link::after {
    position: absolute;
    inset: 0;
    content: "";
}

.ef-media-card:has(.ef-media-card__link:focus-visible) {
    outline: 2px solid var(--ef-focus);
    outline-offset: 2px;
}

/* 读屏专用文字 */
.ef-media-card__sr {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
}
</style>
