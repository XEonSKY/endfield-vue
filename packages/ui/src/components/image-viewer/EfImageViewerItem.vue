<script setup lang="ts">
import { computed, inject, onBeforeUnmount, useSlots, type Component } from "vue";
import { IMAGE_VIEWER_CONTEXT, createRenderView } from "./context";

defineOptions({ name: "EfImageViewerItem" });

/**
 * 图片查看里的一张。对应 endfield-ui 的 ImageViewerItem。
 * @description 直接放在 EfImageViewer 里。缩略图是一个原生按钮，打开后大图层按原比例整张显示；
 * 标题与说明由 ImageViewer 读走，画在大图下面。
 */
const props = defineProps<{
    /** 这一张的标题：显示在大图下面，也用来给缩略图按钮起名 */
    title?: string;
    /** 标题下面的一段说明 */
    description?: string;
    /** 缩略图按钮的可访问名称，默认"查看大图：标题" */
    ariaLabel?: string;
}>();

/** 插槽按名字取：defineSlots 在这里拿不到，useSlots 的返回值需要放宽 */
const slots = useSlots() as Record<string, (() => unknown) | undefined>;
const context = inject(IMAGE_VIEWER_CONTEXT);
if (!context) {
    throw new Error("EfImageViewerItem 要直接放在 EfImageViewer 里面");
}

const mediaView: Component = createRenderView("EfImageViewerMedia", () => slots.default?.());
const thumbnailView: Component = slots.thumbnail
    ? createRenderView("EfImageViewerThumbnail", () => slots.thumbnail?.())
    : mediaView;

const titleView: Component | undefined = slots.title
    ? createRenderView("EfImageViewerItemTitle", () => slots.title?.())
    : props.title !== undefined
        ? createRenderView("EfImageViewerItemTitle", () => props.title)
        : undefined;

const descriptionView: Component | undefined = slots.description
    ? createRenderView("EfImageViewerItemDescription", () => slots.description?.())
    : props.description !== undefined
        ? createRenderView("EfImageViewerItemDescription", () => props.description)
        : undefined;

const key = context.register({
    title: titleView,
    description: descriptionView,
    media: mediaView,
    thumbnail: thumbnailView
});

const position = computed<number>(() => context.positionOf(key));
const count = computed<number>(() => context.count.value);
const ratioClass = computed<string>(() => `ef-image-viewer__thumb--${context.ratio.value.replace("/", "-")}`);
const name = computed<string>(() => {
    if (props.ariaLabel !== undefined) {
        return props.ariaLabel;
    }
    const fallback = `第 ${position.value + 1} 张，共 ${count.value} 张`;
    return `${context.viewLabel.value}：${props.title ?? fallback}`;
});

onBeforeUnmount(() => context.unregister(key));
</script>

<template>
    <li
        class="ef-image-viewer__item"
        :data-ef-image-item="key"
    >
        <button
            type="button"
            class="ef-image-viewer__thumb ef-focus-ring"
            :class="ratioClass"
            :aria-label="name"
            aria-haspopup="dialog"
            @click="context.openAt(position)"
        >
            <span class="ef-image-viewer__thumb-media">
                <component :is="thumbnailView" />
            </span>
            <!-- 悬停：一条底边强调线从左充出，同媒体卡 -->
            <span
                class="ef-image-viewer__thumb-line"
                aria-hidden="true"
            />
        </button>
    </li>
</template>

<style scoped>
.ef-image-viewer__item {
    min-width: 0;
    /* 宿主页面的 li 间距（如文档站的 li + li）不该拆开缩略图网格 */
    margin: 0;
}

.ef-image-viewer__thumb {
    position: relative;
    display: block;
    width: 100%;
    padding: 0;
    overflow: clip;
    cursor: pointer;
    background-color: var(--ef-surface-muted);
    border: 0;
    border-radius: var(--radius-md);
    transition: transform calc(var(--duration-instant) * 2) var(--ease-standard);
}

.ef-image-viewer__thumb--16-9 {
    aspect-ratio: 16 / 9;
}

.ef-image-viewer__thumb--4-3 {
    aspect-ratio: 4 / 3;
}

.ef-image-viewer__thumb--1-1 {
    aspect-ratio: 1 / 1;
}

.ef-image-viewer__thumb--3-4 {
    aspect-ratio: 3 / 4;
}

/* 只让缩略图槽里的内容撑满：悬停线是装饰，不能被拉伸 */
.ef-image-viewer__thumb-media {
    display: block;
    width: 100%;
    height: 100%;
}

.ef-image-viewer__thumb-media :deep(> *) {
    width: 100%;
    height: 100%;
}

.ef-image-viewer__thumb-media :deep(> img),
.ef-image-viewer__thumb-media :deep(> video) {
    object-fit: cover;
}

.ef-image-viewer__thumb-line {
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

.ef-image-viewer__thumb:hover .ef-image-viewer__thumb-line,
.ef-image-viewer__thumb:focus-visible .ef-image-viewer__thumb-line {
    transform: scaleX(1);
}

/* 整块缩略图只缩 0.5%：再大就成了"换了个尺寸" */
.ef-image-viewer__thumb:active {
    transform: scale(0.995);
}
</style>
