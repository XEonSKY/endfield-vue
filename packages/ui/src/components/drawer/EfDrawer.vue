<script setup lang="ts">
import { computed, onBeforeUnmount, provide, ref, useId, useSlots, watch } from "vue";
import { useFocusTrap } from "../../composables/useFocusTrap";
import { Close } from "../../icons";
import {
    findScopeTheme,
    focusFirstIn,
    markLeavingInert,
    resolveFocusTarget,
    useControllableOpen,
    useEscapeLayer,
    useOverlayScrollLock,
    useTriggerNode,
    type OverlayFocusTarget
} from "../popover/overlay";
import { DIALOG_KEY } from "../dialog/context";

/**
 * 抽屉。对应 endfield-ui 的 Drawer。
 * @description 从屏幕一侧滑入的面板，左右上下四向；焦点与背景处理和弹窗相同。
 * 在不离开当前页面的前提下查看、编辑一个条目。
 */
const props = withDefaults(defineProps<{
    /** 受控展开状态，支持 v-model:open */
    open?: boolean;
    /** 非受控时的初始状态 */
    defaultOpen?: boolean;
    /** 标题，深色标题带里左对齐；它也是抽屉的可访问名称 */
    title?: string;
    /** 标题下的一段说明，会关联给读屏 */
    description?: string;
    /** 从哪一边滑入，默认 right */
    side?: "right" | "left" | "top" | "bottom";
    /** 侧边抽屉的宽度 320 / 400 / 480px；上下抽屉不用 */
    size?: "sm" | "md" | "lg";
    /** 靠页面内容的一侧加一条行动色细条 */
    accent?: boolean;
    /** 关闭图标的可访问名称 */
    closeLabel?: string;
    /** 是否显示关闭图标 */
    showClose?: boolean;
    /** 点遮罩是否关闭 */
    closeOnOverlay?: boolean;
    /** 是否响应 Esc */
    closeOnEsc?: boolean;
    /** 打开时焦点落在哪：元素、面板内选择器，或 false 不抢焦点；默认正文 → 行动区 → 关闭钮 */
    initialFocus?: OverlayFocusTarget;
    /** 关闭后焦点回到哪：元素、面板内选择器，或 false 不恢复；默认触发元素 */
    finalFocus?: OverlayFocusTarget;
    /** 追加到抽屉面板上的 class，不改变默认样式 */
    panelClass?: string;
}>(), {
    open: undefined,
    defaultOpen: false,
    title: undefined,
    description: undefined,
    side: "right",
    size: "md",
    accent: false,
    closeLabel: "关闭",
    showClose: true,
    closeOnOverlay: true,
    closeOnEsc: true,
    initialFocus: undefined,
    finalFocus: undefined,
    panelClass: undefined
});

const emit = defineEmits<{
    "update:open": [open: boolean];
    open: [];
    close: [];
}>();

const slots = useSlots();
const titleId = useId();
const descriptionId = useId();
const panel = ref<HTMLElement | null>(null);
const content = ref<HTMLElement | null>(null);
const footer = ref<HTMLElement | null>(null);

const { isOpen, setOpen } = useControllableOpen(
    () => props.open,
    (value) => emit("update:open", value),
    props.defaultOpen
);

const hasTitle = computed(() => props.title !== undefined || Boolean(slots.title));
const hasDescription = computed(() => (
    props.description !== undefined || Boolean(slots.description)
));
const _isSideways = computed(() => props.side === "left" || props.side === "right");
const transitionName = computed(() => "ef-drawer-" + props.side);

useFocusTrap(panel, isOpen, {
    // 默认焦点：正文里第一个可聚焦元素，其次行动区，最后交给焦点锁的关闭钮兜底
    initialFocus: () => resolveFocusTarget(
        panel.value,
        props.initialFocus,
        focusFirstIn(content.value) ?? focusFirstIn(footer.value)
    ),
    // 选择器查不到或元素已断开时回落到打开前的元素；false 表示不恢复
    finalFocus: () => resolveFocusTarget(panel.value, props.finalFocus)
});
useOverlayScrollLock(isOpen);

watch(isOpen, (value) => {
    if (value) {
        emit("open");
    } else {
        emit("close");
    }
});

let pressedOnOverlay = false;

function onOverlayPointerdown(event: PointerEvent) {
    pressedOnOverlay = event.target === event.currentTarget;
}

