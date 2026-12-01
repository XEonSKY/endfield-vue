<script setup lang="ts">
defineOptions({ name: "EfPanel" });

/**
 * 面板容器。对应 endfield-ui 的 Panel。
 * @description 围住一组信息：直角、底色只比页面差一档、没有阴影。不要面板套面板。
 * 面板本身不带内边距，内容请用 EfPanelBody / EfPanelRows 或自己的布局。
 */
withDefaults(defineProps<{
    /** 1px 描边，默认有。关掉后只靠底色差分层 */
    bordered?: boolean;
}>(), {
    bordered: true
});
</script>

<template>
    <div
        class="ef-panel"
        :class="{ 'is-bordered': bordered }"
    >
        <slot />
    </div>
</template>

<style scoped>
.ef-panel {
    color: var(--ef-ink);
    background-color: var(--ef-surface-raised);
}

.ef-panel.is-bordered {
    border: 1px solid var(--ef-line);
}
</style>
