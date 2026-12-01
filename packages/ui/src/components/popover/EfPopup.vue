<script setup lang="ts">
import { computed, nextTick, ref, watch } from "vue";
import type { CSSProperties } from "vue";
import type { Placement } from "@floating-ui/dom";
import { onClickOutside } from "@vueuse/core";
import { useFloating } from "../../composables/useFloating";
import {
    findScopeTheme,
    focusFirstIn,
    resolveFocusTarget,
    markLeavingInert,
    useEscapeLayer,
    type OverlayFocusTarget
} from "./overlay";

/**
 * 浮层基座（内部组件，不对外导出）。
 * @description 本组九个组件共用的定位与行为：挂在 <body> 下、跟随触发元素定位、
 * 进出场动效、局部主题复制、点外关闭、Esc、初始焦点。使用方只负责面板里的内容与语义。
 * 定位统一走 useFloating，面板外观按 variant 在样式里分档。
 */
const props = withDefaults(defineProps<{
    /** 是否展开 */
    open: boolean;
    /** 触发元素；受控且没有触发元素（例如右键菜单的指针锚点）时可传 null */
    reference: HTMLElement | null;
    /** 面板外观：menu 下拉、popover 气泡卡、tooltip 文字提示、flyout 展开条、bare 无皮肤 */
    variant?: "menu" | "popover" | "tooltip" | "flyout" | "bare";
    /** 相对触发元素的位置，默认 bottom-start。只在挂载时读取，切换方向请加 :key */
    placement?: Placement;
    /** 与触发元素的间距 */
    offset?: number;
    /** 面板最小宽度与触发元素一致 */
    matchWidth?: boolean;
    /** inherit 抄最近的局部主题；inverse 取反；dark / light 固定 */
    theme?: "inherit" | "inverse" | "dark" | "light";
    /** 面板角色，如 menu / dialog / tooltip */
    role?: string;
    /** 面板方向；横向菜单要显式声明，否则读屏按竖向处理 */
    ariaOrientation?: "horizontal" | "vertical";
    /** 面板的可访问名称；有可见标题时改用 ariaLabelledby */
    ariaLabel?: string;
    ariaLabelledby?: string;
    ariaDescribedby?: string;
    /** 纯视觉的浮层（悬浮卡）对读屏隐藏 */
    ariaHidden?: boolean;
    /** 同一组浮层（主菜单与它的子菜单）共用一个 id，点在其中任意一块里都不算"点外面" */
    group?: string;
    /** 点面板外面是否关闭 */
    closeOnOutside?: boolean;
    /** 焦点移出面板（且不在触发元素上）时是否关闭；气泡卡片用它实现"焦点移出去就关" */
    closeOnFocusOut?: boolean;
    /** 是否响应 Esc；panel 模式交给面板上的 keydown 处理（菜单自己会处理） */
    closeOnEscape?: boolean;
    escapeScope?: "document" | "panel" | "none";
    /** 打开后焦点落在哪：none 不动，first 第一个可聚焦元素，panel 面板本身 */
    focusOnOpen?: "none" | "first" | "panel";
    /** 关闭后焦点是否回到打开前的元素（焦点仍在面板里时） */
    restoreFocus?: boolean;
    /** 打开后焦点落在哪：元素、面板内选择器，或 false 不抢焦点；不传时按 focusOnOpen */
    initialFocus?: OverlayFocusTarget;
    /** 关闭后焦点回到哪：元素、面板内选择器，或 false 不恢复；不传时按 restoreFocus */
    finalFocus?: OverlayFocusTarget;
    /** 追加到面板上的 class，不改变默认样式 */
    panelClass?: string;
}>(), {
    variant: "bare",
    placement: "bottom-start",
    offset: 8,
    matchWidth: false,
    theme: "inherit",
    role: undefined,
    ariaOrientation: undefined,
    ariaLabel: undefined,
    ariaLabelledby: undefined,
    ariaDescribedby: undefined,
    ariaHidden: false,
    group: undefined,
    closeOnOutside: false,
    closeOnFocusOut: false,
    closeOnEscape: false,
    escapeScope: "document",
    focusOnOpen: "none",
    restoreFocus: false,
    initialFocus: undefined,
    finalFocus: undefined,
    panelClass: undefined
});