function onOverlayClick(event: MouseEvent) {
    if (!pressedOnOverlay || event.target !== event.currentTarget) {
        return;
    }
    pressedOnOverlay = false;
    if (!props.closeOnOverlay) {
        return;
    }
    close();
}

/** 关闭抽屉 */
function close() {
    setOpen(false);
}

const { triggerRef, TriggerSlot } = useTriggerNode(slots, {
    props: () => ({
        "aria-haspopup": "dialog",
        "aria-expanded": isOpen.value ? "true" : "false",
        onClick: () => setOpen(true)
    })
});

// 触发元素所在块可能有自己的局部主题与选择方案：浮层挂在 <body> 下，要抄过去才不错色
const scopeTheme = computed(() => findScopeTheme(triggerRef.value));
const scopeChoice = computed(() => (
    triggerRef.value?.closest<HTMLElement>("[data-choice]")?.getAttribute("data-choice") ?? undefined
));

provide(DIALOG_KEY, { close });

useEscapeLayer(isOpen, () => {
    if (props.closeOnEsc) {
        close();
    }
});

/* ---------- 滑动手势：按住把手 / 面板朝关闭方向拖 ---------- */

/** 一次滑动的手势状态；用普通变量，避免 pointermove 每一帧都触发响应式更新 */
let swipePointerId: number | null = null;
let swipeStartX = 0;
let swipeStartY = 0;
let swipeActive = false;
let swipeDistance = 0;
/** 刚结束的拖动要吞掉随之而来的 click，防止顺手点到面板里的按钮 */
let suppressClick = false;
/** 滑出关闭时先屏蔽关闭 watch 的样式清理，免得元素在退场途中跳回原位 */
let swipeClosing = false;
let settleTimer: ReturnType<typeof setTimeout> | undefined;

/** 关闭方向：向右 / 向下为正，向左 / 向上为负 */
function swipeSign(): 1 | -1 {
    return props.side === "left" || props.side === "top" ? -1 : 1;
}

/** 拖动轴：左右抽屉看 x，上下抽屉看 y */
function swipeAxis(): "x" | "y" {
    return props.side === "left" || props.side === "right" ? "x" : "y";
}

