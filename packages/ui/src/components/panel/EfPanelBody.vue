<script setup lang="ts">
defineOptions({ name: "EfPanelBody" });

/**
 * 面板内容区。对应 endfield-ui 的 PanelBody。
 * @description 只负责四周 16px 的内边距；需要行列表时改用 EfPanelRows。
 */
</script>

<template>
    <div class="ef-panel__body">
        <slot />
    </div>
</template>

<style scoped>
.ef-panel__body {
    padding: 1rem;
}
</style>
