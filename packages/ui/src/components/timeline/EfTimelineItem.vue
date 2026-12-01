<script setup lang="ts">
import { computed, useSlots } from "vue";

defineOptions({ name: "EfTimelineItem" });

/**
 * 时间线的一项。对应 endfield-ui 的 TimelineItem。
 * @description 轴只画在节点之间，不从节点后面穿过，空心菱形才是空的；
 * 当前项不只靠颜色，标题同时加粗，读屏另有 aria-current。
 */
const props = withDefaults(defineProps<{
    /** past 已过（默认）| current 当前 | upcoming 未到 */
    status?: "past" | "current" | "upcoming";
    /** 节点旁的日期或时间，等宽小字 */
    date?: string;
    /** 标题 */
    title?: string;
}>(), {
    status: "past",
    date: undefined,
    title: undefined
});

const slots = useSlots();
const hasDate = computed(() => (props.date !== undefined && props.date !== null && props.date !== "")
    || Boolean(slots.date));
const nodeFontSize = computed(() => (hasDate.value ? "text-xs" : "text-base"));
</script>

<template>
    <li
        class="ef-timeline__item"
        :data-status="status"
        :aria-current="status === 'current' ? 'step' : undefined"
    >
        <!-- 字号跟第一行文字走，节点才能对齐它；只给节点列，标题与说明不跟着缩 -->
        <span
            class="ef-timeline__rail"
            :class="`ef-timeline__rail--${nodeFontSize}`"
            aria-hidden="true"
        >
            <span class="ef-timeline__node-box">
                <span :class="['ef-timeline__node', `ef-timeline__node--${status}`]" />
            </span>
            <span class="ef-timeline__axis" />
        </span>
        <div class="ef-timeline__body">
            <div
                v-if="hasDate"
                class="ef-timeline__date"
            >
                <slot name="date">
                    {{ date }}
                </slot>
            </div>
            <div
                class="ef-timeline__title"
                :class="`ef-timeline__title--${status}`"
            >
                <slot name="title">
                    {{ title }}
                </slot>
            </div>
            <div
                v-if="$slots.default"
                class="ef-timeline__content"
            >
                <slot />
            </div>
        </div>
    </li>
</template>

<style scoped>
.ef-timeline__item {
    display: flex;
    gap: 0.75rem;
}

.ef-timeline__rail--text-xs {
    font-size: var(--text-xs);
}

.ef-timeline__rail--text-base {
    font-size: var(--text-base);
}

.ef-timeline__rail {
    display: flex;
    flex-shrink: 0;
    flex-direction: column;
    align-items: center;
}

.ef-timeline__node-box {
    display: flex;
    width: 1rem;
    min-height: 1rem;
    height: 1lh;
    align-items: center;
    justify-content: center;
}

.ef-timeline__node {
    width: 11px;
    height: 11px;
    transform: rotate(45deg);
}

.ef-timeline__node--past {
    background-color: var(--ef-ink);
}

.ef-timeline__node--current {
    background-color: var(--ef-action);
    border: 1px solid var(--ef-ink);
}

.ef-timeline__node--upcoming {
    border: 2px solid var(--ef-ink-tertiary);
}

.ef-timeline__axis {
    width: 2px;
    flex: 1;
    background-color: var(--ef-line-strong);
}

/* 轴只画在节点之间 */
.ef-timeline__item:last-child .ef-timeline__axis {
    display: none;
}

.ef-timeline__body {
    min-width: 0;
    flex: 1;
    padding-bottom: 1.5rem;
}

.ef-timeline__item:last-child .ef-timeline__body {
    padding-bottom: 0;
}

.ef-timeline__date {
    color: var(--ef-ink-secondary);
    font-family: var(--font-tech);
    font-size: var(--text-xs);
    font-variant-numeric: tabular-nums;
}

.ef-timeline__title {
    overflow-wrap: anywhere;
}

.ef-timeline__title--past {
    color: var(--ef-ink);
}

.ef-timeline__title--current {
    color: var(--ef-ink);
    font-weight: 700;
}

.ef-timeline__title--upcoming {
    color: var(--ef-ink-secondary);
}

.ef-timeline__content {
    margin-top: 0.25rem;
    color: var(--ef-ink-secondary);
    font-size: var(--text-sm);
}

/* 高对比模式：实心底色会被系统换掉，已过的节点和轴换成字色，当前的用"选中"色 */
@media (forced-colors: active) {
    .ef-timeline__node--past,
    .ef-timeline__axis {
        background-color: CanvasText;
    }

    .ef-timeline__node--current {
        background-color: Highlight;
    }
}
</style>
