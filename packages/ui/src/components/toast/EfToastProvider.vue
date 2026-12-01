<script setup lang="ts">
import { computed, onBeforeUnmount, provide, ref } from "vue";
import { Close, StatusDanger, StatusInfo, StatusSuccess, StatusWarning } from "../../icons";
import { DEFAULT_TOAST_DURATION, DEFAULT_TOAST_LIMIT, TOAST_KEY } from "./useToast";
import type { ToastAction, ToastApi, ToastItem, ToastOptions, ToastPlacement, ToastTone } from "./types";

/**
 * 轻提示容器。对应 endfield-ui 的 ToastProvider。
 * @description 包在应用最外层，里面的任何地方用 useToast() 弹出。
 * 挂在 <body> 下，自动消失，超过 limit 的排队；四角或上下居中。
 */
const props = withDefaults(defineProps<{
    /** 出现在哪，默认右下角 */
    placement?: ToastPlacement;
    /** 默认停留多久，毫秒；建议 2 – 4 秒 */
    duration?: number;
    /** 同时最多显示几条，其余排队；默认 1，与上游一致 */
    limit?: number;
    /** 提示区域的读屏名称 */
    label?: string;
    /** 关闭按钮的读屏名称 */
    closeLabel?: string;
}>(), {
    placement: "bottom-right",
    duration: DEFAULT_TOAST_DURATION,
    limit: DEFAULT_TOAST_LIMIT,
    label: "通知",
    closeLabel: "关闭"
});

/** 带操作时默认多停一会儿，留出读完再去点的时间 */
const ACTION_DURATION = 8000;
const toneIcons = {
    info: StatusInfo,
    success: StatusSuccess,
    warning: StatusWarning,
    danger: StatusDanger
} as const;
const toneText: Record<Exclude<ToastTone, "neutral">, string> = {
    info: "var(--ef-info)",
    success: "var(--ef-success)",
    warning: "var(--ef-warning)",
    danger: "var(--ef-danger)"
};

let counter = 0;
const active = ref<ToastItem[]>([]);
const queue: ToastItem[] = [];
const timers = new Map<string, ToastTimer>();
/** 指针悬停或键盘焦点落在提示区里：两种情况都暂停倒计时 */
const hovered = ref(false);
const focused = ref(false);
/** 暂停后移出时只继续一次，避免重复启动计时 */
let timersPaused = false;

/** 一条提示的倒计时：remaining 是还能停多久，timeout 只在计时中才有 */
interface ToastTimer {
    remaining: number;
    startedAt: number;
    timeout?: ReturnType<typeof setTimeout>;
}

/** 警告与失败要打断读屏，其余排进礼貌队列（角色与上游一致） */
function isHighPriority(item: ToastItem): boolean {
    return item.tone === "danger" || item.tone === "warning";
}

function shouldPause(): boolean {
    return hovered.value || focused.value;
}

function iconFor(tone: ToastTone) {
    return tone === "neutral" ? null : toneIcons[tone];
}

function colorFor(tone: ToastTone): string {
    return tone === "neutral" ? "inherit" : toneText[tone];
}

function clearTimer(id: string) {
    const timer = timers.get(id);
    if (timer === undefined) {
        return;
    }
    if (timer.timeout !== undefined) {
        clearTimeout(timer.timeout);
    }
    timers.delete(id);
}

function runTimer(id: string) {
    const timer = timers.get(id);
    if (timer === undefined || timer.timeout !== undefined) {
        return;
    }
    timer.startedAt = Date.now();
    timer.timeout = setTimeout(() => {
        dismiss(id);
    }, timer.remaining);
}

function startTimer(item: ToastItem) {
    clearTimer(item.id);
    if (item.duration <= 0) {
        return;
    }
    timers.set(item.id, { remaining: item.duration, startedAt: 0 });
    if (!shouldPause()) {
        runTimer(item.id);
    }
}

/** 暂停所有倒计时，把已经走过的时间从剩余时间里扣掉 */
function pauseTimers() {
    if (timersPaused) {
        return;
    }
    timersPaused = true;
    const now = Date.now();
    for (const timer of timers.values()) {
        if (timer.timeout === undefined) {
            continue;
        }
        clearTimeout(timer.timeout);
        timer.timeout = undefined;
        timer.remaining = Math.max(0, timer.remaining - (now - timer.startedAt));
    }
}

/** 移出后接着剩余时间计时；暂停期间已经到点的直接关掉 */
function resumeTimers() {
    if (!timersPaused) {
        return;
    }
    timersPaused = false;
    const expired: string[] = [];
    for (const [id, timer] of timers) {
        if (timer.timeout !== undefined) {
            continue;
        }
        if (timer.remaining <= 0) {
            expired.push(id);
            continue;
        }
        runTimer(id);
    }
    for (const id of expired) {
        dismiss(id);
    }
}

function syncTimers() {
    if (shouldPause()) {
        pauseTimers();
    } else {
        resumeTimers();
    }
}

function onPointerEnter() {
    hovered.value = true;
    syncTimers();
}

function onPointerLeave() {
    hovered.value = false;
    syncTimers();
}