/** 系统是否要求减少动态效果 */
function prefersReducedMotion(): boolean {
    return typeof window !== "undefined"
        && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function removeSwipeListeners(): void {
    window.removeEventListener("pointermove", onPanelPointermove);
    window.removeEventListener("pointerup", onPanelPointerup);
    window.removeEventListener("pointercancel", onPanelPointercancel);
}

/** 清掉拖动期间写下的行内样式；回弹动画结束后才调用 */
function resetSwipeStyles(): void {
    const element = panel.value;
    if (element) {
        element.style.transform = "";
        element.style.transition = "";
        element.classList.remove("is-dragging");
    }
    swipeActive = false;
    swipeDistance = 0;
    swipePointerId = null;
}

/**
 * 指针按下：记录起点，移动超过一小段且朝关闭方向时才真正进入拖动。
 * 触屏只从把手 / 标题带开始，避免和正文滚动抢手势；鼠标在面板任意处都能拖。
 * @param event 面板上冒泡的 pointerdown
 */
function onPanelPointerdown(event: PointerEvent): void {
    if (!isOpen.value || event.button !== 0 || swipePointerId !== null) {
        return;
    }
    const target = event.target;
    if (event.pointerType === "touch" && target instanceof Element) {
        if (!target.closest(".ef-drawer__handle, .ef-drawer__header")) {
            return;
        }
    }
    swipePointerId = event.pointerId;
    swipeStartX = event.clientX;
    swipeStartY = event.clientY;
    swipeDistance = 0;
    swipeActive = false;
    window.addEventListener("pointermove", onPanelPointermove, { passive: false });
    window.addEventListener("pointerup", onPanelPointerup);
    window.addEventListener("pointercancel", onPanelPointercancel);
}

/**
 * 指针移动：先做方向锁，只认朝关闭方向的位移；横向滑动不接管纵向手势。
 * @param event window 上收到的 pointermove
 */
function onPanelPointermove(event: PointerEvent): void {
    if (event.pointerId !== swipePointerId) {
        return;
    }
    const axis = swipeAxis();
    const sign = swipeSign();
    const dx = event.clientX - swipeStartX;
    const dy = event.clientY - swipeStartY;
    const primary = (axis === "x" ? dx : dy) * sign;
    const cross = Math.abs(axis === "x" ? dy : dx);
    if (!swipeActive) {
        // 6px 起步，且主方向要明显压过另一轴；反方向（往打开方向）不接管
        if (primary <= 6 || primary <= cross) {
            return;
        }
        swipeActive = true;
        suppressClick = true;
        panel.value?.classList.add("is-dragging");
    }
    event.preventDefault();
    swipeDistance = Math.max(0, primary);
    const offset = swipeDistance * sign;
    panel.value?.style.setProperty(
        "transform",
        axis === "x" ? `translate3d(${offset}px, 0, 0)` : `translate3d(0, ${offset}px, 0)`
    );
}

/**
 * 松手：超过阈值就滑出关闭，否则回弹。
 * 阈值取 80px 与面板尺寸 25% 中更易触发的那个；减少动态效果时不做补间。
 * @param event window 上收到的 pointerup
 */
function onPanelPointerup(event: PointerEvent): void {
    if (event.pointerId !== swipePointerId) {
        return;
    }
    removeSwipeListeners();
    if (suppressClick) {
        window.setTimeout(() => {
            suppressClick = false;
        }, 0);
    }
    const element = panel.value;
    if (!swipeActive || !element) {
        resetSwipeStyles();
        return;
    }
    const axis = swipeAxis();
    const sign = swipeSign();
    const rect = element.getBoundingClientRect();
    const size = axis === "x" ? rect.width : rect.height;
    const threshold = Math.min(80, size * 0.25);
    const reduce = prefersReducedMotion();
    if (swipeDistance >= threshold) {
        if (reduce) {
            resetSwipeStyles();
            close();
            return;
        }
        // 先顺着同一方向滑出屏幕，再走正常的关闭流程；元素已经在屏幕外，退场动画不会跳回
        const full = size + 24;
        element.style.transition = "transform var(--duration-base) var(--ease-exit)";
        element.style.transform = axis === "x"
            ? `translate3d(${full * sign}px, 0, 0)`
            : `translate3d(0, ${full * sign}px, 0)`;
        settleTimer = setTimeout(() => {
            swipeClosing = true;
            close();
            swipeActive = false;
            swipeDistance = 0;
            swipePointerId = null;
            element.classList.remove("is-dragging");
            // 退场动画结束后再放开标记；此后元素已被移除，清样式不会造成闪烁
            settleTimer = setTimeout(() => {
                swipeClosing = false;
                settleTimer = undefined;
            }, 320);
        }, 300);
        return;
    }
    if (reduce) {
        resetSwipeStyles();
        return;
    }
    // 没到阈值：回弹到原位
    element.style.transition = "transform var(--duration-base) var(--ease-exit)";
    element.style.transform = "";
    settleTimer = setTimeout(resetSwipeStyles, 300);
}

/** 指针被系统取消（来电、手势被抢）时直接回弹 */
function onPanelPointercancel(event: PointerEvent): void {
    if (event.pointerId !== swipePointerId) {
        return;
    }
    removeSwipeListeners();
    resetSwipeStyles();
}

/**
 * 拖动期间吞掉面板内的 click。
 * @param event 面板捕获阶段收到的 click
 */
function onPanelClickCapture(event: MouseEvent): void {
    if (!suppressClick) {
        return;
    }
    event.preventDefault();
    event.stopPropagation();
}

/** 停掉计时器与监听；关闭或卸载时收尾 */
function cancelSwipe(): void {
    if (settleTimer !== undefined) {
        clearTimeout(settleTimer);
        settleTimer = undefined;
    }
    removeSwipeListeners();
    resetSwipeStyles();
}

// 外部关闭（Esc、点遮罩）时清干净手势；滑出关闭自己会处理，别把元素拉回原位
watch(isOpen, (value) => {
    if (value) {
        return;
    }
    if (swipeClosing) {
        removeSwipeListeners();
        return;
    }
    cancelSwipe();
});

onBeforeUnmount(() => {
    if (settleTimer !== undefined) {
        clearTimeout(settleTimer);
    }
    removeSwipeListeners();
});
</script>

<template>
    <component :is="TriggerSlot" />
    <Teleport to="body">
        <Transition name="ef-scrim">
            <div
                v-if="isOpen"
                class="ef-drawer__scrim"
                :data-theme="scopeTheme"
                aria-hidden="true"
            />
        </Transition>
        <div
            class="ef-drawer__viewport"
            :class="[
                'ef-drawer__viewport--' + side,
                { 'is-open': isOpen }
            ]"
            :data-theme="scopeTheme"
            :data-choice="scopeChoice"
            :aria-hidden="isOpen ? undefined : 'true'"
            @pointerdown="onOverlayPointerdown"
            @click="onOverlayClick"
        >
            <Transition
                :name="transitionName"
                @before-leave="markLeavingInert"
            >
                <div
                    v-if="isOpen"
                    ref="panel"
                    class="ef-drawer"
                    :class="[
                        'ef-drawer--' + side,
                        { 'ef-drawer--accent': accent },
                        panelClass
                    ]"
                    :role="'dialog'"
                    aria-modal="true"
                    :aria-labelledby="hasTitle ? titleId : undefined"
                    :aria-describedby="hasDescription ? descriptionId : undefined"
                    :data-side="side"
                    :data-size="size"
                    @pointerdown="onPanelPointerdown"
                    @click.capture="onPanelClickCapture"
                >
                    <div
                        class="ef-drawer__header ef-hatch"
                        data-theme="dark"
                    >
                        <span
                            v-if="side === 'bottom'"
                            class="ef-drawer__handle"
                            aria-hidden="true"
                        />
                        <h2
                            :id="titleId"
                            class="ef-drawer__title"
                        >
                            <slot name="title">
                                {{ title }}
                            </slot>
                        </h2>
                        <button
                            v-if="showClose"
                            type="button"
                            class="ef-drawer__close"
                            :aria-label="closeLabel"
                            @click="close"
                        >
                            <Close :size="24" />
                        </button>
                    </div>

                    <div
                        ref="content"
                        class="ef-drawer__content"
                    >
                        <p
                            v-if="hasDescription"
                            :id="descriptionId"
                            class="ef-drawer__description"
                        >
                            <slot name="description">
                                {{ description }}
                            </slot>
                        </p>
                        <slot />
                    </div>

                    <div
                        v-if="$slots.footer"
                        ref="footer"
                        class="ef-drawer__footer"
                    >
                        <slot name="footer" />
                    </div>
                </div>
            </Transition>
        </div>
    </Teleport>
