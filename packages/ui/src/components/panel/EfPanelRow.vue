<script setup lang="ts">
defineOptions({ name: "EfPanelRow" });

/**
 * 一条属性行。对应 endfield-ui 的 PanelRow。
 * @description 名称左对齐、值右对齐并等宽加粗；行间一条细线，最后一行不带。
 * 必须在 EfPanelRows（<dl>）里使用。
 */
defineProps<{
    /** 属性名，左对齐 */
    label: string;
}>();
</script>

<template>
    <div class="ef-panel__row">
        <dt class="ef-panel__row-label">
            {{ label }}
        </dt>
        <dd class="ef-panel__row-value">
            <slot />
        </dd>
    </div>
</template>

<style scoped>
.ef-panel__row {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 1rem;
    padding: 0.625rem 0;
    border-bottom: 1px solid var(--ef-line);
}

.ef-panel__row:last-child {
    border-bottom: 0;
}

.ef-panel__row-label {
    color: var(--ef-ink-secondary);
    font-size: var(--text-sm);
}

.ef-panel__row-value {
    margin: 0;
    color: var(--ef-ink);
    font-family: var(--font-tech);
    font-size: var(--text-sm);
    font-variant-numeric: tabular-nums;
    font-weight: 700;
    text-align: right;
}
</style>