function onFocusIn() {
    focused.value = true;
    syncTimers();
}

/**
 * 焦点离开提示区时恢复倒计时。
 * @param event 焦点事件；在两条提示之间移动不算离开
 */
function onFocusOut(event: FocusEvent) {
    const next = event.relatedTarget as Node | null;
    const viewport = event.currentTarget as HTMLElement | null;
    if (next && viewport?.contains(next)) {
        return;
    }
    focused.value = false;
    syncTimers();
}

/** 屏幕外的实时区只放警告与失败；焦点在提示区里时读屏直接读可见的那条 */
const highPriority = computed(() => active.value.filter(isHighPriority));

function activate(item: ToastItem) {
    active.value.push(item);
    startTimer(item);
}

/**
 * 弹出一条。
 * @param input 一句话，或完整的参数对象
 * @returns 这条提示的 id
 */
function show(input: string | ToastOptions): string {
    const options: ToastOptions = typeof input === "string" ? { message: input } : input;
    const action: ToastAction | undefined = options.action;
    const id = "ef-toast-" + (++counter);
    const item: ToastItem = {
        id,
        message: options.message,
        tone: options.tone ?? "neutral",
        duration: options.duration ?? (action ? ACTION_DURATION : props.duration),
        action
    };
    if (active.value.length >= props.limit) {
        queue.push(item);
    } else {
        activate(item);
    }
    return id;
}

/**
 * 关掉一条。
 * @param id 目标 id；不传时关掉最近的一条
 */
function dismiss(id?: string) {
    const index = id === undefined
        ? active.value.length - 1
        : active.value.findIndex((item) => item.id === id);
    if (index < 0) {
        return;
    }
    const [removed] = active.value.splice(index, 1);
    if (removed) {
        clearTimer(removed.id);
    }
    const next = queue.shift();
    if (next) {
        activate(next);
    }
}

/** 清空全部提示与队列 */
function clear() {
    for (const item of active.value) {
        clearTimer(item.id);
    }
    active.value.splice(0, active.value.length);
    queue.splice(0, queue.length);
}

const api = show as ToastApi;
api.dismiss = dismiss;
api.clear = clear;

provide(TOAST_KEY, api);

function runAction(item: ToastItem) {
    item.action?.onClick();
    dismiss(item.id);
}

/**
 * 退场中的提示不再可聚焦、也不该被读屏读到。
 * @description 离场过渡期间节点还留在 DOM 里，tabindex 与关闭按钮都还能被 Tab 走到；
 * 先把它从焦点顺序与无障碍树里摘出去，过渡结束由 Vue 移除。
 * @param element 正在离场的提示节点
 */
function onToastLeave(element: Element) {
    const node = element as HTMLElement;
    node.inert = true;
    node.setAttribute("aria-hidden", "true");
}

/**
 * 离场被打断（同一条提示又留在列表里）时撤销屏蔽。
 * @param element 取消离场的提示节点
 */
function onToastLeaveCancelled(element: Element) {
    const node = element as HTMLElement;
    node.inert = false;
    node.removeAttribute("aria-hidden");
}

onBeforeUnmount(() => {
    for (const timer of timers.values()) {
        if (timer.timeout !== undefined) {
            clearTimeout(timer.timeout);
        }
    }
    timers.clear();
});
</script>

<template>
    <slot />
    <Teleport to="body">
        <div
            class="ef-toast-viewport"
            :class="'ef-toast-viewport--' + placement"
            :data-placement="placement"
            role="region"
            :aria-label="label"
            aria-live="polite"
            aria-atomic="false"
            aria-relevant="additions text"
            tabindex="-1"
            @mouseenter="onPointerEnter"
            @mouseleave="onPointerLeave"
            @focusin="onFocusIn"
            @focusout="onFocusOut"
        >
            <TransitionGroup
                name="ef-toast"
                @leave="onToastLeave"
                @leave-cancelled="onToastLeaveCancelled"
            >
                <div
                    v-for="item in active"
                    :key="item.id"
                    class="ef-toast"
                    :class="{ 'is-dismissible': item.action || item.duration === 0 }"
                    data-theme="dark"
                    :data-tone="item.tone"
                    :role="isHighPriority(item) ? 'alertdialog' : 'dialog'"
                    aria-modal="false"
                    :aria-labelledby="item.id + '-message'"
                    :aria-hidden="isHighPriority(item) && !focused ? 'true' : undefined"
                    tabindex="0"
                >
                    <component
                        :is="iconFor(item.tone)"
                        v-if="iconFor(item.tone)"
                        class="ef-toast__icon"
                        :size="16"
                        :style="{ color: colorFor(item.tone) }"
                        aria-hidden="true"
                    />
                    <p
                        :id="item.id + '-message'"
                        class="ef-toast__message"
                    >
                        {{ item.message }}
                    </p>
                    <button
                        v-if="item.action"
                        type="button"
                        class="ef-toast__action"
                        @click="runAction(item)"
                    >
                        {{ item.action.label }}
                    </button>
                    <button
                        v-if="item.action || item.duration === 0"
                        type="button"
                        class="ef-toast__close"
                        :aria-label="closeLabel"
                        @click="dismiss(item.id)"
                    >
                        <Close :size="16" />
                    </button>
                </div>
            </TransitionGroup>
        </div>
        <!-- 警告与失败在焦点不在提示区时用屏幕外的 alert 打断读屏，可见的那条同时 aria-hidden -->
        <div
            v-if="!focused && highPriority.length > 0"
            class="ef-toast-sr"
        >
            <div
                v-for="item in highPriority"
                :key="item.id"
                role="alert"
                aria-atomic="true"
            >
                {{ item.message }}
            </div>
        </div>
    </Teleport>
