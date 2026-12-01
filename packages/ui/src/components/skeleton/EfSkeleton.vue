<script setup lang="ts">
import { computed } from "vue";
import type { SkeletonVariant } from "./types";

/**
 * 骨架屏。对应 endfield-ui 的 Skeleton。
 * @description 只画大块不画细节：文字用 text，图片与卡片用 block（旧名 rect），头像用 circle。
 * 自身对读屏隐藏，"正在加载"由外层区域的 aria-busy 表达。
 */
defineOptions({ name: "EfSkeleton" });

const props = withDefaults(defineProps<{
    /** block 与内容等大的色块（rect 是它的旧名）；text 多行文字；circle 头像 */
    variant?: SkeletonVariant;
    /** text 的行数，默认 3；多行时最后一行短一截 */
    lines?: number;
    /** 很轻的明度往返；默认静止 */
    pulse?: boolean;
}>(), {
    variant: "block",
    lines: 3,
    pulse: false
});

const count = computed(() => Math.max(1, Math.floor(props.lines)));

/** rect 与 block 是同一个形状：对外仍报上游的名字，旧的 rect 继续能用 */
const shape = computed(() => (props.variant === "circle" ? "circle" : props.variant === "text" ? "text" : "block"));
</script>

<template>
    <span
        v-if="shape === 'text'"
        class="ef-skeleton ef-skeleton--text"
        :class="{ 'is-pulse': pulse }"
        data-variant="text"
        aria-hidden="true"
    >
        <span
            v-for="index in count"
            :key="index"
            class="ef-skeleton__line"
            :class="{ 'is-last': count > 1 && index === count }"
        />
    </span>
    <span
        v-else
        class="ef-skeleton"
        :class="[shape === 'circle' ? 'ef-skeleton--circle' : 'ef-skeleton--rect', { 'is-pulse': pulse }]"
        :data-variant="shape"
        aria-hidden="true"
    />
</template>

<style scoped>
.ef-skeleton,
.ef-skeleton__line {
    display: block;
    background-color: var(--ef-surface-muted);
}

.ef-skeleton--rect {
    width: 100%;
    height: 4rem;
}

.ef-skeleton--circle {
    width: 2.5rem;
    height: 2.5rem;
    border-radius: 50%;
}

.ef-skeleton--text {
    display: flex;
    flex-direction: column;
    gap: 0.6em;
}

.ef-skeleton__line {
    width: 100%;
    height: 0.9em;
}

.ef-skeleton__line.is-last {
    width: 60%;
}

.ef-skeleton.is-pulse,
.ef-skeleton--text.is-pulse .ef-skeleton__line {
    animation: ef-pulse 2s var(--ease-emphasis) infinite;
}

/* 高对比模式下底色被系统换掉：留一圈灰字色轮廓，意为"内容还没到" */
@media (forced-colors: active) {
    .ef-skeleton,
    .ef-skeleton__line {
        outline: 1px solid GrayText;
        outline-offset: -1px;
    }
}

@media (prefers-reduced-motion: reduce) {
    .ef-skeleton.is-pulse,
    .ef-skeleton--text.is-pulse .ef-skeleton__line {
        animation: none;
    }
}
</style>
