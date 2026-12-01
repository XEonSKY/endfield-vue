<script setup lang="ts">
import { computed } from "vue";
import type { SpinnerSize } from "./types";

/**
 * 行内加载指示：一个匀速旋转的小方块，颜色继承文字。
 * @description 对应 endfield-ui 的 Spinner；读屏默认听到"加载中"，
 * 旁边已经有文字说明时传 label=null，它就只是装饰。
 */
defineOptions({ name: "EfSpinner" });

const props = withDefaults(defineProps<{
    /** 12px 或 16px */
    size?: SpinnerSize;
    /** 读屏听到的话；null 表示对读屏隐藏 */
    label?: string | null;
}>(), {
    size: "md",
    label: "加载中"
});

const classes = computed(() => [
    "ef-spinner",
    `ef-spinner--${props.size}`,
    { "ef-spinner--bare": props.label === null }
]);
</script>

<template>
    <!-- label 为 null 时整块就是那个方块：使用方的 class / style 直接落在会转的这一层上 -->
    <span
        v-if="label === null"
        :class="classes"
        aria-hidden="true"
    />
    <span
        v-else
        :class="classes"
        role="status"
    >
        <span
            class="ef-spinner__square"
            aria-hidden="true"
        />
        <span class="ef-spinner__label">{{ label }}</span>
    </span>
</template>

<style scoped>
.ef-spinner {
    display: inline-flex;
    flex-shrink: 0;
    vertical-align: middle;
}

.ef-spinner--sm {
    width: 0.75rem;
    height: 0.75rem;
}

.ef-spinner--md {
    width: 1rem;
    height: 1rem;
}

.ef-spinner__square,
.ef-spinner--bare {
    background-color: currentColor;
}

.ef-spinner__square {
    display: block;
    width: 100%;
    height: 100%;
    animation: ef-spin 1s linear infinite;
}

/* 装饰用法：自己就是那个方块，不再套一层 */
.ef-spinner--bare {
    display: inline-block;
    animation: ef-spin 1s linear infinite;
}

/* 减少动态效果时停成 45° 菱形 */
@media (prefers-reduced-motion: reduce) {
    .ef-spinner__square,
    .ef-spinner--bare {
        animation: none;
        transform: rotate(45deg);
    }
}

/* 高对比模式下底色被系统替换、方块会消失：改用页面的字色 */
@media (forced-colors: active) {
    .ef-spinner__square,
    .ef-spinner--bare {
        background-color: CanvasText;
    }
}

/* 读屏专用文字 */
.ef-spinner__label {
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
</style>