const emit = defineEmits<{
    /** 点到了面板外面 */
    outside: [];
    /** 按下了 Esc */
    escape: [];
    /** 面板内任意按键，菜单用来做键盘导航 */
    keydown: [event: KeyboardEvent];
}>();

const panel = ref<HTMLElement | null>(null);
const positionReady = ref(false);

const referenceRef = computed(() => props.reference);
const { x, y, strategy, placement: actualPlacement, update } = useFloating(
    referenceRef,
    panel,
    {
        placement: props.placement,
        offset: props.offset,
        matchWidth: props.matchWidth
    }
);

/** 面板在触发元素的哪一侧，用来决定进场位移方向与皮肤边线 */
const side = computed(() => actualPlacement.value.split("-")[0] ?? "bottom");

const panelStyle = computed<CSSProperties>(() => ({
    position: strategy.value,
    left: `${x.value}px`,
    top: `${y.value}px`,
    zIndex: "var(--z-overlay)",
    // 量出位置之前先透明并挡住指针，但不隐藏：visibility: hidden 的元素无法获得焦点
    opacity: positionReady.value ? undefined : 0,
    pointerEvents: positionReady.value ? undefined : "none"
}));

/**
 * 浮层自己的主题。
 * @description inherit：只抄最近的局部主题；inverse：在所在页面的主题上取反
 * （文字提示是一块和页面相反的颜色）；dark / light 固定。挂在 <body> 下，
 * 不抄的话会一直跟着 <html>，局部暗色块里的浮层就错色了。
 */
const resolvedTheme = computed<"light" | "dark" | undefined>(() => {
    if (props.theme === "dark" || props.theme === "light") {
        return props.theme;
    }
    const scope = findScopeTheme(props.reference);
    if (props.theme === "inherit") {
        return scope ?? undefined;
    }
    const base = scope
        ?? (typeof document !== "undefined" && document.documentElement.dataset.theme === "dark" ? "dark" : "light");
    return base === "dark" ? "light" : "dark";
});

/** 触发元素所在块可能声明了菱形选择方案，菜单复选项要跟着换形 */
const choiceMode = computed(() => (
    props.reference?.closest?.<HTMLElement>("[data-choice]")?.getAttribute("data-choice") ?? undefined
));

/** 展开后等面板挂到 DOM 上再量位置，避免第一帧停在左上角 */
watch(() => props.open, async (open) => {
    if (!open) {
        return;
    }
    positionReady.value = false;
    await nextTick();
    await update();
    positionReady.value = true;
}, { immediate: true });

let previous: HTMLElement | null = null;

// 打开时记录原来的焦点，并按需移进面板；initialFocus 优先于 focusOnOpen
watch(() => props.open, async (open) => {
    if (!open) {
        return;
    }
    previous = document.activeElement as HTMLElement | null;
    if (props.focusOnOpen === "none" && props.initialFocus === undefined) {
        return;
    }
    await nextTick();
    const fallback = props.focusOnOpen === "first"
        ? (focusFirstIn(panel.value) ?? panel.value)
        : props.focusOnOpen === "panel"
            ? panel.value
            : null;
    const target = resolveFocusTarget(panel.value, props.initialFocus, fallback);
    // false 是调用方明确要求"不抢焦点"，不能退回到 focusOnOpen 的默认落点
    if (target === false) {
        return;
    }
    target?.focus({ preventScroll: true });
}, { flush: "post" });

// 关闭发生在 DOM 移除之前（pre），这时还在面板里的选择器仍能查到
watch(() => props.open, (open) => {
    if (open) {
        return;
    }
    const hasFinal = props.finalFocus !== undefined;
    if (!hasFinal && !props.restoreFocus) {
        return;
    }
    const active = document.activeElement as HTMLElement | null;
    const inside = Boolean(panel.value && active && panel.value.contains(active));
    const fallback = props.restoreFocus && inside && previous?.isConnected ? previous : null;
    const target = resolveFocusTarget(panel.value, props.finalFocus, fallback);
    if (target !== false && target !== null) {
        target.focus({ preventScroll: true });
    }
    previous = null;
});

