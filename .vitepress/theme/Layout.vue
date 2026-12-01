<script setup lang="ts">
import DefaultTheme from "vitepress/theme";
import SidebarStatus from "./components/SidebarStatus.vue";
import NotFoundPage from "./components/NotFoundPage.vue";

/**
 * 文档站外壳。
 * @description 在 VitePress 默认布局上补三处：侧栏底部的移植进度（用库里的 EfProgress）、
 * 404 页（EfEmptyState + EfButton）、右下角的回到顶部（EfBackToTop）。
 * 其余导航、搜索、目录仍交给 VitePress，避免重造一套影响可访问性。
 */
const { Layout } = DefaultTheme;
</script>

<template>
    <Layout>
        <template #sidebar-nav-after>
            <SidebarStatus />
        </template>

        <template #not-found>
            <NotFoundPage />
        </template>

        <template #layout-bottom>
            <ClientOnly>
                <EfBackToTop :threshold="600" />
            </ClientOnly>
        </template>
    </Layout>
</template>
