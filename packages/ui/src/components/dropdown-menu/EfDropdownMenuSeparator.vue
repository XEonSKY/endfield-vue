<script setup lang="ts">
/**
 * 菜单分隔线。对应 endfield-ui 的 DropdownMenuSeparator。
 * @description 危险项和其他项之间、或者两组之间的一条 1px 线。
 */
</script>

<template>
    <div
        class="ef-menu__separator"
        role="separator"
    />
</template>

<style scoped>
.ef-menu__separator {
    height: 1px;
    margin: 0.25rem 0;
    background-color: var(--ef-line);
}
</style>
