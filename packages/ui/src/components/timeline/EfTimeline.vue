<script setup lang="ts">
defineOptions({ name: "EfTimeline" });

/**
 * 竖向时间线的容器。对应 endfield-ui 的 Timeline。
 * @description 渲染成 <ol>，里面只放 EfTimelineItem，按时间顺序排。
 */
</script>

<template>
    <ol class="ef-timeline">
        <slot />
    </ol>
</template>

<style scoped>
.ef-timeline {
    padding: 0;
    margin: 0;
    color: var(--ef-ink);
    list-style: none;
}
</style>
