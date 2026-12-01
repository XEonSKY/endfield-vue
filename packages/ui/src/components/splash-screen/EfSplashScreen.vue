<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from "vue";
import { useScrollLock } from "@vueuse/core";

/**
 * 开屏页。对应 endfield-ui 的 SplashScreen。
 * @description 近黑底，一根贴边的黄色进度条，读数跟着条的末端走；画面偏右是标志，
 * 下面一组微标、一条分隔线和一行标语。就绪后黄色铺满整屏，再整层淡出。
 * 标志与底图都是插槽，库里不带任何图；尺寸跟着所在容器的宽度等比缩放。
 * 只要一块盖住整页的等待、不要这些排场时用 EfLoader。
 */
defineOptions({ name: "EfSplashScreen" });

const props = withDefaults(defineProps<{
    /** 真实进度 0 – 100；不传即不确定进度，也不显示数字 */
    value?: number;
    /** 标志下面的标语，也可用 #tagline 插槽 */
    tagline?: string;
    /** 微标里的微文字，纯氛围，对读屏隐藏 */
    caption?: string;
    /** 读数下面的状态字 */
    status?: string;
    /** 置为 false 开始退场：走满、铺满、淡出，结束后卸载 */
    open?: boolean;
    /** 铺满视口并锁住页面；关掉则铺满所在定位容器 */
    fullscreen?: boolean;
    /** 进度条的可访问名称 */
    label?: string;
    /** 显示标语上方的微标组；传 false 去掉 */
    showDecor?: boolean;
}>(), {
    value: undefined,
    tagline: undefined,
    caption: undefined,
    status: "LOADING",
    open: true,
    fullscreen: true,
    label: "加载中",
    showDecor: true
});

const emit = defineEmits<{
    /** 开始淡出、页面露出来的那一刻：页面自己的入场从这里起 */
    reveal: [];
    /** 淡出结束、已经卸载 */
    exited: [];
}>();

const root = ref<HTMLElement | null>(null);
const mounted = ref(props.open);
const leaving = ref(false);
const revealed = ref(false);

let revealTimer: ReturnType<typeof setTimeout> | undefined;
let exitTimer: ReturnType<typeof setTimeout> | undefined;
let detachTransitions: (() => void) | undefined;

const indeterminate = computed(() => props.value === undefined);
const current = computed(() => {
    if (props.value === undefined) {
        return 0;
    }
    return Math.min(Math.max(props.value, 0), 100);
});
/** 退场先把条走满：就绪就是百分之百，铺满前的那半秒留给它 */
const shown = computed(() => (props.open ? current.value : 100));
const travelling = computed(() => indeterminate.value && props.open);

/** 两个变量一起走：位置用小数，读数用整数 */
const rootStyle = computed<Record<string, string>>(() => ({
    "--ef-splash-progress": String(shown.value),
    "--ef-splash-percent": String(Math.round(shown.value))
}));

/** 默认微标里的方点阵：画成一张图，逐个排元素时小尺寸下间距会忽宽忽窄 */
const dots = [0, 11].flatMap((y) => [0, 11, 22, 33, 44, 55].map((x) => ({ x, y })));

/** 页面露出来了没有：开始淡出的那一刻为真 */
const blocking = computed(() => mounted.value && (props.open || !revealed.value));

const scrollLock = useScrollLock(typeof document === "undefined" ? null : document.documentElement);
watch(
    blocking,
    (value) => {
        scrollLock.value = value;
    },
    { immediate: true }
);

let previousFocus: HTMLElement | null = null;

/** 把焦点还给打开前所在的元素 */
function restoreFocus() {
    const element = previousFocus;
    previousFocus = null;
    if (element && element.isConnected) {
        element.focus({ preventScroll: true });
    }
}

