<script setup lang="ts">
import { computed, inject, onBeforeUnmount, useAttrs } from "vue";
import { Check, StatusDanger } from "../../icons";
import { STEPS_KEY, type StepStatus } from "./types";

/**
 * 步骤条里的一步。对应 endfield-ui 的 Step。
 * @description 状态由它在 Steps 里的位置和 current 算出来；有 href 或是按钮时，
 * 点击范围铺满整步，方便回到做过的步骤。
 */
defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<{
    /** 标题 */
    title?: string;
    /** 标题下的说明 */
    description?: string;
    /** 这一步有东西没填对：节点换成警示图标，读屏多听到一句"有误" */
    invalid?: boolean;
    /** 传了就渲染成链接 */
    href?: string;
    target?: string;
    rel?: string;
}>(), {
    title: undefined,
    description: undefined,
    invalid: false,
    href: undefined,
    target: undefined,
    rel: undefined
});

const attrs = useAttrs();
const context = inject(STEPS_KEY, null);
const id = Symbol("ef-step");

if (context) {
    context.register(id);
    onBeforeUnmount(() => context.unregister(id));
}

const index = computed<number>(() => context?.indexOf(id) ?? -1);
const status = computed<StepStatus>(() => {
    const current = context?.current.value ?? 0;
    if (index.value < 0 || index.value > current) {
        return "upcoming";
    }
    return index.value < current ? "done" : "current";
});

/** 读屏听到的状态：节点和线都是画给眼睛看的 */
const spoken = computed<string>(() => {
    const labels = context?.labels.value;
    if (!labels) {
        return "";
    }
    const state = status.value === "done"
        ? labels.done
        : status.value === "current"
            ? labels.current
            : "";
    return [state, props.invalid ? labels.invalid : ""].filter(Boolean).join("，");
});

const isLink = computed<boolean>(() => props.href !== undefined);
const hasClickListener = computed<boolean>(() => typeof attrs.onClick === "function");
const buttonMode = computed<boolean>(() => !isLink.value && hasClickListener.value);
const interactive = computed<boolean>(() => isLink.value || buttonMode.value);

const number = computed<string>(() => String(Math.max(index.value, 0) + 1).padStart(2, "0"));

/** 去掉要单独处理的属性，其余原样落在 li 上 */
const listAttrs = computed(() => {
    const {
        class: _class,
        style: _style,
        onClick: _onClick,
        ...rest
    } = attrs;
    return rest;
});

/**
 * 把点击交给调用方挂在 Step 上的监听器。
 * @param event 原生点击事件
 */
function onControlClick(event: MouseEvent) {
    const handler = attrs.onClick as ((event: MouseEvent) => void) | undefined;
    handler?.(event);
}
</script>

<template>
    <li
        v-bind="listAttrs"
        class="ef-steps__step"
        :class="[attrs.class, { 'is-interactive': interactive }]"
        :style="attrs.style as any"
        :data-status="status"
        :data-invalid="invalid ? '' : undefined"
        :aria-current="status === 'current' ? 'step' : undefined"
    >
        <span
            class="ef-steps__rail"
            aria-hidden="true"
        >
            <span class="ef-steps__node">
                <StatusDanger
                    v-if="invalid"
                    class="ef-steps__node-icon"
                />
                <Check
                    v-else-if="status === 'done'"
                    class="ef-steps__node-icon"
                />
                <template v-else>{{ number }}</template>
            </span>
            <span
                class="ef-steps__line"
                :class="{ 'is-done': status === 'done' }"
            />
        </span>

        <div class="ef-steps__body">
            <div class="ef-steps__title">
                <a
                    v-if="isLink"
                    class="ef-steps__hit"
                    :href="href"
                    :target="target"
                    :rel="rel"
                    @click="onControlClick"
                >
                    <span
                        v-if="spoken"
                        class="ef-steps__sr"
                    >{{ `${spoken}：` }}</span>
                    <slot>{{ title }}</slot>
                </a>
                <button
                    v-else-if="buttonMode"
                    type="button"
                    class="ef-steps__hit"
                    @click="onControlClick"
                >
                    <span
                        v-if="spoken"
                        class="ef-steps__sr"
                    >{{ `${spoken}：` }}</span>
                    <slot>{{ title }}</slot>
                </button>
                <span
                    v-else
                    class="ef-steps__hit is-static"
                >
                    <span
                        v-if="spoken"
                        class="ef-steps__sr"
                    >{{ `${spoken}：` }}</span>
                    <slot>{{ title }}</slot>
                </span>
            </div>
            <div
                v-if="description !== undefined || $slots.description"
                class="ef-steps__description"
            >
                <slot name="description">
                    {{ description }}
                </slot>
            </div>
        </div>
    </li>
