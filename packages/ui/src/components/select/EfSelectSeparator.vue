<script setup lang="ts">
/**
 * 下拉面板里的分隔线。对应 endfield-ui 的 SelectSeparator。
 * @description 只在用子元素自定义面板时写；纯装饰，读屏不停留。
 */
</script>

<template>
    <div
        class="ef-select__separator"
        role="separator"
    />
</template>

<style scoped>
.ef-select__separator {
    height: 1px;
    margin: 4px 0;
    background-color: var(--ef-line);
}
</style>
