<script setup lang="ts">
import {
    computed,
    onBeforeUnmount,
    onMounted,
    onUpdated,
    provide,
    ref,
    watch,
    watchEffect,
    type Component
} from "vue";
import { useIntervalFn, useMediaQuery } from "@vueuse/core";
import { ChevronLeft, ChevronRight } from "../../icons";
import EfDashIndicator from "../dash-indicator/EfDashIndicator.vue";
import { CAROUSEL_CONTEXT, type CarouselSlideMeta } from "./context";
import { useSnapTrack } from "./snap-track";
import type { CarouselRatio } from "./types";

defineOptions({ name: "EfCarousel" });

/**
 * 媒体轮播。对应 endfield-ui 的 Carousel。
 * @description 一次看一张的大幅媒体，前后翻。轨道是原生的横向滚动加滚动吸附，
 * 触屏滑动与惯性由浏览器负责；键盘方向键、Home / End 也能翻。
 * 上游不自动播放，这里按需开启（autoplay），悬停、聚焦或系统要求减少动效时自动暂停。
 */
const props = withDefaults(defineProps<{
    /** 这组媒体是什么，比如"玩法介绍"；它也是这一块的可访问名称 */
    label: string;
    /** 现在是第几张，从 0 起（v-model:index） */
    index?: number;
    /** 非受控时的初始下标 */
    defaultIndex?: number;
    /** 到头之后绕回另一头。默认到头时翻页钮禁用 */
    loop?: boolean;
    /** 媒体的宽高比 */
    ratio?: CarouselRatio;
    /** 计数旁边加一排进度短横 */
    indicator?: boolean;
    /** 计数下面加一排可点的圆点 */
    dots?: boolean;
    previousLabel?: string;
    nextLabel?: string;
    /** 自动播放：默认关闭。悬停、聚焦或减少动效时暂停 */
    autoplay?: boolean;
    /** 自动播放的间隔，毫秒 */
    interval?: number;
}>(), {
    index: undefined,
    defaultIndex: 0,
    loop: false,
    ratio: "16/9",
    indicator: false,
    dots: false,
    previousLabel: "上一张",
    nextLabel: "下一张",
    autoplay: false,
    interval: 5000
});

const emit = defineEmits<{
    "update:index": [index: number];
}>();

/** 比例到修饰类：斜杠不能出现在类名里 */
const RATIO_CLASS: Record<CarouselRatio, string> = {
    "16/9": "ef-carousel__track--16-9",
    "4/3": "ef-carousel__track--4-3",
    "1/1": "ef-carousel__track--1-1",
    "3/4": "ef-carousel__track--3-4",
    "21/9": "ef-carousel__track--21-9"
};

const innerIndex = ref<number>(props.defaultIndex);
const rawIndex = computed<number>(() => props.index ?? innerIndex.value);

/** 已注册的幻灯片；顺序以真实 DOM 为准 */
const registry = new Map<number, { meta: CarouselSlideMeta; element: HTMLElement | null }>();
const keys = ref<number[]>([]);
/** 注册表变了就加一，让依赖它的计算属性重算 */
const version = ref(0);
let seed = 0;

const count = computed<number>(() => keys.value.length);
const currentIndex = computed<number>(() => (
    Math.min(Math.max(rawIndex.value, 0), Math.max(count.value - 1, 0))
));

const { trackRef, onScroll } = useSnapTrack({
    getIndex: () => currentIndex.value,
    getCount: () => count.value,
    onSettle: (next) => setIndex(next)
});

/** 只在受控时写内部值；两种情况都通知外部 */
function setIndex(next: number) {
    if (props.index === undefined) {
        innerIndex.value = next;
    }
    emit("update:index", next);
}

function sameKeys(a: readonly number[], b: readonly number[]): boolean {
    return a.length === b.length && a.every((key, position) => key === b[position]);
}

