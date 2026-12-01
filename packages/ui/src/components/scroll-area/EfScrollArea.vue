<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref, useAttrs } from "vue";
import type { CSSProperties, StyleValue } from "vue";
import { useEventListener, useResizeObserver } from "@vueuse/core";

/**
 * 滚动区。对应 endfield-ui 的 ScrollArea。
 * @description 一块自己能滚的区域，滚动条是画出来的：12px 宽的可抓范围里，
 * 正中一条 1px 的轨、压在轨上的一段 3px 粗条。高度或高度上限由 class 给。
 * 只有真的溢出时才有滚动条，也才是一个能聚焦的区域。
 */
defineOptions({ name: "EfScrollArea", inheritAttrs: false });

const props = withDefaults(defineProps<{
    /** 这一块是什么；能滚的时候它是区域的名称，也是读屏听到的内容 */
    label?: string;
    /** 哪个方向能滚，默认 vertical */
    orientation?: "vertical" | "horizontal" | "both";
}>(), {
    label: undefined,
    orientation: "vertical"
});

const attrs = useAttrs();
const viewport = ref<HTMLDivElement | null>(null);
const content = ref<HTMLDivElement | null>(null);

const metrics = reactive({
    top: 0,
    left: 0,
    scrollHeight: 0,
    clientHeight: 0,
    scrollWidth: 0,
    clientWidth: 0
});

const vertical = computed(() => props.orientation !== "horizontal");
const horizontal = computed(() => props.orientation !== "vertical");

const hasOverflowY = computed(() => vertical.value && metrics.scrollHeight > metrics.clientHeight + 1);
const hasOverflowX = computed(() => horizontal.value && metrics.scrollWidth > metrics.clientWidth + 1);
const scrollable = computed(() => hasOverflowY.value || hasOverflowX.value);

/** 真正在滚的那个元素上的属性；class / style 给外框 */
const viewportAttrs = computed(() => {
    const { class: _class, style: _style, ...rest } = attrs;
    return rest;
});
const rootClass = computed(() => attrs.class as string | undefined);
const rootStyle = computed(() => attrs.style as StyleValue | undefined);
/** 也接受原生 aria-label 写法 */
const accessibleLabel = computed(() => props.label ?? (attrs["aria-label"] as string | undefined));

function sync() {
    const element = viewport.value;
    if (!element) {
        return;
    }
    metrics.top = element.scrollTop;
    metrics.left = element.scrollLeft;
    metrics.scrollHeight = element.scrollHeight;
    metrics.clientHeight = element.clientHeight;
    metrics.scrollWidth = element.scrollWidth;
    metrics.clientWidth = element.clientWidth;
}

useEventListener(viewport, "scroll", sync, { passive: true });
useResizeObserver(viewport, sync);
useResizeObserver(content, sync);

onMounted(sync);

/** 纵向滑块的尺寸与位置，按百分比算，容器变大变小都不用重新量 */
const verticalThumbStyle = computed<CSSProperties>(() => {
    const ratio = metrics.clientHeight / Math.max(metrics.scrollHeight, 1);
    const size = Math.max(ratio * 100, 8);
    const maxScroll = metrics.scrollHeight - metrics.clientHeight;
    const position = maxScroll > 0 ? (metrics.top / maxScroll) * (100 - size) : 0;
    return { height: `${size}%`, top: `${position}%` };
});

const horizontalThumbStyle = computed<CSSProperties>(() => {
    const ratio = metrics.clientWidth / Math.max(metrics.scrollWidth, 1);
    const size = Math.max(ratio * 100, 8);
    const maxScroll = metrics.scrollWidth - metrics.clientWidth;
    const position = maxScroll > 0 ? (metrics.left / maxScroll) * (100 - size) : 0;
    return { width: `${size}%`, left: `${position}%` };
});

type Axis = "y" | "x";

interface DragState {
    axis: Axis;
    start: number;
    scroll: number;
    trackSize: number;
}

let drag: DragState | null = null;

function clamp(value: number): number {
    return Math.min(Math.max(value, 0), 1);
}

