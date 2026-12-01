<script setup lang="ts">
import { computed } from "vue";
import type { CornerBracketsSize } from "./types";

defineOptions({ name: "EfCornerBrackets" });

/**
 * 角括号。对应 endfield-ui 的 CornerBrackets。
 * @description 四角各一个 L 形短线，把里面的内容框出来。括号画在宿主之外 4px，
 * 出现时八段短线从角的顶点伸到满长；消失时直接消失。
 * 括号只是给眼睛看的，选中态另外要有 aria-selected / aria-pressed。
 */
const props = withDefaults(defineProps<{
    /** 是否画括号；用作选中态时把选中状态传进来 */
    visible?: boolean;
    /** 臂长：12 / 16 / 20px */
    size?: CornerBracketsSize;
    /** 出现时播放落位动画；静态装饰可以关掉 */
    animate?: boolean;
}>(), {
    visible: true,
    size: "sm",
    animate: true
});

const classes = computed(() => [
    // 只在显示时挂上工具类：不显示时连括号的 ::after 一起不渲染
    props.visible ? "ef-corner-brackets" : "",
    "ef-corner-brackets--" + props.size,
    { "is-animated": props.animate }
]);
</script>

<template>
    <div
        :class="classes"
        :data-visible="visible ? '' : undefined"
        :data-size="size"
    >
        <slot />
    </div>
</template>

<style scoped>
.ef-corner-brackets {
    position: relative;
    /* 括号默认取当前文字色，压在图上时由使用方改 color。
       这里不写 color：宿主里的内容还要照常继承外面的文字颜色 */
    --bracket-color: currentColor;
}

.ef-corner-brackets--sm {
    --bracket-arm: 12px;
}

.ef-corner-brackets--md {
    --bracket-arm: 16px;
}

.ef-corner-brackets--lg {
    --bracket-arm: 20px;
}

/* 只动背景的尺寸，括号不会比平时多占一点地方 */
.ef-corner-brackets.is-animated::after {
    animation: ef-bracket-in var(--duration-fast) var(--ease-exit);
}

@media (prefers-reduced-motion: reduce) {
    .ef-corner-brackets.is-animated::after {
        animation: none;
    }
}
</style>
