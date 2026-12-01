<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from "vue";
import { Close, StatusDanger, StatusInfo, StatusSuccess, StatusWarning } from "../../icons";
import type { AlertTone } from "./types";

/**
 * 提示条。对应 endfield-ui 的 Alert。
 * @description 页面内的一条常驻消息：左缘一条色调色条 + 同色图标，底色中性。
 * 关闭只发事件，是否收起由使用方通过 v-model:open 决定；收完再卸载。
 */
defineOptions({ name: "EfAlert" });

const props = withDefaults(defineProps<{
    /** 色调：只点亮左缘色条与图标，底色保持中性 */
    tone?: AlertTone;
    /** 加粗的一行标题，也可用 #title 插槽 */
    title?: string;
    /** 显示 / 收起；关闭按钮只通知，真正收起由使用方切换 */
    open?: boolean;
    /** 显示右侧关闭按钮 */
    closable?: boolean;
    /** 关闭按钮的可访问名称 */
    closeLabel?: string;
    /** 是否显示色调图标，也可用 #icon 插槽替换 */
    showIcon?: boolean;
}>(), {
    tone: "info",
    title: undefined,
    open: true,
    closable: false,
    closeLabel: "关闭",
    showIcon: true
});

const emit = defineEmits<{
    /** 点了关闭按钮；此时还没有收起 */
    close: [];
    /** 收起动画结束、已经从 DOM 移除 */
    exited: [];
    /** 配合 v-model:open 使用 */
    "update:open": [open: boolean];
}>();

/** 配色对应的默认图标：方框、圆、三角、菱形，外形本身也承担含义 */
const toneIcon = computed(() => ({
    info: StatusInfo,
    success: StatusSuccess,
    warning: StatusWarning,
    danger: StatusDanger
}[props.tone]));

const role = computed(() => (props.tone === "danger" || props.tone === "warning" ? "alert" : "status"));

const root = ref<HTMLElement | null>(null);
const mounted = ref(props.open);
const leaving = ref(false);
/** 收起过程中逐帧写上的内联样式：高度、内边距、边线、外边距一起过渡到"不在了" */
const collapseStyle = ref<Record<string, string>>({});

let exitTimer: ReturnType<typeof setTimeout> | undefined;
let detachTransition: (() => void) | undefined;
/** 先把起点写进渲染、下一帧再写终点的那一次调度 */
let startFrame: number | undefined;

/** 清理退出计时器、逐帧调度与过渡监听，避免重复卸载 */
function clearPending() {
    if (exitTimer !== undefined) {
        clearTimeout(exitTimer);
        exitTimer = undefined;
    }
    if (startFrame !== undefined) {
        cancelAnimationFrame(startFrame);
        startFrame = undefined;
    }
    detachTransition?.();
    detachTransition = undefined;
}

/** 卸载并通知：只触发一次 */
function finishExit() {
    clearPending();
    if (!mounted.value) {
        return;
    }
    mounted.value = false;
    leaving.value = false;
    collapseStyle.value = {};
    emit("exited");
}

/**
 * 收起：先量出当前高度作为起点，再把高度等折成 0，过渡结束后卸载。
 * @description 父容器是纵向 flex / grid 时，元素消失还会少一个行距，
 * 所以下外边距收到负的行距，卸载那一刻后面的内容不会跳一下。
 */
async function startExit() {
    const element = root.value;
    if (!element) {
        finishExit();
        return;
    }

    let gap = 0;
    const parent = element.parentElement;
    if (parent) {
        const layout = getComputedStyle(parent);
        const stacked = layout.display.includes("grid")
            || (layout.display.includes("flex") && layout.flexDirection.startsWith("column"));
        if (stacked) {
            gap = Number.parseFloat(layout.rowGap) || 0;
        }
    }

    const startHeight = element.getBoundingClientRect().height;
    leaving.value = true;
    collapseStyle.value = { height: `${startHeight}px` };
    await nextTick();

    // 让起点先落进渲染，再写终点，过渡才会真的发生。
    // 中途又被打开时这一帧已经取消；再守一次，免得把打开着的提示条压没
    startFrame = requestAnimationFrame(() => {
        startFrame = undefined;
        if (!leaving.value) {
            return;
        }
        collapseStyle.value = {
            height: "0px",
            minHeight: "0px",
            paddingTop: "0px",
            paddingBottom: "0px",
            borderTopWidth: "0px",
            borderBottomWidth: "0px",
            marginTop: "0px",
            marginBottom: `${-gap}px`,
            opacity: "0"
        };
    });

    const onEnd = (event: TransitionEvent) => {
        if (event.target === element && event.propertyName === "height") {
            finishExit();
        }
    };
    element.addEventListener("transitionend", onEnd);
    detachTransition = () => element.removeEventListener("transitionend", onEnd);

    // 过渡被"减少动态效果"或父级 display:none 吃掉时兜底
    exitTimer = setTimeout(finishExit, 420);
}

