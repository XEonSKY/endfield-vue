<script setup lang="ts">
import { computed } from "vue";
import type { ViewfinderReadouts, ViewfinderSize } from "./types";

defineOptions({ name: "EfViewfinder" });

/**
 * 取景框。对应 endfield-ui 的 Viewfinder。
 * @description 框住一张图、一片地图区域、一个焦点，标的是"范围"，不是选中。
 * 里面放被框住的内容；压在深色画面上时给外层加 data-theme="dark"。
 * 只用在展示性的画面上，一屏一处；取景角与准星是装饰，读数是真实信息、读屏读得到。
 */
const props = withDefaults(defineProps<{
    /** 取景角的臂长：16px 或 24px */
    size?: ViewfinderSize;
    /** 正中放一个小准星，标出焦点 */
    crosshair?: boolean;
    /** 挂上时取景角落位，八段短线从角上伸出来，播一次；--bracket-delay 可以延后 */
    animate?: boolean;
    /** 四个角上的读数；必须是真实的数据，没有就不放 */
    readouts?: ViewfinderReadouts;
}>(), {
    size: "sm",
    crosshair: false,
    animate: false,
    readouts: undefined
});

/** 读数的固定顺序与位置修饰，避免模板里写四遍 */
const CORNERS = [
    { key: "topLeft", modifier: "top-left" },
    { key: "topRight", modifier: "top-right" },
    { key: "bottomLeft", modifier: "bottom-left" },
    { key: "bottomRight", modifier: "bottom-right" }
] as const;

const classes = computed(() => [
    "ef-viewfinder",
    "ef-viewfinder--" + props.size
]);

const items = computed(() => {
    const readouts = props.readouts;
    if (!readouts) {
        return [];
    }
    return CORNERS.flatMap((corner) => {
        const value = readouts[corner.key as keyof ViewfinderReadouts];
        if (value === undefined || value === null || value === "") {
            return [];
        }
        return [{ corner: corner.modifier, key: corner.key, value: String(value) }];
    });
});
</script>

<template>
    <div
        :class="classes"
        :data-size="size"
    >
        <slot />
        <span
            class="ef-viewfinder__brackets ef-corner-brackets"
            :class="{ 'is-animated': animate }"
            aria-hidden="true"
        />
        <svg
            v-if="crosshair"
            class="ef-viewfinder__crosshair"
            viewBox="0 0 12 12"
            fill="none"
            stroke="currentColor"
            :stroke-width="1.5"
            aria-hidden="true"
            focusable="false"
        >
            <path d="M6 0v12M0 6h12" />
        </svg>
        <span
            v-for="item in items"
            :key="item.key"
            class="ef-viewfinder__readout"
            :class="'ef-viewfinder__readout--' + item.corner"
            :data-corner="item.key"
        >{{ item.value }}</span>
    </div>
</template>

<style scoped>
.ef-viewfinder {
    position: relative;
    color: var(--ef-ink);
}

/* 括号：贴内边 12px，颜色取当前文字色，线更细、臂更长 */
.ef-viewfinder__brackets {
    position: absolute;
    inset: 0.75rem;
    --bracket-color: currentColor;
    --bracket-offset: 0px;
    --bracket-width: 1.5px;
    pointer-events: none;
}

.ef-viewfinder--sm .ef-viewfinder__brackets {
    --bracket-arm: 16px;
}

.ef-viewfinder--md .ef-viewfinder__brackets {
    --bracket-arm: 24px;
}

.ef-viewfinder__brackets.is-animated::after {
    /* both：--bracket-delay 的那段也要停在"还没伸出来"的起点，
       否则括号会先以满长出现，延迟过了再缩回去重放 */
    animation: ef-bracket-in var(--duration-fast) var(--ease-exit) var(--bracket-delay, 0s) both;
}

.ef-viewfinder__crosshair {
    position: absolute;
    top: 50%;
    left: 50%;
    width: 12px;
    height: 12px;
    color: var(--ef-accent-ink);
    transform: translate(-50%, -50%);
    pointer-events: none;
}

.ef-viewfinder__readout {
    position: absolute;
    color: var(--ef-ink-secondary);
    font-family: var(--font-tech);
    font-size: var(--text-xs);
    font-variant-numeric: tabular-nums;
    line-height: 1;
    pointer-events: none;
}

.ef-viewfinder__readout--top-left {
    top: 1.25rem;
    left: 1.25rem;
}

.ef-viewfinder__readout--top-right {
    top: 1.25rem;
    right: 1.25rem;
    text-align: right;
}

.ef-viewfinder__readout--bottom-left {
    bottom: 1.25rem;
    left: 1.25rem;
}

.ef-viewfinder__readout--bottom-right {
    right: 1.25rem;
    bottom: 1.25rem;
    text-align: right;
}
</style>
