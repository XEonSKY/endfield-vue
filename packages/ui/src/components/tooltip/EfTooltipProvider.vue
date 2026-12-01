<script setup lang="ts">
import { provide } from "vue";
import { TOOLTIP_PROVIDER_KEY } from "./context";

/**
 * 文字提示的延迟策略容器。对应 endfield-ui 的 TooltipProvider。
 * @description 包住一组相邻的提示（工具栏）：第一个出现之后，移到旁边的不用再等延迟。
 * 可选；不包的时候每条提示用自己的 delay。
 */
const props = withDefaults(defineProps<{
    /** 这一组统一的延迟，毫秒 */
    delay?: number;
    /** 一个提示消失后多久之内，旁边的提示免延迟，毫秒 */
    timeout?: number;
}>(), {
    delay: 300,
    timeout: 400
});

let warmUntil = 0;

provide(TOOLTIP_PROVIDER_KEY, {
    delay: () => props.delay,
    isWarm: () => Date.now() < warmUntil,
    warm: () => {
        warmUntil = Date.now() + props.timeout;
    }
});
</script>

<template>
    <slot />
</template>