/**
 * 按 DOM 顺序重排。
 * @description 幻灯片可能放在 v-for 里被重新排序，注册顺序会过时；
 * 以轨道里实际的子元素顺序为准，读不到 DOM 时退回注册顺序。
 */
function syncKeys() {
    const track = trackRef.value;
    if (track) {
        const fromDom = Array.from(track.querySelectorAll<HTMLElement>("[data-ef-slide]"))
            .map((element) => Number(element.dataset.efSlide))
            .filter((key) => registry.has(key));
        if (fromDom.length > 0) {
            if (!sameKeys(keys.value, fromDom)) {
                keys.value = fromDom;
            }
            return;
        }
    }
    const fallback = [...registry.keys()].sort((a, b) => a - b);
    if (!sameKeys(keys.value, fallback)) {
        keys.value = fallback;
    }
}

function register(meta: CarouselSlideMeta): number {
    const key = ++seed;
    registry.set(key, { meta, element: null });
    version.value += 1;
    syncKeys();
    return key;
}

function unregister(key: number) {
    registry.delete(key);
    version.value += 1;
    syncKeys();
}

function attach(key: number, element: HTMLElement | null) {
    const entry = registry.get(key);
    if (entry) {
        entry.element = element;
    }
    syncKeys();
}

function positionOf(key: number): number {
    return keys.value.indexOf(key);
}

provide(CAROUSEL_CONTEXT, {
    register,
    unregister,
    attach,
    positionOf,
    count,
    index: currentIndex
});

/** 当前这一张交给父级展示的标题与说明 */
const currentMeta = computed<CarouselSlideMeta | undefined>(() => {
    // 读一下版本号，注册表变化时重算
    // eslint-disable-next-line @typescript-eslint/no-unused-expressions -- 读取以建立响应式依赖
    version.value;
    const key = keys.value[currentIndex.value];
    return key === undefined ? undefined : registry.get(key)?.meta;
});

const CurrentTitle = computed<Component | undefined>(() => currentMeta.value?.title);
const CurrentDescription = computed<Component | undefined>(() => currentMeta.value?.description);

const trackClass = computed<string>(() => RATIO_CLASS[props.ratio]);
const place = computed<string>(() => (
    count.value === 0 ? "" : `第 ${currentIndex.value + 1} 张，共 ${count.value} 张`
));

/**
 * 翻到某一张。
 * @param next 目标下标；loop 时会被折回范围内
 */
function go(next: number) {
    if (count.value === 0) {
        return;
    }
    const target = props.loop
        ? ((next % count.value) + count.value) % count.value
        : Math.min(Math.max(next, 0), count.value - 1);
    setIndex(target);
    // 到头了，刚按的那个翻页钮马上要禁用：把焦点交回轨道，键盘还能接着用方向键翻回去
    const active = document.activeElement;
    if (
        !props.loop &&
        (target === 0 || target === count.value - 1) &&
        active instanceof HTMLElement &&
        active.closest(".ef-carousel__nav") !== null
    ) {
        trackRef.value?.focus({ preventScroll: true });
    }
}

function onKeydown(event: KeyboardEvent) {
    const targets: Record<string, number> = {
        ArrowLeft: currentIndex.value - 1,
        ArrowRight: currentIndex.value + 1,
        Home: 0,
        End: Math.max(count.value - 1, 0)
    };
    const next = targets[event.key];
    if (next === undefined) {
        return;
    }
    event.preventDefault();
    go(next);
}

/** 只管焦点正好在轨道上的时候：幻灯片里的控件自己要用方向键 */
function onTrackKeydown(event: KeyboardEvent) {
    if (event.target !== event.currentTarget) {
        return;
    }
    onKeydown(event);
}

// 自动播放：默认关闭；悬停、焦点在组件里、系统要求减少动效时都暂停
const hovering = ref(false);
const focusing = ref(false);
const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
const { resume, pause } = useIntervalFn(() => {
    if (count.value < 2) {
        return;
    }
    setIndex((currentIndex.value + 1) % count.value);
}, () => Math.max(props.interval, 1000), { immediate: false });

