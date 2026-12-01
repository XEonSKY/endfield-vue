<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from "vue";
import { useScrollLock } from "@vueuse/core";

/**
 * 加载页。对应 endfield-ui 的 Loader。
 * @description 近黑底 + 大号等宽百分比 + 一行标语 + 黄色进度条，只用于整页或整块的首次加载。
 * 不伪造进度：内容就绪后立刻把 open 置为 false，不要为了播完动效而等待。
 */
defineOptions({ name: "EfLoader" });

const props = withDefaults(defineProps<{
    /** 真实进度 0 – 100；不传即不确定进度，也不显示数字 */
    value?: number;
    /** 进度下方的一行标语，也可用 #tagline 插槽 */
    tagline?: string;
    /** 置为 false 时遮罩向上滑出，结束后卸载 */
    open?: boolean;
    /** 铺满视口并锁住页面；关掉则铺满所在定位容器 */
    fullscreen?: boolean;
    /** 进度条的可访问名称 */
    label?: string;
}>(), {
    value: undefined,
    tagline: undefined,
    open: true,
    fullscreen: true,
    label: "加载中"
});

const emit = defineEmits<{
    /** 滑出结束、已经卸载 */
    exited: [];
}>();

const root = ref<HTMLElement | null>(null);
const mounted = ref(props.open);
const leaving = ref(false);

let exitTimer: ReturnType<typeof setTimeout> | undefined;
let detachTransition: (() => void) | undefined;

const indeterminate = computed(() => props.value === undefined);
const current = computed(() => {
    if (props.value === undefined) {
        return 0;
    }
    return Math.min(Math.max(props.value, 0), 100);
});
const hasTagline = computed(() => props.tagline !== undefined);

/** 整页模式下才锁滚动：局部遮罩不能锁住整页 */
const locked = computed(() => props.fullscreen && props.open && mounted.value);
// SSR 时没有 document，交给 useScrollLock 的 resolveElement 处理空目标
const scrollLock = useScrollLock(typeof document === "undefined" ? null : document.documentElement);
watch(
    locked,
    (value) => {
        scrollLock.value = value;
    },
    { immediate: true }
);

let previousFocus: HTMLElement | null = null;

/** 把焦点收回加载页；开始退场时立刻还给原来的元素 */
function restoreFocus() {
    const element = previousFocus;
    previousFocus = null;
    if (element && element.isConnected) {
        element.focus({ preventScroll: true });
    }
}

watch(
    [() => props.open, () => props.fullscreen, mounted],
    async ([open, fullscreen, isMounted]) => {
        if (!isMounted || !open || !fullscreen) {
            restoreFocus();
            return;
        }
        await nextTick();
        const element = root.value;
        if (!element || typeof document === "undefined") {
            return;
        }
        previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        element.focus({ preventScroll: true });
    },
    { immediate: true }
);

/** 等滑出的过渡走完再卸载 */
function startExit() {
    leaving.value = true;
    const element = root.value;
    const finish = () => {
        if (!mounted.value) {
            return;
        }
        clearExit();
        mounted.value = false;
        leaving.value = false;
        emit("exited");
    };
    if (!element) {
        finish();
        return;
    }
    const onEnd = (event: TransitionEvent) => {
        if (event.target === element && event.propertyName === "transform") {
            finish();
        }
    };
    element.addEventListener("transitionend", onEnd);
    detachTransition = () => element.removeEventListener("transitionend", onEnd);
    exitTimer = setTimeout(finish, 800);
}

function clearExit() {
    if (exitTimer !== undefined) {
        clearTimeout(exitTimer);
        exitTimer = undefined;
    }
    detachTransition?.();
    detachTransition = undefined;
}

watch(
    () => props.open,
    (value) => {
        clearExit();
        if (value) {
            mounted.value = true;
            leaving.value = false;
            return;
        }
        if (mounted.value) {
            startExit();
        }
    }
);

onBeforeUnmount(() => {
    clearExit();
    restoreFocus();
});

/** 整页加载时焦点留在加载页上，不让 Tab 走到被盖住的内容里 */
function onKeydown(event: KeyboardEvent) {
    if (props.fullscreen && props.open && event.key === "Tab") {
        event.preventDefault();
    }
}
</script>

