<script setup lang="ts">
import { computed } from "vue";
import { TriangleRight } from "../../icons";
import type { PlayMarkSize } from "./types";

defineOptions({ name: "EfPlayMark" });

/**
 * 播放记号。对应 endfield-ui 的 PlayMark。
 * @description 黄色小方块 + 墨色三角，只是一个记号：不能点，对读屏隐藏。
 * 整张卡已经是一个链接时用它（媒体卡片的 video）；要它自己能点用 EfPlayButton。
 * 有意不随主题翻转：它压在图片上，认它靠的是里面的三角，不是方块的边界。
 */
const props = withDefaults(defineProps<{
    /** 24 / 32 / 40px，三角占一半 */
    size?: PlayMarkSize;
}>(), {
    size: "md"
});

const iconSize = computed<number>(() => (
    props.size === "sm" ? 12 : props.size === "lg" ? 20 : 16
));
</script>

<template>
    <span
        class="ef-play-mark"
        :class="`ef-play-mark--${size}`"
        :data-size="size"
        aria-hidden="true"
    >
        <TriangleRight :size="iconSize" />
    </span>
</template>

<style scoped>
.ef-play-mark {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    color: var(--ef-on-action);
    background-color: var(--ef-action);
    border-radius: var(--radius-xs);
}

.ef-play-mark--sm {
    width: 1.5rem;
    height: 1.5rem;
}

.ef-play-mark--md {
    width: 2rem;
    height: 2rem;
}

.ef-play-mark--lg {
    width: 2.5rem;
    height: 2.5rem;
}
</style>
