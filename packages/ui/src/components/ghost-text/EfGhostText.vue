<script setup lang="ts">
import { computed } from "vue";
import type { GhostTextVariant } from "./types";

defineOptions({ name: "EfGhostText" });

/**
 * 镂空巨字。对应 endfield-ui 的 GhostText。
 * @description 版面背景层里的一个词或一个编号，不是标题。它只管长相与隐藏：
 * 放在哪、被谁裁切由使用方决定——通常是绝对定位在一个 position: relative + overflow: clip 的版块里。
 * 内容要短，写与版块相关的真实词语；一个版块一个；窄屏上往往直接去掉更好。
 */
const props = withDefaults(defineProps<{
    /** hatch | outline | solid */
    variant?: GhostTextVariant;
}>(), {
    variant: "hatch"
});

const VARIANT_CLASS: Record<GhostTextVariant, string> = {
    hatch: "ef-ghost-hatch",
    outline: "ef-ghost-outline",
    solid: ""
};

const classes = computed(() => [
    "ef-ghost-text",
    VARIANT_CLASS[props.variant],
    "ef-ghost-text--" + props.variant
]);
</script>

<template>
    <span
        :class="classes"
        :data-variant="variant"
        aria-hidden="true"
    >
        <slot />
    </span>
</template>

<style scoped>
.ef-ghost-text {
    display: block;
    color: transparent;
    font-family: var(--font-display);
    font-size: var(--text-ghost);
    font-weight: 800;
    line-height: 1;
    letter-spacing: var(--tracking-ghost);
    text-transform: uppercase;
    white-space: nowrap;
    pointer-events: none;
    user-select: none;
}

/* solid 是纯墨色，其余两种由工具类把字形掏空 */
.ef-ghost-text--solid {
    color: var(--ef-ink);
}
</style>