watchEffect(() => {
    const running = props.autoplay &&
        count.value > 1 &&
        !hovering.value &&
        !focusing.value &&
        !reducedMotion.value;
    if (running) {
        resume();
    } else {
        pause();
    }
});

watch(count, (value) => {
    if (value > 0 && rawIndex.value > value - 1) {
        setIndex(value - 1);
    }
});

onMounted(syncKeys);
onUpdated(syncKeys);
onBeforeUnmount(() => pause());
</script>

<template>
    <section
        class="ef-carousel"
        role="group"
        aria-roledescription="轮播"
        :aria-label="label"
        :data-ratio="ratio"
        @mouseenter="hovering = true"
        @mouseleave="hovering = false"
        @focusin="focusing = true"
        @focusout="focusing = false"
    >
        <div class="ef-carousel__viewport">
            <div
                ref="trackRef"
                class="ef-carousel__track ef-focus-ring"
                :class="trackClass"
                tabindex="0"
                @scroll="onScroll"
                @keydown="onTrackKeydown"
            >
                <slot />
            </div>

            <!-- 压在媒体左下角的一对圆钮：它们在轨道外面，轨道滚的时候不跟着走 -->
            <div
                class="ef-carousel__nav"
                @keydown="onKeydown"
            >
                <button
                    type="button"
                    class="ef-carousel__nav-btn ef-focus-ring"
                    :aria-label="previousLabel"
                    :disabled="!loop && currentIndex <= 0"
                    @click="go(currentIndex - 1)"
                >
                    <ChevronLeft :size="20" />
                </button>
                <button
                    type="button"
                    class="ef-carousel__nav-btn ef-focus-ring"
                    :aria-label="nextLabel"
                    :disabled="!loop && currentIndex >= count - 1"
                    @click="go(currentIndex + 1)"
                >
                    <ChevronRight :size="20" />
                </button>
            </div>
        </div>

        <div class="ef-carousel__meta">
            <!-- 看得见的计数、短横与圆点只给眼睛：同样的话下面的说明区会播报 -->
            <div
                class="ef-carousel__status"
                aria-hidden="true"
            >
                <span class="ef-carousel__count">{{ count === 0 ? 0 : currentIndex + 1 }} / {{ count }}</span>
                <EfDashIndicator
                    v-if="indicator && count > 0"
                    :count="count"
                    :index="currentIndex"
                />
            </div>

            <div
                v-if="dots && count > 1"
                class="ef-carousel__dots"
                role="group"
                :aria-label="label"
                @keydown="onKeydown"
            >
                <button
                    v-for="position in count"
                    :key="position"
                    type="button"
                    class="ef-carousel__dot ef-focus-ring"
                    :class="{ 'is-current': position - 1 === currentIndex }"
                    :aria-label="`第 ${position} 张`"
                    :aria-current="position - 1 === currentIndex ? 'true' : undefined"
                    @click="go(position - 1)"
                />
            </div>

            <div
                class="ef-carousel__caption"
                aria-live="polite"
            >
                <span class="ef-carousel__sr">{{ place }}</span>
                <div
                    v-if="CurrentTitle"
                    class="ef-carousel__title"
                >
                    <component :is="CurrentTitle" />
                </div>
                <div
                    v-if="CurrentDescription"
                    class="ef-carousel__description"
                >
                    <component :is="CurrentDescription" />
                </div>
            </div>
        </div>
    </section>
</template>

<style scoped>
.ef-carousel {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    color: var(--ef-ink);
}

.ef-carousel__viewport {
    position: relative;
    isolation: isolate;
}

.ef-carousel__track {
    display: flex;
    width: 100%;
    overflow-x: auto;
    overscroll-behavior-x: contain;
    background-color: var(--ef-surface-muted);
    scroll-snap-type: x mandatory;
    scrollbar-width: none;
}

