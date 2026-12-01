<script setup lang="ts">
import {
    computed,
    nextTick,
    onBeforeUnmount,
    onMounted,
    onUpdated,
    provide,
    reactive,
    ref,
    watch,
    type CSSProperties
} from "vue";
import { ChevronLeft, ChevronRight, Close, Minus, Plus } from "../../icons";
import { useFocusTrap } from "../../composables/useFocusTrap";
import { useControllableOpen, useOverlayScrollLock } from "../popover/overlay";
import EfViewfinder from "../viewfinder/EfViewfinder.vue";
import { useSnapTrack } from "../carousel/snap-track";
import {
    IMAGE_VIEWER_CONTEXT,
    type ImageViewerItemMeta
} from "./context";
import type { ImageViewerRatio } from "./types";

defineOptions({ name: "EfImageViewer" });

/**
 * 图片查看。对应 endfield-ui 的 ImageViewer。
 * @description 一组缩略图，点一张放大到整屏看，前后翻；大图层在亮暗两个主题下都是深色。
 * 翻页用媒体轮播同一条滚动吸附轨道，触屏可以左右滑；支持键盘方向键、Home / End 与
 * Esc，打开时焦点锁在大图层里，关闭后回到刚才那张缩略图。另外提供缩放（1 – 3 倍）。
 */
const props = withDefaults(defineProps<{
    /** 这组图是什么，比如"现场照片"；缩略图列表与大图层都用它命名 */
    label: string;
    /** 大图层开没开（v-model:open） */
    open?: boolean;
    /** 大图层现在是第几张，从 0 起（v-model:index） */
    index?: number;
    /** 非受控时的初始下标 */
    defaultIndex?: number;
    /** 到头之后绕回另一头 */
    loop?: boolean;
    /** 缩略图的宽高比 */
    ratio?: ImageViewerRatio;
    /** 缩略图按钮名称的开头 */
    viewLabel?: string;
    previousLabel?: string;
    nextLabel?: string;
    closeLabel?: string;
    /** 大图层里可以缩放 */
    zoomable?: boolean;
}>(), {
    open: undefined,
    index: undefined,
    defaultIndex: 0,
    loop: false,
    ratio: "4/3",
    viewLabel: "查看大图",
    previousLabel: "上一张",
    nextLabel: "下一张",
    closeLabel: "关闭",
    zoomable: true
});

const emit = defineEmits<{
    "update:open": [open: boolean];
    "update:index": [index: number];
}>();

/** 缩放档位：1 = 适应窗口 */
const ZOOM_LEVELS = [1, 1.5, 2, 3] as const;

const { isOpen, setOpen } = useControllableOpen(
    () => props.open,
    (value) => emit("update:open", value),
    false
);
useOverlayScrollLock(isOpen);

const innerIndex = ref<number>(props.defaultIndex);
const rawIndex = computed<number>(() => props.index ?? innerIndex.value);

/** 已注册的条目；顺序以真实 DOM 为准 */
const registry = new Map<number, ImageViewerItemMeta>();
const listRef = ref<HTMLElement | null>(null);
const keys = ref<number[]>([]);
const version = ref(0);
let seed = 0;

const count = computed<number>(() => keys.value.length);
const currentIndex = computed<number>(() => (
    Math.min(Math.max(rawIndex.value, 0), Math.max(count.value - 1, 0))
));
const many = computed<boolean>(() => count.value > 1);

const orderedItems = computed<{ key: number; meta: ImageViewerItemMeta }[]>(() => {
    // 读一下版本号，注册表变化时重算
    // eslint-disable-next-line @typescript-eslint/no-unused-expressions -- 读取以建立响应式依赖
    version.value;
    return keys.value.flatMap((key) => {
        const meta = registry.get(key);
        return meta ? [{ key, meta }] : [];
    });
});

