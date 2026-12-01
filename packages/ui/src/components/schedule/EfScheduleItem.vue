<script setup lang="ts">
import { computed, inject, type Component, type CSSProperties } from "vue";
import { daysBetween } from "../calendar/date";
import EfTag from "../tag/EfTag.vue";
import { SCHEDULE_CONTEXT } from "./context";
import type { ScheduleItemVariant } from "./types";

defineOptions({ name: "EfScheduleItem" });

/**
 * 排期里的一个条目。对应 endfield-ui 的 ScheduleItem。
 * @description 直接放在 EfScheduleTrack 里。位置由起止日算出来：从起始日的那一列开始，
 * 跨到结束日（包含）。整个都在范围外时不画；超出范围的两头裁到范围内。
 * banner 是活动：浅底，可以垫一张图，左上角墨色的名称块；system 是系统类：
 * 炭灰底 + 行动色侧签 + 一条虚线。
 */
const props = withDefaults(defineProps<{
    /** 第一天，YYYY-MM-DD */
    start: string;
    /** 最后一天（包含） */
    end: string;
    /** 名称；要更复杂的结构用 title 插槽 */
    title?: string;
    /** 类型小标签：右上角的白底描边小块。只有 banner 有 */
    type?: string;
    /** banner 活动（默认）| system 系统类 */
    variant?: ScheduleItemVariant;
    /** 传了名称就是一个链接，点击范围铺满整个条目 */
    href?: string;
    target?: string;
    rel?: string;
    /** 用这个元素代替 <a>（路由库的链接组件） */
    linkComponent?: string | Component;
}>(), {
    title: undefined,
    type: undefined,
    variant: "banner",
    href: undefined,
    target: undefined,
    rel: undefined,
    linkComponent: "a"
});

const context = inject(SCHEDULE_CONTEXT);
if (!context) {
    throw new Error("EfScheduleItem 要放在 EfScheduleTrack 里面");
}

const first = computed<number>(() => daysBetween(context.value.start, props.start));
const last = computed<number>(() => daysBetween(context.value.start, props.end));
const visible = computed<boolean>(() => (
    last.value >= 0 && first.value < context.value.days && last.value >= first.value
));
const from = computed<number>(() => Math.max(first.value, 0) + 1);
const to = computed<number>(() => Math.min(last.value, context.value.days - 1) + 2);
const itemStyle = computed<CSSProperties | undefined>(() => (
    visible.value ? { gridColumn: `${from.value} / ${to.value}` } : undefined
));

const isLink = computed<boolean>(() => props.href !== undefined);
const linkAttrs = computed<Record<string, unknown>>(() => (
    isLink.value
        ? { href: props.href, target: props.target, rel: props.rel }
        : {}
));
const rangeLabel = computed<string>(() => context.value.describe(props.start, props.end));
</script>

<template>
    <li
        v-if="visible"
        class="ef-schedule-item"
        :class="`ef-schedule-item--${variant}`"
        :data-variant="variant"
        :data-clipped-start="first < 0 ? '' : undefined"
        :data-clipped-end="last >= context.days ? '' : undefined"
        :style="itemStyle"
    >
        <template v-if="variant === 'banner'">
            <div
                v-if="$slots.media"
                class="ef-schedule-item__media"
                aria-hidden="true"
            >
                <slot name="media" />
            </div>
            <span class="ef-schedule-item__name">
                <component
                    :is="isLink ? linkComponent : 'span'"
                    v-bind="linkAttrs"
                    class="ef-schedule-item__link"
                >
                    <slot name="title">
                        {{ title }}
                    </slot>
                </component>
            </span>
            <EfTag
                v-if="type !== undefined || $slots.type"
                class="ef-schedule-item__type"
                variant="outline"
                size="sm"
            >
                <slot name="type">
                    {{ type }}
                </slot>
            </EfTag>
        </template>

        <template v-else>
            <span
                class="ef-schedule-item__mark"
                aria-hidden="true"
            />
            <span class="ef-schedule-item__system-name">
                <component
                    :is="isLink ? linkComponent : 'span'"
                    v-bind="linkAttrs"
                    class="ef-schedule-item__link"
                >
                    <slot name="title">
                        {{ title }}
                    </slot>
                </component>
            </span>
            <span
                class="ef-schedule-item__dash"
                aria-hidden="true"
            />
        </template>

        <span class="ef-schedule-item__sr">，{{ rangeLabel }}</span>
    </li>