</template>

<style scoped>
.ef-steps__step {
    position: relative;
    display: flex;
    min-width: 0;
    /* 宿主页面的 li 间距不该漏进步骤条，否则每一步会各差 8px */
    margin: 0;
    gap: 0.75rem;
}

.ef-steps__rail {
    display: flex;
    flex-shrink: 0;
    flex-direction: column;
    align-items: center;
}

.ef-steps__node {
    display: flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    color: var(--ef-ink-secondary);
    font-family: var(--font-tech);
    font-size: var(--text-xs);
    line-height: 1;
    background-color: transparent;
    border: 1px solid var(--ef-line-strong);
    font-variant-numeric: tabular-nums;
    transition: background-color var(--duration-fast) var(--ease-standard),
        color var(--duration-fast) var(--ease-standard),
        border-color var(--duration-fast) var(--ease-standard);
}

.ef-steps[data-size="md"] .ef-steps__node {
    width: 1.5rem;
    height: 1.5rem;
}

.ef-steps[data-size="sm"] .ef-steps__node {
    width: 1.25rem;
    height: 1.25rem;
    font-size: var(--text-micro);
}

/* 节点换成对勾 / 警示图标时从中心长出来，克制的一下缩放 */
.ef-steps__node-icon {
    width: 0.875rem;
    height: 0.875rem;
    animation: ef-steps-node-in var(--duration-fast) var(--ease-exit) both;
}

@keyframes ef-steps-node-in {
    from {
        opacity: 0;
        transform: scale(0.6);
    }
}

.ef-steps[data-size="sm"] .ef-steps__node-icon {
    width: 0.75rem;
    height: 0.75rem;
}

/* 墨底黄勾：和选中的复选框是同一个逻辑 */
.ef-steps__step[data-status="done"] .ef-steps__node {
    color: var(--ef-accent-ink-inverse);
    background-color: var(--ef-surface-inverse);
    border-color: var(--ef-surface-inverse);
}

/* 当前：信号黄底，描一圈字色的细线，黄对白底立得住 */
.ef-steps__step[data-status="current"] .ef-steps__node {
    color: var(--ef-on-action);
    font-weight: 700;
    background-color: var(--ef-action);
    border-color: var(--ef-ink);
}

.ef-steps__step[data-status="upcoming"] .ef-steps__node {
    color: var(--ef-ink-secondary);
}

/* 有误时节点换成警示图标，颜色走危险色 */
.ef-steps__step[data-invalid] .ef-steps__node {
    color: var(--ef-danger);
    background-color: transparent;
    border-color: var(--ef-danger);
}

/* 线和节点之间留 8px，不从节点后面穿过 */
.ef-steps__line {
    flex: 1;
    width: 2px;
    min-height: 1rem;
    margin: 0.5rem 0;
    background-color: var(--ef-line-strong);
    background-image: linear-gradient(var(--ef-ink), var(--ef-ink));
    background-repeat: no-repeat;
    background-position: top;
    background-size: 100% 0;
    transition: background-size var(--duration-base) var(--ease-exit);
}