</template>

<style scoped>
.ef-drawer__scrim {
    position: fixed;
    inset: 0;
    z-index: var(--z-overlay);
    background-color: var(--ef-scrim);
    pointer-events: none;
}

.ef-drawer__viewport {
    position: fixed;
    inset: 0;
    z-index: var(--z-overlay);
    display: flex;
    overflow: hidden;
    pointer-events: none;
}

.ef-drawer__viewport--right {
    justify-content: flex-end;
}

.ef-drawer__viewport--left {
    justify-content: flex-start;
}

.ef-drawer__viewport--bottom {
    flex-direction: column;
    justify-content: flex-end;
}

.ef-drawer__viewport--top {
    flex-direction: column;
    justify-content: flex-start;
}

.ef-drawer__viewport.is-open {
    pointer-events: auto;
}

.ef-drawer {
    position: relative;
    display: flex;
    flex-direction: column;
    min-height: 0;
    width: 100%;
    color: var(--ef-ink);
    background-color: var(--ef-surface-raised);
    box-shadow: var(--shadow-lg);
    outline: none;
}

/* 拖动中不要过渡，否则面板会慢半拍；同时禁掉文字选择 */
.ef-drawer.is-dragging {
    user-select: none;
    transition: none;
}

.ef-drawer--right,
.ef-drawer--left {
    height: 100%;
}

.ef-drawer--right[data-size="sm"],
.ef-drawer--left[data-size="sm"] {
    max-width: 20rem;
}

.ef-drawer--right[data-size="md"],
.ef-drawer--left[data-size="md"] {
    max-width: 25rem;
}

.ef-drawer--right[data-size="lg"],
.ef-drawer--left[data-size="lg"] {
    max-width: 30rem;
}

.ef-drawer--top,
.ef-drawer--bottom {
    max-height: 85dvh;
}

/* 靠页面内容的一侧一条 4px 行动色 */
.ef-drawer--accent.ef-drawer--right {
    border-left: 4px solid var(--ef-action);
}