const currentMeta = computed<ImageViewerItemMeta | undefined>(() => (
    orderedItems.value[currentIndex.value]?.meta
));
const currentTitle = computed(() => currentMeta.value?.title);
const currentDescription = computed(() => currentMeta.value?.description);

const { trackRef, onScroll } = useSnapTrack({
    getIndex: () => currentIndex.value,
    getCount: () => count.value,
    onSettle: (next) => setIndex(next)
});

const stageRef = ref<HTMLElement | null>(null);
useFocusTrap(stageRef, isOpen);

/** 加载完成的图：取到过一次就不再藏 */
const loaded = reactive(new Set<number>());
const zoomScale = ref<number>(1);

const zoomed = computed<boolean>(() => zoomScale.value > 1);
const zoomPercent = computed<string>(() => `${Math.round(zoomScale.value * 100)}%`);
const canZoomIn = computed<boolean>(() => zoomScale.value < ZOOM_LEVELS[ZOOM_LEVELS.length - 1]);
const canZoomOut = computed<boolean>(() => zoomScale.value > ZOOM_LEVELS[0]);

const trackStyle = computed<CSSProperties>(() => (
    { "--ef-image-viewer-scale": String(zoomScale.value) } as CSSProperties
));

/** 放大后让图按倍数铺开，超出部分靠原生滚动平移 */
const mediaStyle = computed<CSSProperties | undefined>(() => (
    zoomed.value
        ? { width: `${zoomScale.value * 100}%`, height: `${zoomScale.value * 100}%` }
        : undefined
));

const place = computed<string>(() => (
    count.value === 0 ? "" : `第 ${currentIndex.value + 1} 张，共 ${count.value} 张`
));

function sameKeys(a: readonly number[], b: readonly number[]): boolean {
    return a.length === b.length && a.every((key, position) => key === b[position]);
}

/**
 * 按 DOM 顺序重排条目。
 * @description 条目可能被重新排序，注册顺序会过时；以列表里实际的子元素为准。
 */