watch(
    () => props.open,
    (value) => {
        clearPending();
        if (value) {
            mounted.value = true;
            leaving.value = false;
            collapseStyle.value = {};
            return;
        }
        if (mounted.value) {
            void startExit();
        }
    }
);

onBeforeUnmount(clearPending);

/** 关闭按钮：先通知，再由使用方决定是否把 open 置为 false */
function onClose() {
    emit("close");
    emit("update:open", false);
}
</script>

<template>
    <div
        v-if="mounted"
        ref="root"
        class="ef-alert"
        :class="[`ef-alert--${tone}`, { 'is-leaving': leaving }]"
        :style="collapseStyle"
        :role="role"
        :data-tone="tone"
        :inert="leaving || undefined"
    >
        <span
            v-if="showIcon"
            class="ef-alert__icon"
            aria-hidden="true"
        >
            <slot name="icon">
                <component
                    :is="toneIcon"
                    :size="20"
                />
            </slot>
        </span>

        <div class="ef-alert__content">
            <p
                v-if="title || $slots.title"
                class="ef-alert__title"
            >
                <slot name="title">
                    {{ title }}
                </slot>
            </p>
            <div
                v-if="$slots.default"
                class="ef-alert__body"
                :class="{ 'is-secondary': Boolean(title || $slots.title) }"
            >
                <slot />
            </div>
        </div>

        <div
            v-if="$slots.action"
            class="ef-alert__action"
        >
            <slot name="action" />
        </div>

        <button
            v-if="closable"
            type="button"
            class="ef-alert__close ef-focus-ring"
            :aria-label="closeLabel"
            @click="onClose"
        >
            <Close :size="16" />
        </button>
    </div>
</template>

<style scoped>
.ef-alert {
    display: flex;
    align-items: flex-start;
    gap: 0.75rem;
    padding: 0.75rem;
    color: var(--ef-ink);
    font-size: var(--text-sm);
    background-color: var(--ef-surface-raised);
    border-left: 4px solid var(--ef-info);
    animation: ef-fade-in var(--duration-fast) var(--ease-exit);
}

/* 四种色调用四种外形：外观本身就在说话，不靠颜色分辨 */
.ef-alert--info {
    border-left-color: var(--ef-info);
}

.ef-alert--success {
    border-left-color: var(--ef-success);
}

.ef-alert--warning {
    border-left-color: var(--ef-warning);
}

.ef-alert--danger {
    border-left-color: var(--ef-danger);
}

.ef-alert__icon {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    color: var(--ef-info);
}

.ef-alert--success .ef-alert__icon {
    color: var(--ef-success);
}

.ef-alert--warning .ef-alert__icon {
    color: var(--ef-warning);
}

.ef-alert--danger .ef-alert__icon {
    color: var(--ef-danger);
}

.ef-alert__content {
    min-width: 0;
    flex: 1;
    overflow-wrap: anywhere;
}

.ef-alert__title {
    margin: 0;
    font-weight: 500;
}

.ef-alert__body.is-secondary {
    margin-top: 0.125rem;
    color: var(--ef-ink-secondary);
}

.ef-alert__action {
    flex-shrink: 0;
}

.ef-alert__close {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    width: 2rem;
    height: 2rem;
    margin: -0.375rem -0.25rem -0.375rem 0;
    color: var(--ef-ink-secondary);
    cursor: pointer;
    background: transparent;
    border: 0;
    transition:
        background-color var(--duration-fast) var(--ease-standard),
        color var(--duration-fast) var(--ease-standard);
}

.ef-alert__close:hover {
    color: var(--ef-ink);
    background-color: color-mix(in srgb, var(--ef-ink) 5%, transparent);
}

.ef-alert__close:active {
    background-color: color-mix(in srgb, var(--ef-ink) 10%, transparent);
}

/* 收起：高度、内边距、边线、外边距与不透明度同时走 */
.ef-alert.is-leaving {
    overflow: hidden;
    pointer-events: none;
    transition:
        height var(--duration-fast) var(--ease-standard),
        padding var(--duration-fast) var(--ease-standard),
        margin var(--duration-fast) var(--ease-standard),
        border-width var(--duration-fast) var(--ease-standard),
        opacity var(--duration-fast) var(--ease-standard);
}

/* 高对比模式下底色会被系统替换，左缘色条可能看不见：留一圈轮廓 */
@media (forced-colors: active) {
    .ef-alert {
        outline: 1px solid CanvasText;
        outline-offset: -1px;
    }
}
</style>
