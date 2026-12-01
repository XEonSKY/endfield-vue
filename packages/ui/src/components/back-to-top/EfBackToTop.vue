<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import { useEventListener } from "@vueuse/core";
import { ArrowRight } from "../../icons";

/**
 * 回到顶部。对应 endfield-ui 的 BackToTop。
 * @description 滚过一段才出现的悬浮钮，点了回到最上面，焦点也跟着回去。
 * 默认看整个页面、自己固定在视口右下角；放进某个滚动容器时传 target。
 */
const props = withDefaults(defineProps<{
    /** 看哪个滚动容器、回到谁的顶部；不传就是整个页面（元素或选择器） */
    target?: HTMLElement | string | null;
    /** 滚过多少像素才出现，默认 400 */
    threshold?: number;
    /** 48px（默认）或 40px 见方 */
    size?: "sm" | "md";
    /** 可访问名称 */
    label?: string;
    /** 原生按钮类型 */
    type?: "button" | "submit" | "reset";
}>(), {
    target: null,
    threshold: 400,
    size: "md",
    label: "回到顶部",
    type: "button"
});

const emit = defineEmits<{
    click: [event: MouseEvent];
}>();

const container = ref<HTMLElement | null>(null);
const visible = ref(false);

/**
 * 把 target 解析成元素：字符串按选择器找，元素直接用。
 */
function resolveTarget() {
    const target = props.target;
    if (!target || typeof window === "undefined") {
        container.value = null;
        return;
    }
    if (typeof target === "string") {
        container.value = document.querySelector<HTMLElement>(target);
        return;
    }
    container.value = target;
}

/**
 * 读一次滚动位置，决定按钮露不露出来。
 */
function readScroll() {
    const element = container.value;
    const scrolled = element ? element.scrollTop : window.scrollY;
    visible.value = scrolled > props.threshold;
}

onMounted(() => {
    resolveTarget();
    readScroll();
});

watch(
    () => props.target,
    () => {
        resolveTarget();
        readScroll();
    }
);
watch(
    () => props.threshold,
    readScroll
);

const scrollSource = computed<EventTarget | null>(() => {
    if (typeof window === "undefined") {
        return null;
    }
    return container.value ?? window;
});

useEventListener(scrollSource, "scroll", readScroll, { passive: true });

/**
 * 把焦点交给一个本来不能聚焦的容器：下一次 Tab 从它里面的头上开始。
 * 它不是控件，所以不画焦点环；焦点一走就把临时加的东西收回来。
 * @param node 要接收焦点的元素
 */
function handFocusTo(node: HTMLElement) {
    if (node.hasAttribute("tabindex")) {
        node.focus({ preventScroll: true });
        return;
    }
    const outline = node.style.outline;
    node.setAttribute("tabindex", "-1");
    node.style.outline = "none";
    node.focus({ preventScroll: true });
    node.addEventListener(
        "blur",
        () => {
            node.removeAttribute("tabindex");
            node.style.outline = outline;
        },
        { once: true }
    );
}

/**
 * 回到顶部并转移焦点；"减少动态效果"时直接跳。
 * @param event 原生点击事件
 */
function onClick(event: MouseEvent) {
    emit("click", event);
    if (event.defaultPrevented) {
        return;
    }

    const element = container.value;
    const reduce = typeof window.matchMedia === "function"
        && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const behavior: ScrollBehavior = reduce ? "auto" : "smooth";
    if (element) {
        element.scrollTo({ top: 0, behavior });
    } else {
        window.scrollTo({ top: 0, behavior });
    }

    /* 滚到顶之后这个钮会消失：焦点留在它身上就丢了 */
    handFocusTo(element ?? document.body);
}
</script>

<template>
    <button
        :type="type"
        class="ef-back-to-top ef-focus-ring"
        :class="[`ef-back-to-top--${size}`, { 'is-visible': visible }]"
        :aria-label="label"
        :data-visible="visible ? '' : undefined"
        :data-size="size"
        @click="onClick"
    >
        <ArrowRight
            class="ef-back-to-top__icon"
            aria-hidden="true"
        />
    </button>
</template>

<style scoped>
.ef-back-to-top {
    position: fixed;
    right: calc(1rem + env(safe-area-inset-right));
    bottom: calc(1rem + env(safe-area-inset-bottom));
    z-index: var(--z-float);
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    color: var(--ef-ink-inverse);
    cursor: pointer;
    /* 反转填充：浮在任意内容上，两个主题下都和页面拉得开 */
    background-color: var(--ef-surface-inverse);
    border: 0;
    border-radius: var(--radius-sm);
    box-shadow: var(--shadow-md);
    visibility: hidden;
    opacity: 0;
    /* 出现时从下方 8px 归位；隐藏态也保留位移，收起时才有得过渡 */
    translate: 0 var(--motion-shift-lg);
    transition: opacity var(--duration-fast) var(--ease-standard),
        visibility var(--duration-fast) var(--ease-standard),
        translate var(--duration-base) var(--ease-exit),
        transform var(--duration-instant) var(--ease-standard),
        background-color var(--duration-fast) var(--ease-standard),
        color var(--duration-fast) var(--ease-standard);
}

.ef-back-to-top.is-visible {
    visibility: visible;
    opacity: 1;
    translate: none;
}

.ef-back-to-top:hover {
    color: var(--ef-on-action);
    background-color: var(--ef-action);
}

/* 按压：按钮整体下沉 1px，只动 transform，不改变占位 */
.ef-back-to-top:active {
    color: var(--ef-on-action);
    background-color: var(--ef-action-pressed);
    transform: translateY(1px);
}

.ef-back-to-top:focus-visible {
    outline: 2px solid var(--ef-focus);
    outline-offset: 2px;
}

.ef-back-to-top--sm {
    width: 2.5rem;
    height: 2.5rem;
}

.ef-back-to-top--md {
    width: 3rem;
    height: 3rem;
}

.ef-back-to-top__icon {
    transform: rotate(-90deg);
}

.ef-back-to-top--sm .ef-back-to-top__icon {
    width: 1.25rem;
    height: 1.25rem;
}

.ef-back-to-top--md .ef-back-to-top__icon {
    width: 1.5rem;
    height: 1.5rem;
}
</style>