onClickOutside(panel, (event) => {
    if (!props.open || !props.closeOnOutside) {
        return;
    }
    // 子菜单是另一块挂在 <body> 下的面板：点它里面不算点主面板外面
    const target = event.target;
    if (props.group && target instanceof Element) {
        const host = target.closest("[data-ef-popup-group]");
        if (host?.getAttribute("data-ef-popup-group") === props.group) {
            return;
        }
    }
    emit("outside");
}, { ignore: [referenceRef] });

/**
 * 焦点移出面板。触发元素本身算面板的一部分：焦点回到触发按钮时不该关。
 * @param event 面板冒泡上来的 focusout
 */
function onPanelFocusout(event: FocusEvent) {
    if (!props.open || !props.closeOnFocusOut) {
        return;
    }
    const next = event.relatedTarget;
    if (next instanceof Node) {
        if (panel.value?.contains(next) || referenceRef.value?.contains(next)) {
            return;
        }
    }
    emit("outside");
}

function onPanelKeydown(event: KeyboardEvent) {
    if (props.closeOnEscape && props.escapeScope === "panel" && event.key === "Escape") {
        event.stopPropagation();
        emit("escape");
    }
    emit("keydown", event);
}

// 文档级 Esc 只给气泡卡片、文字提示这类；菜单自己在面板上处理，子菜单要分层
useEscapeLayer(computed(() => (
    props.open && props.closeOnEscape && props.escapeScope === "document"
)), () => emit("escape"));

defineExpose({ panel, update });
</script>

<template>
    <Teleport to="body">
        <Transition
            name="ef-popup"
            @before-leave="markLeavingInert"
        >
            <div
                v-if="open"
                ref="panel"
                class="ef-popup"
                :class="[`ef-popup--${variant}`, panelClass]"
                :data-variant="variant"
                :data-side="side"
                :data-theme="resolvedTheme"
                :data-choice="choiceMode"
                :role="role"
                :aria-orientation="ariaOrientation"
                :tabindex="-1"
                :aria-label="ariaLabel"
                :aria-labelledby="ariaLabelledby"
                :aria-describedby="ariaDescribedby"
                :aria-hidden="ariaHidden ? 'true' : undefined"
                :data-ef-popup-group="group"
                :style="panelStyle"
                @keydown="onPanelKeydown"
                @focusout="onPanelFocusout"
            >
                <slot
                    :side="side"
                    :placement="actualPlacement"
                />
            </div>
        </Transition>
    </Teleport>
</template>

<style scoped>
.ef-popup {
    box-sizing: border-box;
    color: var(--ef-ink);
    font-family: var(--font-sans);
    outline: none;
}

/* 面板一族：直角、中性底、1px 线、环境阴影，顶部一条半宽的行动色细条 */
.ef-popup--menu,
.ef-popup--popover {
    background-color: var(--ef-surface-raised);
    border: 1px solid var(--ef-line);
    box-shadow: var(--shadow-sm);
}

.ef-popup--menu::before,
.ef-popup--popover::before {
    content: "";
    position: absolute;
    top: -1px;
    left: -1px;
    z-index: 1;
    width: 50%;
    height: 7px;
    pointer-events: none;
    background-color: var(--ef-action);
    clip-path: polygon(0 0, 100% 0, 100% 3px, 36px 3px, 32px 100%, 28px 3px, 0 3px);
    transform-origin: left;
    transition: transform var(--duration-base) var(--ease-exit);
}

.ef-popup--menu {
    min-width: 10rem;
    padding: 4px 0;
    /* 定位后由 useFloating 写入；没有时退回视口高度 */
    max-height: var(--available-height, calc(100vh - 16px));
    overflow-y: auto;
    overscroll-behavior: contain;
}

