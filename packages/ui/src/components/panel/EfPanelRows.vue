<script setup lang="ts">
defineOptions({ name: "EfPanelRows" });

/**
 * 属性行的容器。对应 endfield-ui 的 PanelRows。
 * @description 渲染成 <dl>，里面只放 EfPanelRow。
 */
</script>

<template>
    <dl class="ef-panel__rows">
        <slot />
    </dl>
</template>

<style scoped>
.ef-panel__rows {
    margin: 0;
    padding: 0 1rem;
}
</style>