<template>
    <div
        v-if="mounted"
        ref="root"
        class="ef-loader"
        :class="{ 'is-fullscreen': fullscreen, 'is-closing': !open }"
        :data-state="open ? 'open' : 'closing'"
        tabindex="-1"
        :aria-busy="open || undefined"
        @keydown="onKeydown"
    >
        <div class="ef-loader__panel">
            <p
                v-if="!indeterminate"
                class="ef-loader__value"
                aria-hidden="true"
            >
                <span class="ef-loader__number">{{ Math.round(current) }}</span>
                <span class="ef-loader__percent">%</span>
            </p>

            <p
                v-if="hasTagline || $slots.tagline"
                class="ef-loader__tagline"
            >
                <slot name="tagline">
                    {{ tagline }}
                </slot>
            </p>

            <div
                class="ef-loader__bar"
                role="progressbar"
                :aria-label="label"
                :aria-valuemin="0"
                :aria-valuemax="100"
                :aria-valuenow="indeterminate ? undefined : current"
            >
                <span
                    v-if="indeterminate"
                    class="ef-loader__pulse"
                />
                <span
                    v-else
                    class="ef-loader__fill"
                    :style="{ transform: `scaleX(${current / 100})` }"
                />
            </div>

            <slot />
        </div>
    </div>
</template>

<style scoped>
/*
 * 有意不随主题翻转：加载页是固定的近黑底，
 * 所以这里直接用中性阶而不是语义令牌。
 */
.ef-loader {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    overflow: hidden;
    color: var(--color-neutral-0);
    background-color: var(--color-neutral-950);
    outline: none;
    container-type: inline-size;
    transition: transform var(--duration-slower) var(--ease-emphasis);
}

.ef-loader.is-fullscreen {
    position: fixed;
    z-index: var(--z-loader);
}

.ef-loader.is-closing {
    pointer-events: none;
    transform: translateY(-100%);
}

.ef-loader__panel {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    padding: 1.5rem;
}

.ef-loader__value {
    margin: 0;
    font-family: var(--font-tech);
    font-variant-numeric: tabular-nums;
    line-height: 1;
}

.ef-loader__number {
    font-size: var(--text-4xl);
    font-weight: 500;
}

.ef-loader__percent {
    font-size: var(--text-2xl);
}

.ef-loader__tagline {
    margin: 0;
    font-size: var(--text-base);
}

.ef-loader__bar {
    position: relative;
    height: 0.375rem;
    overflow: hidden;
    background-color: var(--color-neutral-800);
    /* 上游是 rounded-sm（4px），不是 xs */
    border-radius: var(--radius-sm);
}

.ef-loader__fill {
    position: absolute;
    inset: 0;
    background-color: var(--ef-action);
    transform-origin: left;
    transition: transform var(--duration-base) var(--ease-standard);
}

.ef-loader__pulse {
    position: absolute;
    top: 0;
    bottom: 0;
    left: 0;
    width: 40%;
    background-color: var(--ef-action);
    animation: ef-indeterminate 1.2s linear infinite alternate;
}

/* 上游用容器查询：局部遮罩变宽时跟着放大，跟视口无关 */
@container (min-width: 28rem) {
    .ef-loader__panel {
        padding: 2.5rem;
    }

    .ef-loader__number {
        font-size: var(--text-5xl);
    }

    .ef-loader__percent {
        font-size: var(--text-4xl);
    }

    .ef-loader__tagline {
        font-size: var(--text-lg);
    }
}

@media (prefers-reduced-motion: reduce) {
    .ef-loader__pulse {
        animation: none;
        transform: translateX(75%);
    }

    .ef-loader__fill {
        transition: none;
    }
}

/* 高对比模式下底色被系统换掉：轨道留一圈线，填充用系统的"选中"色 */
@media (forced-colors: active) {
    .ef-loader__bar {
        outline: 1px solid CanvasText;
        outline-offset: -1px;
    }

    .ef-loader__fill,
    .ef-loader__pulse {
        background-color: Highlight;
    }
}
</style>
