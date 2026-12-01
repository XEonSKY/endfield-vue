<script setup lang="ts">
/**
 * 键位提示。对应 endfield-ui 的 Kbd。
 * @description 一颗小键帽，贴在真正支持快捷键的控件旁。反转块的设计：
 * 亮色下是墨色键帽，暗色下是游戏界面里的白键帽。组合键分开写，
 * 中间用加号连接（由使用方负责），本组件只画一颗键。
 */
withDefaults(defineProps<{
    /** sm 20px / md 24px 高 */
    size?: "sm" | "md";
}>(), {
    size: "sm"
});
</script>

<template>
    <kbd
        class="ef-kbd"
        :class="`ef-kbd--${size}`"
        :data-size="size"
    >
        <slot />
    </kbd>
</template>

<style scoped>
.ef-kbd {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    font-family: var(--font-tech);
    font-weight: 500;
    line-height: 1;
    white-space: nowrap;
    color: var(--ef-ink-inverse);
    background-color: var(--ef-surface-inverse);
}

.ef-kbd--sm {
    min-width: 1.25rem;
    height: 1.25rem;
    padding: 0 0.25rem;
    font-size: var(--text-xs);
}

.ef-kbd--md {
    min-width: 1.5rem;
    height: 1.5rem;
    padding: 0 0.375rem;
    font-size: var(--text-sm);
}
</style>
