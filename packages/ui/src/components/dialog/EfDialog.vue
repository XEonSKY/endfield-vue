<script setup lang="ts">
import { computed, provide, ref, useId, useSlots, watch } from "vue";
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
import { DIALOG_KEY } from "./context";

/**
 * 弹窗。对应 endfield-ui 的 Dialog。
 * @description 深色斜纹标题带 + 点阵底的内容区。打开时焦点移入并被限制在内，
 * 关闭后回到触发元素；背景不可滚动。确认类写 alert：角色是 alertdialog、点遮罩不关。
 */
const props = withDefaults(defineProps<{
    /** 受控展开状态，支持 v-model:open */
    open?: boolean;
    /** 非受控时的初始状态 */
    defaultOpen?: boolean;
    /** 标题，深色标题带里居中；它也是弹窗的可访问名称 */
    title?: string;
    /** 标题下的一段说明，会关联给读屏 */
    description?: string;
    /** 最大宽度 480 / 640 / 1040px，窄屏上通宽 */
    size?: "sm" | "md" | "lg";
    /** 需要用户明确回应的确认：角色 alertdialog，点遮罩不关 */
    alert?: boolean;
    /** 标题下方加一排小方点，纯装饰 */
    ornament?: boolean;
    /** 关闭图标的可访问名称 */
    closeLabel?: string;
    /** 是否显示右上角的关闭图标，默认显示 */
    showClose?: boolean;
    /** 点遮罩是否关闭；alert 模式下强制不关 */
    closeOnOverlay?: boolean;
    /** 是否响应 Esc；alert 模式下仍然可用 */
    closeOnEsc?: boolean;
    /** 打开时焦点落在哪：元素、面板内选择器，或 false 不抢焦点；默认正文 → 行动区 → 关闭钮 */
    initialFocus?: OverlayFocusTarget;
    /** 关闭后焦点回到哪：元素、面板内选择器，或 false 不恢复；默认触发元素 */
    finalFocus?: OverlayFocusTarget;
    /** 追加到弹窗面板上的 class，不改变默认样式 */
    panelClass?: string;
}>(), {
    open: undefined,
    defaultOpen: false,
    title: undefined,
    description: undefined,
    size: "md",
    alert: false,
    ornament: false,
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
    if (props.alert || !props.closeOnOverlay) {
        return;
    }
    close();
}

/** 关闭弹窗；alert 模式下遮罩不关，但 Esc 与关闭图标照常 */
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

// 打开时登记一层 Esc：弹窗里的浮层先关，之后才轮到弹窗自己
useEscapeLayer(isOpen, () => {
    if (props.closeOnEsc) {
        close();
    }
});
</script>

<template>
    <component :is="TriggerSlot" />
    <Teleport to="body">
        <Transition name="ef-scrim">
            <div
                v-if="isOpen"
                class="ef-dialog__scrim"
                :data-theme="scopeTheme"
                aria-hidden="true"
            />
        </Transition>
        <div
            class="ef-dialog__viewport"
            :class="{ 'is-open': isOpen }"
            :data-theme="scopeTheme"
            :data-choice="scopeChoice"
            :aria-hidden="isOpen ? undefined : 'true'"
            @pointerdown="onOverlayPointerdown"
            @click="onOverlayClick"
        >
            <Transition
                name="ef-dialog"
                @before-leave="markLeavingInert"
            >
                <div
                    v-if="isOpen"
                    ref="panel"
                    class="ef-dialog"
                    :class="['ef-dialog--' + size, panelClass]"
                    :role="alert ? 'alertdialog' : 'dialog'"
                    aria-modal="true"
                    :aria-labelledby="hasTitle ? titleId : undefined"
                    :aria-describedby="hasDescription ? descriptionId : undefined"
                    :data-size="size"
                >
                    <div
                        class="ef-dialog__header ef-hatch"
                        data-theme="dark"
                    >
                        <div class="ef-dialog__heading">
                            <h2
                                :id="titleId"
                                class="ef-dialog__title"
                            >
                                <slot name="title">
                                    {{ title }}
                                </slot>
                            </h2>
                            <span
                                v-if="ornament"
                                class="ef-dialog__ornament"
                                aria-hidden="true"
                            >
                                <i
                                    v-for="dot in 6"
                                    :key="dot"
                                />
                            </span>
                        </div>
                        <button
                            v-if="showClose"
                            type="button"
                            class="ef-dialog__close"
                            :aria-label="closeLabel"
                            @click="close"
                        >
                            <Close :size="24" />
                        </button>
                    </div>

                    <div class="ef-dialog__scroll">
                        <div class="ef-dialog__texture ef-dot-grid">
                            <div
                                ref="content"
                                class="ef-dialog__content"
                            >
                                <p
                                    v-if="hasDescription"
                                    :id="descriptionId"
                                    class="ef-dialog__description"
                                >
                                    <slot name="description">
                                        {{ description }}
                                    </slot>
                                </p>
                                <slot />
                            </div>
                            <div
                                v-if="$slots['corner-art']"
                                class="ef-dialog__corner"
                                aria-hidden="true"
                            >
                                <slot name="corner-art" />
                            </div>
                        </div>
                    </div>

                    <div
                        v-if="$slots.footer"
                        ref="footer"
                        class="ef-dialog__footer"
                    >
                        <slot name="footer" />
                    </div>
                </div>
            </Transition>
        </div>
    </Teleport>
</template>

<style scoped>
.ef-dialog__scrim {
    position: fixed;
    inset: 0;
    z-index: var(--z-overlay);
    background-color: var(--ef-scrim);
    pointer-events: none;
}

.ef-dialog__viewport {
    position: fixed;
    inset: 0;
    z-index: var(--z-overlay);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 1rem;
    overflow: hidden;
    pointer-events: none;
}

.ef-dialog__viewport.is-open {
    pointer-events: auto;
}

.ef-dialog {
    position: relative;
    display: flex;
    flex-direction: column;
    width: 100%;
    max-height: 100%;
    min-height: 0;
    color: var(--ef-ink);
    background-color: var(--ef-surface-raised);
    box-shadow: var(--shadow-lg);
    outline: none;
}

.ef-dialog--sm {
    max-width: 30rem;
}

.ef-dialog--md {
    max-width: 40rem;
}

.ef-dialog--lg {
    max-width: 65rem;
}

/* 标题带在亮暗两个主题下都是深色：自己是一块深色局部主题，底再叠斜纹 */
.ef-dialog__header {
    position: relative;
    display: flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    min-height: 4rem;
    padding: 0 3rem;
    border-bottom: 1px solid var(--ef-line);
    background-color: var(--ef-surface-raised);
    color: var(--ef-ink);
}

.ef-dialog__heading {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.375rem;
    padding: 0.75rem 0;
}

.ef-dialog__title {
    margin: 0;
    font-size: var(--text-xl);
    font-weight: 400;
    text-align: center;
    overflow-wrap: anywhere;
}

.ef-dialog__ornament {
    display: flex;
    gap: 0.25rem;
}

.ef-dialog__ornament i {
    display: block;
    width: 0.25rem;
    height: 0.25rem;
    background-color: color-mix(in srgb, var(--ef-ink) 50%, transparent);
}

.ef-dialog__close {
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

.ef-dialog__close svg {
    transition: transform var(--duration-base) var(--ease-standard);
}

.ef-dialog__close:hover svg {
    transform: rotate(90deg);
}

/* 按压：保持垂直居中，再往里收一点；transform 里带上 translateY 才不会跳位 */
.ef-dialog__close:active {
    color: var(--color-neutral-300);
    transform: translateY(-50%) scale(0.96);
}

.ef-dialog__close:focus-visible {
    outline: 2px solid var(--ef-focus);
    outline-offset: -2px;
}

/* 点阵只在正文四周露出一圈 */
.ef-dialog__scroll {
    position: relative;
    flex: 1 1 auto;
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
}

.ef-dialog__texture {
    padding: 1rem;
}

.ef-dialog__content {
    padding: 1.25rem;
    background-color: var(--ef-surface-raised);
    overflow-wrap: anywhere;
}

.ef-dialog__description {
    margin: 0 0 1rem;
    color: var(--ef-ink-secondary);
}

.ef-dialog__corner {
    display: flex;
    align-items: flex-end;
    height: 3rem;
    margin-top: 0.75rem;
    color: var(--ef-ink-tertiary);
    pointer-events: none;
}

.ef-dialog__corner :deep(svg) {
    width: auto;
    height: 100%;
}

.ef-dialog__footer {
    display: flex;
    flex-shrink: 0;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 0.75rem;
    padding: 1rem 1.25rem;
    border-top: 1px solid var(--ef-line);
    background-color: var(--ef-surface-raised);
}

/* 遮罩淡入淡出 */
.ef-scrim-enter-active {
    transition: opacity var(--duration-fast) var(--ease-standard);
}

.ef-scrim-leave-active {
    transition: opacity var(--duration-fast) var(--ease-standard);
}

.ef-scrim-enter-from,
.ef-scrim-leave-to {
    opacity: 0;
}

/* 面板：淡入 200ms，同时从下方上移 8px（300ms）；退场只淡出 */
.ef-dialog-enter-active {
    transition:
        opacity var(--duration-fast) var(--ease-standard),
        translate var(--duration-base) var(--ease-exit);
}

.ef-dialog-enter-from {
    opacity: 0;
    translate: 0 var(--motion-shift-lg);
}

.ef-dialog-leave-active {
    transition: opacity var(--duration-fast) var(--ease-standard);
}

.ef-dialog-leave-to {
    opacity: 0;
}

/* 高对比模式：面板靠边线成形，阴影不画 */
@media (forced-colors: active) {
    .ef-dialog {
        border: 1px solid CanvasText;
        box-shadow: none;
    }
}
</style>