/** 点轨道：把滚动位置跳到点下的比例 */
function onTrackDown(axis: Axis, event: PointerEvent) {
    if ((event.target as HTMLElement).closest(".ef-scroll-area__thumb")) {
        return;
    }
    const element = viewport.value;
    if (!element) {
        return;
    }
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    const ratio = clamp(axis === "y"
        ? (event.clientY - rect.top) / rect.height
        : (event.clientX - rect.left) / rect.width);
    if (axis === "y") {
        element.scrollTop = ratio * (element.scrollHeight - element.clientHeight);
    } else {
        element.scrollLeft = ratio * (element.scrollWidth - element.clientWidth);
    }
}

function onDragMove(event: PointerEvent) {
    const element = viewport.value;
    if (!drag || !element) {
        return;
    }
    const delta = (drag.axis === "y" ? event.clientY : event.clientX) - drag.start;
    const span = drag.axis === "y"
        ? element.scrollHeight - element.clientHeight
        : element.scrollWidth - element.clientWidth;
    const amount = drag.trackSize > 0 ? (delta / drag.trackSize) * span : 0;
    if (drag.axis === "y") {
        element.scrollTop = drag.scroll + amount;
    } else {
        element.scrollLeft = drag.scroll + amount;
    }
}

function onDragEnd() {
    drag = null;
    if (typeof window === "undefined") {
        return;
    }
    window.removeEventListener("pointermove", onDragMove);
    window.removeEventListener("pointerup", onDragEnd);
    window.removeEventListener("pointercancel", onDragEnd);
}

function onThumbDown(axis: Axis, event: PointerEvent) {
    const element = viewport.value;
    const track = (event.currentTarget as HTMLElement).parentElement;
    if (!element || !track) {
        return;
    }
    event.preventDefault();
    const trackSize = axis === "y" ? track.clientHeight : track.clientWidth;
    const scrollSize = axis === "y" ? element.scrollHeight : element.scrollWidth;
    const clientSize = axis === "y" ? element.clientHeight : element.clientWidth;
    // 滑块能走的距离是轨道减去滑块自己；按整条轨道算，滑块会跟不上指针
    const thumbRatio = Math.min(Math.max(clientSize / Math.max(scrollSize, 1), 0.08), 1);
    drag = {
        axis,
        start: axis === "y" ? event.clientY : event.clientX,
        scroll: axis === "y" ? element.scrollTop : element.scrollLeft,
        trackSize: Math.max(trackSize * (1 - thumbRatio), 1)
    };
    window.addEventListener("pointermove", onDragMove);
    window.addEventListener("pointerup", onDragEnd);
    window.addEventListener("pointercancel", onDragEnd);
}

onBeforeUnmount(onDragEnd);

defineExpose({ viewport });
</script>

<template>
    <div
        class="ef-scroll-area"
        :class="[
            rootClass,
            {
                'has-overflow-y': hasOverflowY,
                'has-overflow-x': hasOverflowX
            }
        ]"
        :style="rootStyle"
        :data-orientation="orientation"
    >
        <div
            ref="viewport"
            v-bind="viewportAttrs"
            class="ef-scroll-area__viewport ef-focus-ring"
            :role="scrollable ? 'region' : undefined"
            :aria-label="scrollable ? accessibleLabel : undefined"
            :tabindex="scrollable ? 0 : -1"
        >
            <div
                ref="content"
                class="ef-scroll-area__content"
            >
                <slot />
            </div>
        </div>

        <div
            v-if="hasOverflowY"
            class="ef-scroll-area__bar ef-scroll-area__bar--vertical"
            aria-hidden="true"
            @pointerdown="onTrackDown('y', $event)"
        >
            <div
                class="ef-scroll-area__thumb ef-scroll-area__thumb--vertical"
                :style="verticalThumbStyle"
                @pointerdown.stop="onThumbDown('y', $event)"
            />
        </div>

        <div
            v-if="hasOverflowX"
            class="ef-scroll-area__bar ef-scroll-area__bar--horizontal"
            aria-hidden="true"
            @pointerdown="onTrackDown('x', $event)"
        >
            <div
                class="ef-scroll-area__thumb ef-scroll-area__thumb--horizontal"
                :style="horizontalThumbStyle"
                @pointerdown.stop="onThumbDown('x', $event)"
            />
        </div>
    </div>
