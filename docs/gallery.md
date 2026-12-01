---
layout: page
title: 组件展厅
description: 所有组件的实时渲染：可以直接点击、输入、切换主题
---

<script setup lang="ts">
import ShowcaseGallery from "../.vitepress/theme/components/ShowcaseGallery.vue";
</script>

<ClientOnly>
    <!-- 展厅里的演示会调 useToast，必须有 Provider 包着 -->
    <EfToastProvider>
        <ShowcaseGallery />
    </EfToastProvider>
    <template #fallback>
        <div class="gallery-fallback">
            正在加载展厅…
        </div>
    </template>
</ClientOnly>