.ef-drawer--accent.ef-drawer--left {
    border-right: 4px solid var(--ef-action);
}

.ef-drawer--accent.ef-drawer--top {
    border-bottom: 4px solid var(--ef-action);
}

.ef-drawer--accent.ef-drawer--bottom {
    border-top: 4px solid var(--ef-action);
}

.ef-drawer__header {
    position: relative;
    display: flex;
    flex-shrink: 0;
    align-items: center;
    min-height: 3rem;
    padding: 0 3rem 0 1rem;
    border-bottom: 1px solid var(--ef-line);
    background-color: var(--ef-surface-raised);
    color: var(--ef-ink);
}

.ef-drawer--bottom .ef-drawer__header {
    padding-top: 0.5rem;
}

.ef-drawer__handle {
    position: absolute;
    top: 0.375rem;
    left: 50%;
    width: 2rem;
    height: 0.25rem;
    background-color: var(--ef-line-strong);
    cursor: grab;
    /* 把手要独占纵向手势，否则浏览器会把它当成页面滚动 */
    touch-action: none;
    transform: translateX(-50%);
    transition: background-color var(--duration-fast) var(--ease-standard);
}

/* 悬停时加深，暗示这一条可以往下拖 */
.ef-drawer__handle:hover {
    background-color: var(--ef-ink-tertiary);
}

.ef-drawer__title {
    margin: 0;
    padding: 0.625rem 0;
    font-size: var(--text-lg);
    font-weight: 400;
    overflow-wrap: anywhere;
}

.ef-drawer__close {
    position: absolute;
    top: 50%;
    right: 0.25rem;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 2.5rem;
    height: 2.5rem;
    padding: 0;
    color: var(--ef-ink);
    background: transparent;
    border: 0;
    cursor: pointer;
    transform: translateY(-50%);
    transition: color var(--duration-fast) var(--ease-standard),
        transform var(--duration-instant) var(--ease-standard);
}

.ef-drawer__close svg {
    transition: transform var(--duration-base) var(--ease-standard);
}

.ef-drawer__close:hover svg {
    transform: rotate(90deg);
}

.ef-drawer__close:active {
    color: var(--color-neutral-300);
    transform: translateY(-50%) scale(0.96);
}

.ef-drawer__close:focus-visible {
    outline: 2px solid var(--ef-focus);
    outline-offset: -2px;
}

.ef-drawer__content {
    flex: 1 1 auto;
    min-height: 0;
    padding: 1rem;
    overflow-y: auto;
    overscroll-behavior: contain;
    overflow-wrap: anywhere;
}

.ef-drawer__description {
    margin: 0 0 1rem;
    color: var(--ef-ink-secondary);
}

.ef-drawer__footer {
    display: flex;
    flex-shrink: 0;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 0.75rem;
    padding: 0.75rem 1rem;
    border-top: 1px solid var(--ef-line);
}

/* 遮罩淡入淡出 */
.ef-scrim-enter-active,
.ef-scrim-leave-active {
    transition: opacity var(--duration-fast) var(--ease-standard);
}

.ef-scrim-enter-from,
.ef-scrim-leave-to {
    opacity: 0;
}

/* 从所在边缘整块滑入、滑出 */
.ef-drawer-right-enter-active,
.ef-drawer-right-leave-active,
.ef-drawer-left-enter-active,
.ef-drawer-left-leave-active,
.ef-drawer-top-enter-active,
.ef-drawer-top-leave-active,
.ef-drawer-bottom-enter-active,
.ef-drawer-bottom-leave-active {
    transition: translate var(--duration-base) var(--ease-exit);
}

.ef-drawer-right-enter-from,
.ef-drawer-right-leave-to {
    translate: 100% 0;
}

.ef-drawer-left-enter-from,
.ef-drawer-left-leave-to {
    translate: -100% 0;
}

.ef-drawer-top-enter-from,
.ef-drawer-top-leave-to {
    translate: 0 -100%;
}

.ef-drawer-bottom-enter-from,
.ef-drawer-bottom-leave-to {
    translate: 0 100%;
}

/* 高对比模式：面板靠边线成形，阴影不画 */
@media (forced-colors: active) {
    .ef-drawer {
        border: 1px solid CanvasText;
        box-shadow: none;
    }
}
</style>