</template>

<style scoped>
.ef-scroll-area {
    position: relative;
    display: flex;
    min-width: 0;
    min-height: 0;
    flex-direction: column;
    color: var(--ef-ink);
}

.ef-scroll-area__viewport {
    min-height: 0;
    flex: 1;
    overflow: auto;
    scrollbar-width: none;
    -ms-overflow-style: none;
}

.ef-scroll-area__viewport::-webkit-scrollbar {
    display: none;
    width: 0;
    height: 0;
}

.ef-scroll-area[data-orientation="vertical"] .ef-scroll-area__viewport {
    overflow-x: hidden;
}

.ef-scroll-area[data-orientation="horizontal"] .ef-scroll-area__viewport {
    overflow-y: hidden;
}

/* 溢出的那一侧让出滚动条的位置，内容不会被压住 */
.ef-scroll-area.has-overflow-y > .ef-scroll-area__viewport {
    margin-right: 12px;
}

.ef-scroll-area.has-overflow-x > .ef-scroll-area__viewport {
    margin-bottom: 12px;
}

.ef-scroll-area__viewport.ef-focus-ring:focus-visible {
    outline-offset: -2px;
}

.ef-scroll-area__content {
    min-width: 100%;
}

/* 滚动条：12px 宽的一条是能抓、能点的范围 */
.ef-scroll-area__bar {
    position: absolute;
    z-index: 2;
    touch-action: none;
}

.ef-scroll-area__bar--vertical {
    top: 0;
    right: 0;
    bottom: 0;
    width: 12px;
}

.ef-scroll-area.has-overflow-x .ef-scroll-area__bar--vertical {
    bottom: 12px;
}

.ef-scroll-area__bar--horizontal {
    right: 0;
    bottom: 0;
    left: 0;
    height: 12px;
}

.ef-scroll-area.has-overflow-y .ef-scroll-area__bar--horizontal {
    right: 12px;
}

/* 正中一条 1px 的轨 */
.ef-scroll-area__bar--vertical::before {
    position: absolute;
    top: 0;
    bottom: 0;
    left: 50%;
    width: 1px;
    content: "";
    background-color: var(--ef-line);
    transform: translateX(-50%);
}

.ef-scroll-area__bar--horizontal::before {
    position: absolute;
    top: 50%;
    right: 0;
    left: 0;
    height: 1px;
    content: "";
    background-color: var(--ef-line);
    transform: translateY(-50%);
}

.ef-scroll-area__thumb {
    position: absolute;
}

.ef-scroll-area__thumb--vertical {
    width: 100%;
}

.ef-scroll-area__thumb--horizontal {
    height: 100%;
}

/* 压在轨上的一段 3px 粗条，和页内目录、侧轨二级的引线是同一个画法 */
.ef-scroll-area__thumb::before {
    position: absolute;
    content: "";
    background-color: var(--ef-ink-secondary);
    transition:
        background-color var(--duration-fast) var(--ease-standard),
        transform var(--duration-fast) var(--ease-standard);
}

.ef-scroll-area__thumb--vertical::before {
    top: 0;
    bottom: 0;
    left: 50%;
    width: 3px;
    transform: translateX(-50%);
}

.ef-scroll-area__thumb--horizontal::before {
    top: 50%;
    right: 0;
    left: 0;
    height: 3px;
    transform: translateY(-50%);
}

.ef-scroll-area__bar:hover .ef-scroll-area__thumb::before {
    background-color: var(--ef-ink);
}

/* 悬停时 3px 的条变到约 4.8px：用缩放而不是改宽高，不触发重排 */
.ef-scroll-area__bar:hover .ef-scroll-area__thumb--vertical::before {
    transform: translateX(-50%) scaleX(1.6);
}

.ef-scroll-area__bar:hover .ef-scroll-area__thumb--horizontal::before {
    transform: translateY(-50%) scaleY(1.6);
}

.ef-scroll-area__thumb:active::before {
    background-color: var(--ef-ink);
}

/* 高对比模式下背景色会被系统拿掉，滑块换成系统的文字色 */
@media (forced-colors: active) {
    .ef-scroll-area__thumb::before {
        background-color: CanvasText;
    }
}
</style>