.ef-carousel__track::-webkit-scrollbar {
    display: none;
}

/* 环画在外面：画在里面会被幻灯片盖住 */
.ef-carousel__track:focus-visible {
    outline: 2px solid var(--ef-focus);
    outline-offset: 2px;
}

.ef-carousel__track--16-9 {
    aspect-ratio: 16 / 9;
}

.ef-carousel__track--4-3 {
    aspect-ratio: 4 / 3;
}

.ef-carousel__track--1-1 {
    aspect-ratio: 1 / 1;
}

.ef-carousel__track--3-4 {
    aspect-ratio: 3 / 4;
}

.ef-carousel__track--21-9 {
    aspect-ratio: 21 / 9;
}

/* 一对圆钮：白底 + 环境阴影，压在图像上也认得出 */
.ef-carousel__nav {
    position: absolute;
    bottom: 0.75rem;
    left: 0.75rem;
    z-index: 1;
    display: flex;
    gap: 0.5rem;
}

.ef-carousel__nav-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 2.5rem;
    height: 2.5rem;
    padding: 0;
    color: var(--color-neutral-900);
    cursor: pointer;
    background-color: var(--color-neutral-50);
    border: 0;
    border-radius: 50%;
    box-shadow: var(--shadow-sm);
    transition:
        background-color var(--duration-fast) var(--ease-standard),
        transform calc(var(--duration-instant) * 2) var(--ease-standard);
}

.ef-carousel__nav-btn:hover:not(:disabled) {
    background-color: var(--color-neutral-200);
}

/* 按下时轻微缩小：小圆钮只靠换底色，手感不够 */
.ef-carousel__nav-btn:active:not(:disabled) {
    background-color: var(--color-neutral-300);
    transform: scale(0.96);
}

.ef-carousel__nav-btn:disabled {
    color: var(--color-neutral-400);
    cursor: not-allowed;
}

.ef-carousel__meta {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
}

.ef-carousel__status {
    display: flex;
    align-items: center;
    gap: 0.75rem;
}

.ef-carousel__count {
    flex-shrink: 0;
    color: var(--ef-ink-secondary);
    font-family: var(--font-tech);
    font-size: var(--text-xs);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
}

.ef-carousel__dots {
    display: flex;
    align-items: center;
    gap: 0.5rem;
}

.ef-carousel__dot {
    position: relative;
    width: 0.5rem;
    height: 0.5rem;
    padding: 0;
    cursor: pointer;
    background-color: var(--ef-line-strong);
    border: 0;
    border-radius: 50%;
    transition:
        background-color var(--duration-fast) var(--ease-standard),
        transform calc(var(--duration-instant) * 2) var(--ease-standard);
}

/* 8px 太小，用伪元素把点击区补到 20px */
.ef-carousel__dot::after {
    position: absolute;
    inset: -0.375rem;
    content: "";
}

.ef-carousel__dot:hover {
    background-color: var(--ef-ink-secondary);
}

.ef-carousel__dot:active {
    transform: scale(0.85);
}

.ef-carousel__dot.is-current {
    background-color: var(--ef-accent-ink);
}

.ef-carousel__caption {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
}

.ef-carousel__title {
    margin: 0;
    font-size: var(--text-lg);
    font-weight: 700;
    overflow-wrap: anywhere;
}

.ef-carousel__description {
    margin: 0;
    color: var(--ef-ink-secondary);
    font-size: var(--text-sm);
}

/* 读屏专用文字 */
.ef-carousel__sr {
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

@media (forced-colors: active) {
    .ef-carousel__nav-btn {
        border: 1px solid ButtonText;
    }

    .ef-carousel__nav-btn:disabled {
        color: GrayText;
        border-color: GrayText;
    }

    .ef-carousel__dot {
        background-color: CanvasText;
    }

    .ef-carousel__dot.is-current {
        background-color: Highlight;
    }
}
</style>