// 整页模式下把焦点收进来；和 Loader 不同，开始退场时不放开，到开始淡出才放
watch(
    [blocking, () => props.fullscreen],
    async ([isBlocking, fullscreen]) => {
        if (!isBlocking || !fullscreen) {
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

/** 通知使用方：页面已经露出来，只发一次 */
function reveal() {
    if (revealed.value) {
        return;
    }
    revealed.value = true;
    emit("reveal");
}

function clearTimers() {
    if (revealTimer !== undefined) {
        clearTimeout(revealTimer);
        revealTimer = undefined;
    }
    if (exitTimer !== undefined) {
        clearTimeout(exitTimer);
        exitTimer = undefined;
    }
    detachTransitions?.();
    detachTransitions = undefined;
}

/** 淡出结束：卸载并通知 */
function finishExit() {
    clearTimers();
    if (!mounted.value) {
        return;
    }
    reveal();
    mounted.value = false;
    leaving.value = false;
    revealed.value = false;
    emit("exited");
}

/**
 * 监听元素的过渡：淡出真正开始的那一刻再通知 reveal，
 * 结束在 opacity 的 transitionend 上（自定义属性的过渡事件会被过滤掉）。
 */
async function listenTransitions() {
    await nextTick();
    const element = root.value;
    if (!element) {
        return;
    }
    const onStart = (event: TransitionEvent) => {
        if (event.target === element && event.propertyName === "opacity") {
            reveal();
        }
    };
    const onEnd = (event: TransitionEvent) => {
        if (event.target === element && event.propertyName === "opacity") {
            finishExit();
        }
    };
    element.addEventListener("transitionstart", onStart);
    element.addEventListener("transitionend", onEnd);
    detachTransitions = () => {
        element.removeEventListener("transitionstart", onStart);
        element.removeEventListener("transitionend", onEnd);
    };
}

watch(
    () => props.open,
    (value) => {
        clearTimers();
        if (value) {
            mounted.value = true;
            leaving.value = false;
            revealed.value = false;
            return;
        }
        if (!mounted.value) {
            return;
        }
        leaving.value = true;
        void listenTransitions();
        // 过渡被"减少动态效果"吞掉时兜底：1.4s 的延迟后开始淡出
        revealTimer = setTimeout(reveal, 1500);
        exitTimer = setTimeout(finishExit, 3200);
    }
);

onBeforeUnmount(() => {
    clearTimers();
    restoreFocus();
});

/** 焦点留在开屏页上，不让 Tab 走到被盖住的内容里 */
function onKeydown(event: KeyboardEvent) {
    if (props.fullscreen && blocking.value && event.key === "Tab") {
        event.preventDefault();
    }
}
</script>

<template>
    <div
        v-if="mounted"
        ref="root"
        class="ef-splash"
        :class="{
            'is-fullscreen': fullscreen,
            'is-leaving': leaving,
            'is-blocking': blocking
        }"
        data-theme="dark"
        :data-state="open ? 'open' : 'closing'"
        tabindex="-1"
        :style="rootStyle"
        @keydown="onKeydown"
    >
        <div class="ef-splash__stage">
            <div
                v-if="$slots.backdrop"
                class="ef-splash__backdrop"
                aria-hidden="true"
            >
                <slot name="backdrop" />
            </div>

            <div
                v-if="$slots.logo"
                class="ef-splash__logo"
            >
                <slot name="logo" />
            </div>

            <div class="ef-splash__meta">
                <template v-if="showDecor">
                    <!-- 三角标：三个朝下的小三角拼成一个倒三角；换成自定义微标时不要 -->
                    <span
                        v-if="!$slots.decor"
                        class="ef-splash__mark"
                        aria-hidden="true"
                    >
                        <svg viewBox="0 0 24 21">
                            <path d="M0 0h11.6L5.8 10zM12.4 0H24l-5.8 10zM6.2 11h11.6L12 21z" />
                        </svg>
                    </span>

                    <div
                        class="ef-splash__decor"
                        aria-hidden="true"
                    >
                        <slot name="decor">
                            <div class="ef-splash__decor-inner">
                                <svg
                                    class="ef-splash__plus"
                                    viewBox="0 0 12 12"
                                    fill="none"
                                    stroke="currentColor"
                                >
                                    <path d="M.5.5h11v11H.5zM6 3v6M3 6h6" />
                                </svg>
                                <p
                                    v-if="caption !== undefined"
                                    class="ef-splash__caption"
                                >
                                    {{ caption }}
                                </p>
                                <svg
                                    class="ef-splash__dots"
                                    viewBox="0 0 62 18"
                                    fill="currentColor"
                                >
                                    <rect
                                        v-for="dot in dots"
                                        :key="`${dot.x}-${dot.y}`"
                                        :x="dot.x"
                                        :y="dot.y"
                                        width="7"
                                        height="7"
                                    />
                                </svg>
                            </div>
                        </slot>
                    </div>
                </template>

                <span
                    class="ef-splash__rule"
                    aria-hidden="true"
                />

                <p
                    v-if="$slots.tagline || tagline !== undefined"
                    class="ef-splash__tagline"
                >
                    <slot name="tagline">
                        {{ tagline }}
                    </slot>
                </p>
            </div>

            <div
                class="ef-splash__bar"
                role="progressbar"
                :aria-label="label"
                :aria-valuemin="0"
                :aria-valuemax="100"
                :aria-valuenow="travelling ? undefined : shown"
            >
                <span
                    v-if="travelling"
                    class="ef-splash__bar-pulse"
                />
                <span
                    v-else
                    class="ef-splash__bar-fill"
                />

                <!-- 读数骑在条的末端上：一条没有高度的基线，数字在线上面，状态字在线下面 -->
                <div
                    class="ef-splash__readout"
                    :class="{ 'is-travelling': travelling }"
                    aria-hidden="true"
                >
                    <p
                        v-if="!indeterminate"
                        class="ef-splash__readout-value"
                    >
                        <span class="ef-splash__tick" />
                        <!-- 数字由计数器画：它跟着补间的整数变量走，脚本不用逐帧去写 -->
                        <span class="ef-splash__number" />
                        <span class="ef-splash__percent-sign">%</span>
                    </p>
                    <p class="ef-splash__readout-status">
                        <span class="ef-splash__status-mark" />
                        {{ status }}
                    </p>
                </div>
            </div>
        </div>

        <!-- 铺满：等条走满再从左往右盖过去 -->
        <span
            v-if="leaving"
            class="ef-splash__fill"
            aria-hidden="true"
        />
    </div>
</template>

<style scoped>
.ef-splash {
    position: absolute;
    inset: 0;
    overflow: hidden;
    container-type: size;
    color: var(--ef-ink);
    background-color: var(--ef-surface);
    outline: none;
    transition:
        --ef-splash-progress 500ms var(--ease-exit),
        --ef-splash-percent 500ms var(--ease-exit);
}

.ef-splash.is-fullscreen {
    position: fixed;
    z-index: var(--z-loader);
}

/* 页面露出来之后不再拦截点击 */
.ef-splash:not(.is-blocking) {
    pointer-events: none;
}

.ef-splash.is-leaving {
    opacity: 0;
    transition:
        --ef-splash-progress 500ms var(--ease-exit),
        --ef-splash-percent 500ms var(--ease-exit),
        opacity 1s var(--ease-standard) 1.4s;
}

/*
 * 一个单位是官网的 1rem：横排是宽度的 1/160，竖排是 1/67.5。
 * 状态字和标语有字号下限，收成两个变量：竖排时下面那一摞从底边往上排，
 * 条要按它们多占的高度往上让。
 */
.ef-splash__stage {
    position: absolute;
    inset: 0;
    --ef-splash-unit: 0.625cqw;
    --_status: max(var(--ef-splash-unit), var(--text-xs));
    --_tagline: max(calc(var(--ef-splash-unit) * 1.5), var(--text-xs));
    /* 减少动态效果时不确定色块停在哪：横排的条沿 y 停，竖排的条沿 x 停 */
    --splash-pulse-stop: translateY(75%);
}

/* 底图铺满整块，随进度从模糊变清晰 */
.ef-splash__backdrop {
    position: absolute;
    inset: 0;
    pointer-events: none;
    filter: blur(calc((100 - var(--ef-splash-progress)) * 0.08px));
}

.ef-splash__backdrop :deep(*) {
    width: 100%;
    height: 100%;
}

.ef-splash__backdrop :deep(img) {
    object-fit: cover;
}

/* 标志：横排放偏右，竖排居中；尺寸跟着容器宽度等比缩放 */
.ef-splash__logo {
    position: absolute;
    top: min(calc(var(--ef-splash-unit) * 27.625), calc(100% - var(--ef-splash-unit) * 44.25));
    left: 64.4531%;
    display: flex;
    align-items: center;
    justify-content: center;
    width: calc(var(--ef-splash-unit) * 16.5);
    height: calc(var(--ef-splash-unit) * 16.75);
}

.ef-splash__logo :deep(img),
.ef-splash__logo :deep(svg) {
    display: block;
    width: 100%;
    height: 100%;
}

.ef-splash__logo :deep(img) {
    object-fit: contain;
}

/* 语义块的定位与上限：放不下时往上收，标语底边至少离底 8.5 个单位 */
.ef-splash__meta {
    position: absolute;
    top: min(calc(var(--ef-splash-unit) * 63.375), calc(100% - var(--ef-splash-unit) * 8.5));
    right: calc(var(--ef-splash-unit) * 2);
    left: 64.4531%;
}

.ef-splash__mark {
    position: absolute;
    top: calc(var(--ef-splash-unit) * -2.5);
    left: calc(var(--ef-splash-unit) * -3.375);
    display: block;
    width: calc(var(--ef-splash-unit) * 1.4375);
    height: calc(var(--ef-splash-unit) * 1.3125);
    pointer-events: none;
}

.ef-splash__mark svg {
    display: block;
    width: 100%;
    height: 100%;
    fill: var(--ef-action);
}

.ef-splash__decor {
    position: absolute;
    bottom: 100%;
    left: 0;
    pointer-events: none;
}

.ef-splash__decor-inner {
    display: flex;
    min-height: calc(var(--ef-splash-unit) * 4);
    flex-direction: column;
    align-items: flex-start;
    justify-content: space-between;
    gap: calc(var(--ef-splash-unit) * 0.5);
    color: var(--color-neutral-600);
}

.ef-splash__plus {
    width: calc(var(--ef-splash-unit) * 1.125);
    height: calc(var(--ef-splash-unit) * 1.125);
}

.ef-splash__caption {
    margin: 0;
    color: var(--ef-ink-tertiary);
    font-family: var(--font-latin);
    font-size: max(calc(var(--ef-splash-unit) * 0.75), var(--text-micro));
    font-weight: 500;
    letter-spacing: var(--tracking-label);
    line-height: 1.2;
    text-transform: uppercase;
    white-space: pre-line;
}

.ef-splash__dots {
    width: calc(var(--ef-splash-unit) * 3.875);
    height: calc(var(--ef-splash-unit) * 1.125);
}

/* 分隔线：两端透明的细线，从语义块向左伸出 */
.ef-splash__rule {
    display: block;
    width: calc(var(--ef-splash-unit) * 70);
    height: 2px;
    margin-top: calc(var(--ef-splash-unit) * 1.25);
    margin-bottom: calc(var(--ef-splash-unit) * 1);
    margin-left: calc(var(--ef-splash-unit) * -21.625);
    background: linear-gradient(
        to right,
        transparent,
        color-mix(in srgb, var(--color-neutral-0) 10%, transparent),
        transparent
    );
}

.ef-splash__tagline {
    margin: 0;
    font-size: var(--_tagline);
    line-height: 1.35;
    overflow-wrap: anywhere;
}

/* 横排：贴左缘的竖条，从顶往下充填 */
.ef-splash__bar {
    position: absolute;
    top: 0;
    left: 0;
    width: calc(var(--ef-splash-unit) * 1.25);
    height: 100%;
}

.ef-splash__bar-fill {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: calc(var(--ef-splash-progress) * 1%);
    background-color: var(--ef-action);
}

.ef-splash__bar-pulse {
    position: absolute;
    inset: 0;
    overflow: hidden;
}

.ef-splash__bar-pulse::after {
    content: "";
    position: absolute;
    top: 0;
    right: 0;
    left: 0;
    height: 40%;
    background-color: var(--ef-action);
    animation: ef-indeterminate-y 1.2s linear infinite alternate;
}

.ef-splash__readout {
    position: absolute;
    top: calc(var(--ef-splash-progress) * 1%);
    left: calc(var(--ef-splash-unit) * 3.125);
    height: 0;
    white-space: nowrap;
}

/* 没有数字时条的末端不在哪：状态字往下让一点，别贴着上沿 */
.ef-splash__readout.is-travelling {
    transform: translateY(calc(var(--ef-splash-unit) * 3));
}

.ef-splash__readout-value {
    position: absolute;
    bottom: calc(var(--ef-splash-unit) * 1.625);
    left: 0;
    margin: 0;
    color: var(--ef-action);
    line-height: 1;
}

.ef-splash__tick {
    display: block;
    width: calc(var(--ef-splash-unit) * 0.5);
    height: calc(var(--ef-splash-unit) * 1.875);
    margin-bottom: calc(var(--ef-splash-unit) * 0.25);
    background-color: var(--ef-action);
    border-radius: calc(var(--ef-splash-unit) * 0.25);
}

.ef-splash__number {
    /* 读数跟着 --ef-splash-percent 补间：写成计数器，数字才会一个一个走 */
    counter-reset: ef-splash var(--ef-splash-percent);
    font-size: calc(var(--ef-splash-unit) * 4.375);
    font-weight: 500;
    font-variant-numeric: tabular-nums;
}

.ef-splash__number::before {
    content: counter(ef-splash);
}

.ef-splash__percent-sign {
    font-size: calc(var(--ef-splash-unit) * 3.25);
}

.ef-splash__readout-status {
    position: absolute;
    top: calc(var(--ef-splash-unit) * -0.5);
    left: 0;
    margin: 0;
    color: var(--ef-ink-tertiary);
    font-size: var(--_status);
    line-height: 1.25;
}

/* 状态字上方的小括号记号 */
.ef-splash__status-mark {
    display: block;
    width: calc(var(--ef-splash-unit) * 1.25);
    height: calc(var(--ef-splash-unit) * 0.5);
    border-right: calc(var(--ef-splash-unit) * 0.5) solid currentColor;
    border-left: calc(var(--ef-splash-unit) * 0.5) solid currentColor;
}

/* 铺满：等条走满（0.5s）再从左侧盖过去，0.6s，先慢后快 */
.ef-splash__fill {
    position: absolute;
    inset: 0;
    z-index: 1;
    pointer-events: none;
    transform-origin: left;
    background-color: var(--ef-action);
    animation: ef-fill var(--duration-slower) cubic-bezier(1, 0, 0.7, 1) 500ms both;
}

/* 竖排：标志居中，条横在底部，读数跟着右端走 */
@container (orientation: portrait) {
    .ef-splash__stage {
        --ef-splash-unit: 1.4815cqw;
        --splash-pulse-stop: translateX(75%);
    }

    .ef-splash__logo {
        top: min(calc(var(--ef-splash-unit) * 50), 41.667%);
        left: 50%;
        width: calc(var(--ef-splash-unit) * 19.3125);
        height: calc(var(--ef-splash-unit) * 20.9375);
        transform: translate(-50%, -50%);
    }

    .ef-splash__meta {
        top: auto;
        right: calc(var(--ef-splash-unit) * 4.625);
        bottom: calc(var(--ef-splash-unit) * 5.75);
        left: calc(var(--ef-splash-unit) * 4.625);
    }

    .ef-splash__mark,
    .ef-splash__caption {
        display: none;
    }

    .ef-splash__bar {
        top: auto;
        bottom: calc(
            var(--ef-splash-unit) * 17.75
            + (var(--_status) - var(--ef-splash-unit)) * 1.25
            + (var(--_tagline) - var(--ef-splash-unit) * 1.5) * 1.35
        );
        left: 0;
        width: 82.4074%;
        height: calc(var(--ef-splash-unit) * 2.5);
    }

    .ef-splash__bar-fill {
        width: calc(var(--ef-splash-progress) * 1%);
        height: 100%;
    }

    .ef-splash__bar-pulse::after {
        top: 0;
        bottom: 0;
        left: 0;
        width: 40%;
        height: auto;
        animation-name: ef-indeterminate;
    }

    .ef-splash__readout {
        top: auto;
        bottom: calc(var(--ef-splash-unit) * -1.75);
        left: calc(var(--ef-splash-progress) * 1%);
        margin-left: calc(var(--ef-splash-unit) * 0.75);
    }

    .ef-splash__readout.is-travelling {
        transform: none;
    }
}

@media (prefers-reduced-motion: reduce) {
    .ef-splash__bar-pulse::after {
        animation: none;
        /* 竖排时条是横的：要沿 x 停住，沿用 y 会把它移出条外看不见 */
        transform: var(--splash-pulse-stop, translateY(75%));
    }

    .ef-splash__fill {
        display: none;
    }
}

/* 高对比模式下底色会被系统换掉：条留一圈线，填充用系统的"选中"色 */
@media (forced-colors: active) {
    .ef-splash__bar {
        outline: 1px solid CanvasText;
        outline-offset: -1px;
    }

    .ef-splash__bar-fill,
    .ef-splash__bar-pulse::after,
    .ef-splash__fill,
    .ef-splash__tick {
        background-color: Highlight;
    }
}
</style>