function syncKeys() {
    const list = listRef.value;
    if (list) {
        const fromDom = Array.from(list.querySelectorAll<HTMLElement>("[data-ef-image-item]"))
            .map((element) => Number(element.dataset.efImageItem))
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

function register(meta: ImageViewerItemMeta): number {
    const key = ++seed;
    registry.set(key, meta);
    version.value += 1;
    syncKeys();
    return key;
}

function unregister(key: number) {
    registry.delete(key);
    version.value += 1;
    syncKeys();
}

function positionOf(key: number): number {
    return keys.value.indexOf(key);
}

const viewLabel = computed<string>(() => props.viewLabel);
const ratio = computed<ImageViewerRatio>(() => props.ratio);

/**
 * 打开大图层并停在第几张。
 * @param position 目标下标
 */
function openAt(position: number) {
    setIndex(position);
    zoomScale.value = 1;
    setOpen(true);
}

function close() {
    setOpen(false);
}

/** 只在受控时写内部值；两种情况都通知外部 */
function setIndex(next: number) {
    if (props.index === undefined) {
        innerIndex.value = next;
    }
    emit("update:index", next);
}

provide(IMAGE_VIEWER_CONTEXT, {
    register,
    unregister,
    positionOf,
    ratio,
    viewLabel,
    openAt,
    count
});

/**
 * 翻到某一张。
 * @param next 目标下标；loop 时折回范围内
 */
function go(next: number) {
    if (count.value === 0) {
        return;
    }
    const target = props.loop
        ? ((next % count.value) + count.value) % count.value
        : Math.min(Math.max(next, 0), count.value - 1);
    setIndex(target);
    // 到头了，刚按的翻页钮马上要禁用：焦点交还给大图层，方向键还能翻回去
    const active = document.activeElement;
    if (
        !props.loop &&
        (target === 0 || target === count.value - 1) &&
        active instanceof HTMLElement &&
        active.hasAttribute("data-image-viewer-nav")
    ) {
        stageRef.value?.focus({ preventScroll: true });
    }
}

function markLoaded(position: number) {
    loaded.add(position);
}

/**
 * 点图以外的空处就是关。
 * @param event 鼠标事件
 * @param position 这一张的下标
 */
function onSlideClick(event: MouseEvent, position: number) {
    if (position !== currentIndex.value || zoomed.value) {
        return;
    }
    const target = event.target as Element | null;
    if (target?.closest("img, video, svg, canvas, button, a")) {
        return;
    }
    close();
}

/** 缩放后把视口对准这一张的中心，不然放大看到的是左上角 */
function centerZoom() {
    nextTick(() => {
        const track = trackRef.value;
        const slide = track?.children[currentIndex.value] as HTMLElement | undefined;
        if (!slide) {
            return;
        }
        // 放大后每一张幻灯片自己是滚动容器：横向与纵向都居中
        slide.scrollLeft = (slide.scrollWidth - slide.clientWidth) / 2;
        slide.scrollTop = (slide.scrollHeight - slide.clientHeight) / 2;
    });
}

function zoomTo(next: number) {
    zoomScale.value = Math.min(Math.max(next, ZOOM_LEVELS[0]), ZOOM_LEVELS[ZOOM_LEVELS.length - 1]);
    if (zoomed.value) {
        centerZoom();
    }
}

function zoomIn() {
    const next = ZOOM_LEVELS.find((level) => level > zoomScale.value) ?? ZOOM_LEVELS[ZOOM_LEVELS.length - 1];
    zoomTo(next);
}

function zoomOut() {
    const lower = ZOOM_LEVELS.filter((level) => level < zoomScale.value);
    zoomTo(lower[lower.length - 1] ?? ZOOM_LEVELS[0]);
}

function resetZoom() {
    zoomScale.value = 1;
}

/** 大图层上的键盘：方向键翻页，+ / − 缩放；视频和输入控件自己要用方向键，不抢 */
function onStageKeydown(event: KeyboardEvent) {
    if (event.defaultPrevented) {
        return;
    }
    const target = event.target as Element | null;
    if (target?.closest("video, audio, input, textarea")) {
        return;
    }
    if (props.zoomable && (event.key === "+" || event.key === "=")) {
        event.preventDefault();
        zoomIn();
        return;
    }
    if (props.zoomable && (event.key === "-" || event.key === "_")) {
        event.preventDefault();
        zoomOut();
        return;
    }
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

function onDocumentKeydown(event: KeyboardEvent) {
    if (!isOpen.value || event.key !== "Escape") {
        return;
    }
    event.stopPropagation();
    close();
}

watch(currentIndex, () => {
    zoomScale.value = 1;
});

watch(isOpen, (value) => {
    if (value) {
        zoomScale.value = 1;
    }
});

watch(count, (value) => {
    if (value > 0 && rawIndex.value > value - 1) {
        setIndex(value - 1);
    }
});

onMounted(() => {
    syncKeys();
    document.addEventListener("keydown", onDocumentKeydown);
});

onUpdated(syncKeys);

onBeforeUnmount(() => {
    document.removeEventListener("keydown", onDocumentKeydown);
});
</script>

<template>
    <ul
        ref="listRef"
        class="ef-image-viewer"
        :aria-label="label"
        :data-ratio="ratio"
    >
        <slot />
    </ul>

    <Teleport to="body">
        <Transition name="ef-image-viewer-fade">
            <div
                v-if="isOpen"
                ref="stageRef"
                class="ef-image-viewer__stage"
                data-theme="dark"
                role="dialog"
                aria-modal="true"
                :aria-label="label"
                tabindex="-1"
                @keydown="onStageKeydown"
            >
                <div class="ef-image-viewer__header ef-hatch">
                    <!-- 看得见的计数只给眼睛：同样的话下面的说明区会播报 -->
                    <span
                        v-if="many"
                        class="ef-image-viewer__count"
                        aria-hidden="true"
                    >{{ currentIndex + 1 }} / {{ count }}</span>
                    <button
                        type="button"
                        class="ef-image-viewer__close ef-focus-ring"
                        :aria-label="closeLabel"
                        @click="close"
                    >
                        <Close :size="24" />
                    </button>
                </div>

                <EfViewfinder
                    class="ef-image-viewer__frame"
                    size="md"
                    animate
                >
                    <div
                        ref="trackRef"
                        class="ef-image-viewer__track"
                        :class="{ 'is-zoomed': zoomed }"
                        :style="trackStyle"
                        @scroll="onScroll"
                    >
                        <div
                            v-for="(entry, position) in orderedItems"
                            :key="entry.key"
                            class="ef-image-viewer__slide"
                            role="group"
                            aria-roledescription="幻灯片"
                            :aria-label="`第 ${position + 1} 张，共 ${count} 张`"
                            :inert="position !== currentIndex"
                            :data-current="position === currentIndex ? '' : undefined"
                            :data-loaded="loaded.has(position) ? '' : undefined"
                            @click="onSlideClick($event, position)"
                            @load.capture="markLoaded(position)"
                            @error.capture="markLoaded(position)"
                        >
                            <!-- 只渲染当前这张和左右各一张：二十张图不会一打开就全去取 -->
                            <div
                                v-if="Math.abs(position - currentIndex) <= 1"
                                class="ef-image-viewer__media"
                                :style="position === currentIndex ? mediaStyle : undefined"
                            >
                                <component :is="entry.meta.media" />
                            </div>
                        </div>
                    </div>
                </EfViewfinder>

                <div
                    v-if="many || currentMeta?.title || currentMeta?.description || zoomable"
                    class="ef-image-viewer__footer"
                >
                    <div
                        v-if="many"
                        class="ef-image-viewer__nav"
                    >
                        <button
                            type="button"
                            class="ef-image-viewer__nav-btn ef-focus-ring"
                            data-image-viewer-nav=""
                            :aria-label="previousLabel"
                            :disabled="!loop && currentIndex <= 0"
                            @click="go(currentIndex - 1)"
                        >
                            <ChevronLeft :size="20" />
                        </button>
                        <button
                            type="button"
                            class="ef-image-viewer__nav-btn ef-focus-ring"
                            data-image-viewer-nav=""
                            :aria-label="nextLabel"
                            :disabled="!loop && currentIndex >= count - 1"
                            @click="go(currentIndex + 1)"
                        >
                            <ChevronRight :size="20" />
                        </button>
                    </div>

                    <div
                        class="ef-image-viewer__caption"
                        aria-live="polite"
                    >
                        <span class="ef-image-viewer__sr">{{ place }}</span>
                        <div
                            v-if="currentTitle"
                            class="ef-image-viewer__title"
                        >
                            <component :is="currentTitle" />
                        </div>
                        <div
                            v-if="currentDescription"
                            class="ef-image-viewer__description"
                        >
                            <component :is="currentDescription" />
                        </div>
                    </div>

                    <div
                        v-if="zoomable"
                        class="ef-image-viewer__zoom"
                    >
                        <button
                            type="button"
                            class="ef-image-viewer__zoom-btn ef-focus-ring"
                            aria-label="缩小"
                            :disabled="!canZoomOut"
                            @click="zoomOut"
                        >
                            <Minus :size="16" />
                        </button>
                        <button
                            type="button"
                            class="ef-image-viewer__zoom-value ef-focus-ring"
                            aria-label="恢复原始大小"
                            :disabled="!zoomed"
                            @click="resetZoom"
                        >
                            {{ zoomPercent }}
                        </button>
                        <button
                            type="button"
                            class="ef-image-viewer__zoom-btn ef-focus-ring"
                            aria-label="放大"
                            :disabled="!canZoomIn"
                            @click="zoomIn"
                        >
                            <Plus :size="16" />
                        </button>
                    </div>
                </div>
            </div>
        </Transition>
    </Teleport>
</template>

<style scoped>
.ef-image-viewer {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(7rem, 1fr));
    gap: 0.5rem;
    padding: 0;
    margin: 0;
    color: var(--ef-ink);
    list-style: none;
}

/* ------------------------------------------------------------------ */
/* 大图层：两个主题下都是深色，里面的字、按钮、焦点环都按深色取值         */
/* ------------------------------------------------------------------ */

.ef-image-viewer__stage {
    position: fixed;
    inset: 0;
    z-index: var(--z-overlay);
    display: flex;
    flex-direction: column;
    width: 100%;
    height: 100%;
    color: var(--ef-ink);
    background-color: var(--ef-surface);
    outline: none;
}

/* 和弹窗、抽屉共用同一条深色标题带：抬高一档的底 + 斜纹 + 底边线 */
.ef-image-viewer__header {
    display: flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: flex-end;
    gap: 1rem;
    height: 3.5rem;
    /* 右边只留 4px：关闭钮贴着右边，和上游标题带的关闭位置一致 */
    padding: 0 0.25rem 0 1rem;
    background-color: var(--ef-surface-raised);
    border-bottom: 1px solid var(--ef-line);
}

.ef-image-viewer__count {
    margin-right: auto;
    color: var(--ef-ink-secondary);
    font-family: var(--font-tech);
    font-size: var(--text-sm);
    font-variant-numeric: tabular-nums;
}

.ef-image-viewer__close {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 2.5rem;
    height: 2.5rem;
    padding: 0;
    color: var(--ef-ink);
    cursor: pointer;
    background: transparent;
    border: 0;
    border-radius: var(--radius-sm);
    transition:
        background-color var(--duration-fast) var(--ease-standard),
        transform calc(var(--duration-instant) * 2) var(--ease-standard);
}

.ef-image-viewer__close:hover {
    background-color: var(--ef-surface-muted);
}

.ef-image-viewer__close svg {
    transition: rotate var(--duration-base) var(--ease-standard);
}

.ef-image-viewer__close:hover svg {
    rotate: 90deg;
}

.ef-image-viewer__close:active {
    color: var(--ef-ink-secondary);
    transform: scale(0.96);
}

.ef-image-viewer__frame {
    flex: 1 1 auto;
    min-height: 0;
}

.ef-image-viewer__track {
    position: absolute;
    inset: 0;
    display: flex;
    overflow-x: auto;
    overscroll-behavior-x: contain;
    scroll-snap-type: x mandatory;
    scrollbar-width: none;
}

.ef-image-viewer__track::-webkit-scrollbar {
    display: none;
}

/* 放大后不再吸附翻页：横向滚动用来平移看图 */
.ef-image-viewer__track.is-zoomed {
    scroll-snap-type: none;
}

.ef-image-viewer__slide {
    display: flex;
    flex: 0 0 100%;
    width: 100%;
    height: 100%;
    padding: 1.5rem;
    overflow: hidden;
    scroll-snap-align: start;
}

.ef-image-viewer__track.is-zoomed .ef-image-viewer__slide {
    padding: 0;
    overflow: auto;
    scroll-snap-align: none;
}

.ef-image-viewer__media {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;
    margin: auto;
}

.ef-image-viewer__media :deep(> *) {
    max-width: 100%;
    max-height: 100%;
}

.ef-image-viewer__media :deep(> img),
.ef-image-viewer__media :deep(> video) {
    object-fit: contain;
}

.ef-image-viewer__media :deep(> img) {
    opacity: 1;
    transition: opacity var(--duration-fast) var(--ease-standard);
}

/* 还没取到的图是透明的，取到了淡入——不是"啪"地一下出现 */
.ef-image-viewer__slide:not([data-loaded]) .ef-image-viewer__media :deep(> img) {
    opacity: 0;
}

.ef-image-viewer__footer {
    display: flex;
    flex-shrink: 0;
    flex-wrap: wrap;
    gap: 0.75rem 1.5rem;
    align-items: flex-start;
    padding: 1rem;
    border-top: 1px solid var(--ef-line);
}

.ef-image-viewer__nav {
    display: flex;
    flex-shrink: 0;
    gap: 0.5rem;
}

.ef-image-viewer__nav-btn {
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

.ef-image-viewer__nav-btn:hover:not(:disabled) {
    background-color: var(--color-neutral-200);
}

.ef-image-viewer__nav-btn:active:not(:disabled) {
    background-color: var(--color-neutral-300);
    transform: scale(0.96);
}

.ef-image-viewer__nav-btn:disabled {
    color: var(--color-neutral-400);
    cursor: not-allowed;
}

.ef-image-viewer__caption {
    display: flex;
    flex: 1 1 12rem;
    flex-direction: column;
    gap: 0.25rem;
    min-width: 0;
}

.ef-image-viewer__title {
    margin: 0;
    font-size: var(--text-base);
    font-weight: 700;
    overflow-wrap: anywhere;
}

.ef-image-viewer__description {
    max-height: 6rem;
    margin: 0;
    overflow-y: auto;
    color: var(--ef-ink-secondary);
    font-size: var(--text-sm);
    overflow-wrap: anywhere;
}

.ef-image-viewer__zoom {
    display: flex;
    flex-shrink: 0;
    gap: 0.5rem;
    align-items: center;
    margin-left: auto;
}

.ef-image-viewer__zoom-btn,
.ef-image-viewer__zoom-value {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: 2rem;
    padding: 0 0.5rem;
    color: var(--ef-ink);
    font-family: var(--font-tech);
    font-size: var(--text-xs);
    font-variant-numeric: tabular-nums;
    cursor: pointer;
    background: transparent;
    border: 1px solid var(--ef-line-strong);
    border-radius: var(--radius-xs);
    transition:
        background-color var(--duration-fast) var(--ease-standard),
        transform calc(var(--duration-instant) * 2) var(--ease-standard);
}

.ef-image-viewer__zoom-btn {
    width: 2rem;
    padding: 0;
}

.ef-image-viewer__zoom-value {
    min-width: 3rem;
}

.ef-image-viewer__zoom-btn:hover:not(:disabled),
.ef-image-viewer__zoom-value:hover:not(:disabled) {
    background-color: color-mix(in srgb, var(--ef-ink) 10%, transparent);
}

.ef-image-viewer__zoom-btn:active:not(:disabled),
.ef-image-viewer__zoom-value:active:not(:disabled) {
    transform: scale(0.96);
}

.ef-image-viewer__zoom-btn:disabled,
.ef-image-viewer__zoom-value:disabled {
    color: var(--ef-ink-disabled);
    cursor: not-allowed;
    border-color: var(--ef-line);
}

/* 读屏专用文字 */
.ef-image-viewer__sr {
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

/* 淡入淡出 */
.ef-image-viewer-fade-enter-active,
.ef-image-viewer-fade-leave-active {
    transition: opacity var(--duration-fast) var(--ease-standard);
}

.ef-image-viewer-fade-enter-from,
.ef-image-viewer-fade-leave-to {
    opacity: 0;
}

@media (forced-colors: active) {
    .ef-image-viewer__nav-btn,
    .ef-image-viewer__close,
    .ef-image-viewer__zoom-btn,
    .ef-image-viewer__zoom-value {
        border: 1px solid ButtonText;
    }

    .ef-image-viewer__nav-btn:disabled,
    .ef-image-viewer__zoom-btn:disabled,
    .ef-image-viewer__zoom-value:disabled {
        color: GrayText;
        border-color: GrayText;
    }
}
</style>
