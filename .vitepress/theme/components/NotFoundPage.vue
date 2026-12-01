<script setup lang="ts">
/**
 * 404 页。
 * @description 用库里的空状态与按钮接管 VitePress 的默认 404，保持与组件一致的版式。
 */
</script>

<template>
    <div class="not-found-page">
        <EfEmptyState
            title="页面不存在"
            description="链接可能已经失效，也可能是拼写有误。"
        >
            <template #action>
                <EfButton
                    href="/"
                    variant="action"
                >
                    回到首页
                </EfButton>
                <EfButton
                    href="/components/"
                    variant="control"
                >
                    浏览组件
                </EfButton>
            </template>
        </EfEmptyState>
    </div>
</template>

<style scoped>
.not-found-page {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 60vh;
    padding: 48px 24px;
}

.not-found-page :deep(.ef-empty-state) {
    max-width: 520px;
}
</style>
