<script setup lang="ts">
import { computed, useAttrs } from "vue";
import type { ProgressSize } from "./types";

/**
 * 线性进度。对应 endfield-ui 的 Progress。
 * @description 灰轨 + 信号黄填充，表达"完成了多少"。
 * 不传 value 即不确定进度：一段色块在轨道上往返。
 */
defineOptions({ name: "EfProgress", inheritAttrs: false });

const props = withDefaults(defineProps<{
    /** 当前值；不传即不确定进度 */
    value?: number;
    /** 最大值，默认 100；分段进度下默认等于段数 */
    max?: number;
    /** 步骤数明确时把轨道切成等长小段，value 是已完成的段数 */
    segments?: number;
    /** 4px 细条或 8px 标准条 */
    size?: ProgressSize;
    /** 在右侧显示数值：百分比，分段时是 3 / 6 */
    showValue?: boolean;
    /** 入场时从左侧充填一次 */
    animate?: boolean;
}>(), {
    value: undefined,
    max: undefined,
    segments: undefined,
    size: "md",
    showValue: false,
    animate: false
});

const attrs = useAttrs();

const segmented = computed(() => props.segments !== undefined && props.segments > 0);
const total = computed(() => props.max ?? (segmented.value ? (props.segments as number) : 100));
const indeterminate = computed(() => props.value === undefined);
const current = computed(() => {
    if (props.value === undefined) {
        return 0;
    }
    return Math.min(Math.max(props.value, 0), total.value);
});
const ratio = computed(() => (total.value > 0 ? current.value / total.value : 0));
/** 分段时按四舍五入取整段，避免出现半格 */
const doneSegments = computed(() => Math.round(ratio.value * (props.segments ?? 0)));

const valueText = computed(() => {
    if (segmented.value) {
        return `${current.value} / ${total.value}`;
    }
    return `${Math.round(ratio.value * 100)}%`;
});

/** class / style 归外层，其余属性（aria-label 等）落到带 role 的轨道上 */
const trackAttrs = computed(() => {
    const { class: _class, style: _style, ...rest } = attrs;
    return rest;
});
</script>

<template>
    <div
        class="ef-progress"
        :class="[$attrs.class, { 'is-segmented': segmented }]"
        :style="$attrs.style as any"
        :data-size="size"
    >
        <div
            v-bind="trackAttrs"
            class="ef-progress__track"
            :class="{ 'is-segmented': segmented, 'is-indeterminate': indeterminate }"
            role="progressbar"
            :aria-valuemin="0"
            :aria-valuemax="total"
            :aria-valuenow="indeterminate ? undefined : current"
            :aria-valuetext="segmented && !indeterminate ? valueText : undefined"
        >
            <span
                v-if="segmented"
                class="ef-progress__segments"
            >
                <span
                    v-for="index in (segments as number)"
                    :key="index"
                    class="ef-progress__segment"
                    :class="{ 'is-done': index <= doneSegments }"
                />
            </span>
            <span
                v-else-if="indeterminate"
                class="ef-progress__pulse"
            />
            <span
                v-else-if="ratio > 0"
                class="ef-progress__fill"
                :class="{ 'is-animated': animate }"
                :style="{ width: `${ratio * 100}%` }"
            />
        </div>

        <span
            v-if="showValue && !indeterminate"
            class="ef-progress__value"
        >
            <slot
                name="value"
                :value="current"
                :max="total"
                :percent="Math.round(ratio * 100)"
            >{{ valueText }}</slot>
        </span>
    </div>
</template>

<style scoped>
.ef-progress {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    color: var(--ef-ink);
}

.ef-progress__track {
    position: relative;
    min-width: 0;
    flex: 1;
    overflow: hidden;
    background-color: var(--ef-line);
}

.ef-progress[data-size="sm"] .ef-progress__track {
    height: 0.25rem;
}

.ef-progress[data-size="md"] .ef-progress__track {
    height: 0.5rem;
}

.ef-progress__track.is-segmented {
    overflow: visible;
    background-color: transparent;
}

.ef-progress__fill,
.ef-progress__pulse,
.ef-progress__segment.is-done {
    background-color: var(--ef-action);
}

.ef-progress__fill {
    position: absolute;
    top: 0;
    bottom: 0;
    left: 0;
    transition: width var(--duration-base) var(--ease-standard);
}

.ef-progress__fill.is-animated {
    transform-origin: left;
    animation: ef-fill var(--duration-slower) var(--ease-exit) both;
}

/* 不确定进度：40% 宽的色块走自身宽度的 150%，1.2s 匀速往返（alternate） */
.ef-progress__pulse {
    position: absolute;
    top: 0;
    bottom: 0;
    left: 0;
    width: 40%;
    animation: ef-indeterminate 1.2s linear infinite alternate;
}

.ef-progress__segments {
    display: flex;
    gap: 0.25rem;
    width: 100%;
    height: 100%;
}

.ef-progress__segment {
    flex: 1;
    background-color: var(--ef-line);
    transition: background-color var(--duration-fast) var(--ease-standard);
}

.ef-progress__segment.is-done {
    background-color: var(--ef-action);
}

.ef-progress__value {
    min-width: 4ch;
    flex-shrink: 0;
    color: var(--ef-ink);
    font-family: var(--font-tech);
    font-size: var(--text-sm);
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    line-height: 1;
    text-align: right;
}

/* 减少动态效果时停在正中，不会被误读成"进度 40%" */
@media (prefers-reduced-motion: reduce) {
    .ef-progress__pulse {
        animation: none;
        transform: translateX(75%);
    }

    .ef-progress__fill.is-animated {
        animation: none;
    }
}

/* 高对比模式下底色会被系统换掉：轨道留一圈线，填充用系统"选中"色 */
@media (forced-colors: active) {
    .ef-progress__track:not(.is-segmented) {
        outline: 1px solid CanvasText;
        outline-offset: -1px;
    }

    .ef-progress__fill,
    .ef-progress__pulse,
    .ef-progress__segment.is-done {
        background-color: Highlight;
    }

    /* 已完成的段是实心的：不描边，空心对实心才分得开 */
    .ef-progress__segment:not(.is-done) {
        outline: 1px solid CanvasText;
        outline-offset: -1px;
    }
}
</style>