</template>

<style scoped>
.ef-toast-viewport {
    position: fixed;
    z-index: var(--z-toast);
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    max-width: calc(100vw - 2rem);
    pointer-events: none;
}

.ef-toast-viewport--top-left {
    top: 1.5rem;
    left: 1.5rem;
    align-items: flex-start;
}

.ef-toast-viewport--top-right {
    top: 1.5rem;
    right: 1.5rem;
    align-items: flex-end;
}

.ef-toast-viewport--bottom-left {
    bottom: 1.5rem;
    left: 1.5rem;
    flex-direction: column-reverse;
    align-items: flex-start;
}

.ef-toast-viewport--bottom-right {
    bottom: 1.5rem;
    right: 1.5rem;
    flex-direction: column-reverse;
    align-items: flex-end;
}

.ef-toast-viewport--top-center {
    top: 1.5rem;
    left: 50%;
    align-items: center;
    transform: translateX(-50%);
}

.ef-toast-viewport--bottom-center {
    bottom: 1.5rem;
    left: 50%;
    flex-direction: column-reverse;
    align-items: center;
    transform: translateX(-50%);
}

/* 黑底白字不随主题变：整条是暗色局部主题，图形和焦点环按深色底取值 */
.ef-toast {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    max-width: 100%;
    padding: 0.625rem 1.25rem;
    color: var(--color-white);
    background-color: color-mix(in srgb, var(--color-black) 80%, transparent);
    box-shadow: var(--shadow-sm);
    font-size: var(--text-base);
    line-height: 1.4;
    pointer-events: auto;
}

/* 带操作或常驻的提示才有关闭图标：右侧收到 8px，图标自己的 32px 点击区把边距补回来 */
.ef-toast.is-dismissible {
    padding-right: 0.5rem;
}

.ef-toast__icon {
    flex-shrink: 0;
}

/* 焦点环画在里面：它是按深色底取的颜色，画到外面会压在亮色页面上 */
.ef-toast:focus-visible {
    outline: 2px solid var(--ef-focus);
    outline-offset: -2px;
}

.ef-toast__message {
    min-width: 0;
    margin: 0;
    overflow-wrap: anywhere;
}

.ef-toast__action {
    flex-shrink: 0;
    padding: 0;
    color: var(--ef-accent-ink);
    font: inherit;
    font-size: var(--text-sm);
    font-weight: 500;
    background: transparent;
    border: 0;
    border-bottom: 1px solid currentColor;
    cursor: pointer;
    transition: color var(--duration-fast) var(--ease-standard);
}

.ef-toast__action:active {
    opacity: 0.8;
}

.ef-toast__close {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    width: 2rem;
    height: 2rem;
    padding: 0;
    color: var(--ef-ink-secondary);
    background: transparent;
    border: 0;
    cursor: pointer;
    transition: color var(--duration-fast) var(--ease-standard);
}

.ef-toast__close:hover {
    color: var(--ef-ink);
}

.ef-toast__action:focus-visible,
.ef-toast__close:focus-visible {
    outline: 2px solid var(--ef-focus);
    outline-offset: 2px;
}

/* 只给读屏的副本：警告与失败要打断当前朗读，正文在模板里同步一份 */
.ef-toast-sr {
    position: fixed;
    width: 1px;
    height: 1px;
    margin: -1px;
    padding: 0;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
    border: 0;
}

/* 从下方来（底部位置），顶部位置从上方来；小件：进出都是 200ms */
.ef-toast-enter-active {
    transition:
        opacity var(--duration-fast) var(--ease-standard),
        translate var(--duration-base) var(--ease-exit);
}

.ef-toast-leave-active {
    transition: opacity var(--duration-fast) var(--ease-standard);
}

.ef-toast-leave-active.ef-toast-move {
    transition:
        opacity var(--duration-fast) var(--ease-standard),
        translate var(--duration-base) var(--ease-exit);
}

.ef-toast-enter-from,
.ef-toast-leave-to {
    opacity: 0;
}

.ef-toast-viewport[data-placement^="bottom"] .ef-toast-enter-from {
    translate: 0 var(--motion-shift-lg);
}

.ef-toast-viewport[data-placement^="top"] .ef-toast-enter-from {
    translate: 0 calc(-1 * var(--motion-shift-lg));
}

.ef-toast-move {
    transition: translate var(--duration-base) var(--ease-exit);
}

@media (prefers-reduced-motion: reduce) {
    .ef-toast-enter-from,
    .ef-toast-leave-to {
        translate: none;
    }
}
</style>