.ef-steps__line.is-done {
    background-size: 100% 100%;
}

.ef-steps__step:last-child .ef-steps__line {
    display: none;
}

.ef-steps__body {
    min-width: 0;
    flex: 1;
    padding-bottom: 1rem;
}

.ef-steps__step:last-child .ef-steps__body {
    padding-bottom: 0;
}

.ef-steps__title {
    overflow-wrap: anywhere;
}

.ef-steps[data-size="md"] .ef-steps__title {
    font-size: var(--text-sm);
    line-height: 1.5rem;
}

.ef-steps[data-size="sm"] .ef-steps__title {
    font-size: var(--text-xs);
    line-height: 1.25rem;
}

.ef-steps__step[data-status="done"] .ef-steps__title {
    color: var(--ef-ink);
    font-weight: 500;
}

.ef-steps__step[data-status="current"] .ef-steps__title {
    color: var(--ef-ink);
    font-weight: 700;
}

.ef-steps__step[data-status="upcoming"] .ef-steps__title {
    color: var(--ef-ink-secondary);
    font-weight: 500;
}

.ef-steps__hit {
    position: relative;
    display: inline;
    padding: 0;
    color: inherit;
    font: inherit;
    text-align: left;
    text-decoration: none;
    background: transparent;
    border: 0;
}

.ef-steps__step.is-interactive .ef-steps__hit {
    cursor: pointer;
}

.ef-steps__step.is-interactive .ef-steps__hit:hover {
    text-decoration: underline;
    text-underline-offset: 4px;
}

/* 点击范围铺满整步，但焦点环画在整步上 */
.ef-steps__step.is-interactive .ef-steps__hit::after {
    position: absolute;
    inset: 0;
    content: "";
}

.ef-steps__step.is-interactive:has(.ef-steps__hit:focus-visible) {
    outline: 2px solid var(--ef-focus);
    outline-offset: 2px;
}

.ef-steps__description {
    margin-top: 0.125rem;
    color: var(--ef-ink-secondary);
    font-size: var(--text-xs);
}

/* 读屏专用文字 */
.ef-steps__sr {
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

/* 容器够宽时横排：竖排的间距换成横排的 */
@container (min-width: 28rem) {
    .ef-steps[data-orientation="horizontal"] .ef-steps__step {
        flex: 1;
        flex-direction: column;
        gap: 0.5rem;
    }

    .ef-steps[data-orientation="horizontal"] .ef-steps__rail {
        flex-direction: row;
    }

    .ef-steps[data-orientation="horizontal"] .ef-steps__line {
        width: auto;
        height: 2px;
        min-height: 0;
        flex: 1;
        margin: 0 0.5rem;
        background-position: left;
        background-size: 0 100%;
    }

    .ef-steps[data-orientation="horizontal"] .ef-steps__line.is-done {
        background-size: 100% 100%;
    }

    .ef-steps[data-orientation="horizontal"] .ef-steps__body {
        padding-right: 1rem;
        padding-bottom: 0;
    }

    .ef-steps[data-orientation="horizontal"] .ef-steps__step:last-child .ef-steps__body {
        padding-right: 0;
    }
}

/* 高对比模式下黄底、墨底与浅线都被系统换掉：节点用高亮色/描边，线用系统色 */
@media (forced-colors: active) {
    .ef-steps__node {
        border-color: CanvasText;
    }

    .ef-steps__step[data-status="done"] .ef-steps__node {
        color: HighlightText;
        background-color: Highlight;
        border-color: Highlight;
        forced-color-adjust: none;
    }

    .ef-steps__step[data-status="current"] .ef-steps__node {
        border: 2px solid Highlight;
    }

    .ef-steps__step[data-invalid] .ef-steps__node {
        border-color: Mark;
    }

    .ef-steps__line {
        background-image: none;
        background-color: CanvasText;
    }

    .ef-steps__line.is-done {
        background-color: Highlight;
    }
}
</style>