</template>

<style scoped>
.ef-schedule-item {
    /* 条目自己是一个容器：窄到放不下类型标签时把它收掉 */
    position: relative;
    display: flex;
    gap: 0.5rem;
    align-items: center;
    min-width: 0;
    /* 宿主页面的 li 间距（如文档站的 li + li）不该挪动条目 */
    margin: 0;
    overflow: clip;
    color: var(--ef-ink);
    font-size: var(--text-sm);
    isolation: isolate;
    container-type: inline-size;
    transition:
        background-color var(--duration-fast) var(--ease-standard),
        transform calc(var(--duration-instant) * 2) var(--ease-standard);
}

.ef-schedule-item--banner {
    align-items: flex-start;
    justify-content: space-between;
    padding: 0.5rem;
    background-color: var(--ef-surface-muted);
}

.ef-schedule-item--system {
    padding-right: 0.5rem;
    color: var(--ef-on-control);
    background-color: var(--ef-control);
}

/* 垫在条目下面的图，铺满并裁切 */
.ef-schedule-item__media {
    position: absolute;
    inset: 0;
    z-index: -1;
}

.ef-schedule-item__media :deep(> *) {
    width: 100%;
    height: 100%;
}

.ef-schedule-item__media :deep(> img),
.ef-schedule-item__media :deep(> video) {
    object-fit: cover;
}

/* 名称块：墨底白字，长短由内容决定；链接铺满整个条目 */
.ef-schedule-item__name {
    display: flex;
    align-items: center;
    height: 1.5rem;
    min-width: 0;
    max-width: 100%;
    padding: 0 0.5rem;
    color: var(--ef-ink-inverse);
    font-weight: 500;
    background-color: var(--ef-surface-inverse);
}

.ef-schedule-item__link {
    display: block;
    min-width: 0;
    overflow: hidden;
    color: inherit;
    text-decoration: none;
    text-overflow: ellipsis;
    white-space: nowrap;
    outline: none;
}

/* 点击范围铺满整个条目；焦点环画在条目上 */
.ef-schedule-item__link::after {
    position: absolute;
    inset: 0;
    content: "";
}

.ef-schedule-item:has(.ef-schedule-item__link:focus-visible) {
    outline: 2px solid var(--ef-focus);
    outline-offset: -2px;
}

/* 有条目链接时才有悬停：静态条目不该看起来可点 */
@media (hover: hover) {
    .ef-schedule-item:has(.ef-schedule-item__link[href]):hover {
        background-color: color-mix(in srgb, var(--ef-ink) 8%, var(--ef-surface-muted));
    }

    .ef-schedule-item--system:has(.ef-schedule-item__link[href]):hover {
        background-color: color-mix(in srgb, var(--ef-on-control) 8%, var(--ef-control));
    }
}

.ef-schedule-item:has(.ef-schedule-item__link[href]:active) {
    transform: scale(0.99);
}

.ef-schedule-item__type {
    flex-shrink: 0;
}

/* 系统类：左侧行动色侧签 + 名称 + 一条虚线 */
.ef-schedule-item__mark {
    flex-shrink: 0;
    align-self: stretch;
    width: 0.375rem;
    background-color: var(--ef-action);
}

.ef-schedule-item__system-name {
    min-width: 0;
    font-weight: 500;
}

.ef-schedule-item__dash {
    flex: 1;
    min-width: 1rem;
    border-top: 1px dashed var(--ef-action);
}

/* 窄到放不下类型标签时收掉它 */
@container (max-width: 10rem) {
    .ef-schedule-item__type {
        display: none;
    }
}

/* 读屏专用文字 */
.ef-schedule-item__sr {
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

/* 高对比模式下底色都被系统换掉，没垫图的条目就只剩名称：补一圈线 */
@media (forced-colors: active) {
    .ef-schedule-item {
        border: 1px solid CanvasText;
    }

    .ef-schedule-item__mark {
        background-color: Highlight;
    }
}
</style>