.ef-popup--popover {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    width: max-content;
    max-width: min(20rem, var(--available-width, calc(100vw - 16px)));
    max-height: var(--available-height, calc(100vh - 16px));
    padding: 1rem;
    overflow-y: auto;
    overscroll-behavior: contain;
    font-size: var(--text-sm);
    overflow-wrap: anywhere;
}

/* 文字提示：一块和页面相反的颜色，最宽 256px；和小三角一起不带阴影 */
.ef-popup--tooltip {
    max-width: 16rem;
    padding: 0.375rem 0.625rem;
    background-color: var(--ef-surface-raised);
    border: 1px solid transparent;
    font-size: var(--text-sm);
    overflow-wrap: anywhere;
}

/* 展开条：横向一条，靠触发按钮的一侧是 4px 行动色竖条 */
.ef-popup--flyout {
    display: flex;
    align-items: stretch;
    min-height: 2.5rem;
    color: var(--ef-ink-secondary);
    background-color: var(--ef-surface-raised);
    border: 1px solid var(--ef-line);
    box-shadow: var(--shadow-sm);
    clip-path: inset(-12px);
    transition: clip-path var(--duration-base) var(--ease-exit);
}

.ef-popup--flyout[data-side="left"] {
    border-right: 4px solid var(--ef-action);
}

.ef-popup--flyout[data-side="right"] {
    border-left: 4px solid var(--ef-action);
}

/* 进场：淡入 200ms，同时从触发元素那一侧挪过来 4px（300ms）；退场只淡出 */
.ef-popup-enter-active {
    transition:
        opacity var(--duration-fast) var(--ease-standard),
        translate var(--duration-base) var(--ease-exit);
}

.ef-popup-enter-from {
    opacity: 0;
}

.ef-popup-enter-from[data-side="bottom"] {
    translate: 0 calc(-1 * var(--motion-shift));
}

.ef-popup-enter-from[data-side="top"] {
    translate: 0 var(--motion-shift);
}

.ef-popup-enter-from[data-side="left"] {
    translate: var(--motion-shift) 0;
}

.ef-popup-enter-from[data-side="right"] {
    translate: calc(-1 * var(--motion-shift)) 0;
}

.ef-popup-leave-active {
    transition: opacity var(--duration-fast) var(--ease-standard);
}

.ef-popup-leave-to {
    opacity: 0;
}

/* 强调条跟着面板一起伸出来 */
.ef-popup--menu.ef-popup-enter-from::before,
.ef-popup--popover.ef-popup-enter-from::before {
    transform: scaleX(0);
}

/* 文字提示是小件：进出都是 200ms，且没有方向位移的拖尾 */
.ef-popup--tooltip.ef-popup-enter-active {
    transition:
        opacity var(--duration-fast) var(--ease-standard),
        translate var(--duration-fast) var(--ease-standard);
}

/* 展开条拉开靠裁切，不用淡入和位移——缩放会把图标压扁 */
.ef-popup--flyout.ef-popup-enter-active,
.ef-popup--flyout.ef-popup-leave-active {
    transition: clip-path var(--duration-base) var(--ease-exit);
}

.ef-popup--flyout.ef-popup-enter-from,
.ef-popup--flyout.ef-popup-leave-to {
    opacity: 1;
    translate: none;
}

.ef-popup--flyout.ef-popup-enter-from[data-side="right"],
.ef-popup--flyout.ef-popup-leave-to[data-side="right"] {
    clip-path: inset(-12px 100% -12px -12px);
}

.ef-popup--flyout.ef-popup-enter-from[data-side="left"],
.ef-popup--flyout.ef-popup-leave-to[data-side="left"] {
    clip-path: inset(-12px -12px -12px 100%);
}

@media (prefers-reduced-motion: reduce) {
    .ef-popup--menu.ef-popup-enter-from::before {
        transform: none;
    }
}

/* 高对比模式：面板靠边线成形，阴影不画；文字提示的透明边线在这里显形 */
@media (forced-colors: active) {
    .ef-popup--menu,
    .ef-popup--popover,
    .ef-popup--tooltip,
    .ef-popup--flyout {
        border-color: CanvasText;
        box-shadow: none;
    }
}
</style>
