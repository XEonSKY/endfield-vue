<script setup lang="ts">
import { computed } from "vue";

/**
 * 侧栏底部的组件库状态。
 * @description 组件数量直接从目录扫描，新增组件后进度自动更新；
 * 用 EfProgress 与 EfTag 表达，顺带展示库自己的控件。
 */
const modules = import.meta.glob("../../../packages/ui/src/components/*/index.ts", { eager: true });
const count = computed(() => Object.keys(modules).length);
const version = "0.1.0";
</script>

<template>
    <div class="sidebar-status">
        <div class="sidebar-status__row">
            <span class="sidebar-status__label">组件库</span>
            <EfTag
                variant="outline"
                size="sm"
            >
                v{{ version }}
            </EfTag>
        </div>
        <EfProgress
            :value="100"
            size="sm"
            aria-label="组件覆盖进度"
        />
        <p class="sidebar-status__meta">
            {{ count }} 个组件 · 亮暗双主题
        </p>
    </div>
</template>

<style scoped>
.sidebar-status {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 16px;
    margin: 24px 8px 0;
    border: 1px solid var(--ef-line);
}

.sidebar-status__row {
    display: flex;
    align-items: center;
    justify-content: space-between;
}

.sidebar-status__label {
    color: var(--ef-ink-tertiary);
    font-family: var(--font-tech);
    font-size: var(--text-micro);
    letter-spacing: var(--tracking-label);
    text-transform: uppercase;
}

.sidebar-status__meta {
    margin: 0;
    color: var(--ef-ink-secondary);
    font-size: var(--text-xs);
}
</style>
