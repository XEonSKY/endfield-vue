<script setup lang="ts">
import { computed, inject, onBeforeUnmount, onMounted, ref, useSlots, type Component } from "vue";
import { CAROUSEL_CONTEXT, createRenderView } from "./context";

defineOptions({ name: "EfCarouselSlide" });

/**
 * 轮播里的一张。对应 endfield-ui 的 CarouselSlide。
 * @description 直接放在 EfCarousel 里。标题与说明由 Carousel 读走、画在媒体下方；
 * 不在眼前的幻灯片是 inert 的：里面的链接、视频控件 Tab 走不进去，读屏也读不到。
 */
const props = defineProps<{
    /** 这一张的标题，显示在媒体下方 */
    title?: string;
    /** 标题下面的一段正文 */
    description?: string;
}>();

/** 插槽按名字取：defineSlots 在这里拿不到，useSlots 的返回值需要放宽 */
const slots = useSlots() as Record<string, (() => unknown) | undefined>;
const context = inject(CAROUSEL_CONTEXT);
if (!context) {
    throw new Error("EfCarouselSlide 要直接放在 EfCarousel 里面");
}

const titleView: Component | undefined = slots.title
    ? createRenderView("EfCarouselSlideTitle", () => slots.title?.())
    : props.title !== undefined
        ? createRenderView("EfCarouselSlideTitle", () => props.title)
        : undefined;

const descriptionView: Component | undefined = slots.description
    ? createRenderView("EfCarouselSlideDescription", () => slots.description?.())
    : props.description !== undefined
        ? createRenderView("EfCarouselSlideDescription", () => props.description)
        : undefined;

const key = context.register({ title: titleView, description: descriptionView });
const root = ref<HTMLElement | null>(null);

const position = computed<number>(() => context.positionOf(key));
const count = computed<number>(() => context.count.value);
const current = computed<boolean>(() => position.value === context.index.value);
const label = computed<string>(() => (
    count.value === 0
        ? "幻灯片"
        : `第 ${position.value + 1} 张，共 ${count.value} 张`
));

onMounted(() => context.attach(key, root.value));
onBeforeUnmount(() => context.unregister(key));
</script>

<template>
    <div
        ref="root"
        class="ef-carousel__slide"
        role="group"
        aria-roledescription="幻灯片"
        :aria-label="label"
        :inert="!current"
        :data-current="current ? '' : undefined"
        :data-ef-slide="key"
    >
        <slot />
    </div>
</template>

<style scoped>
.ef-carousel__slide {
    position: relative;
    flex: 0 0 100%;
    width: 100%;
    height: 100%;
    overflow: clip;
    scroll-snap-align: start;
}

/* 媒体铺满并裁切：图片、视频、任意占位图形都撑满整张 */
.ef-carousel__slide :deep(> *) {
    width: 100%;
    height: 100%;
}

.ef-carousel__slide :deep(> img),
.ef-carousel__slide :deep(> video) {
    object-fit: cover;
}
</style>
