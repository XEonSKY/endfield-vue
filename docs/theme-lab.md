---
layout: page
title: 主题实验室
description: 色板、字阶与控件在亮暗主题下的对照，全部由组件库令牌驱动
---

<script setup lang="ts">
import ThemeLab from "../.vitepress/theme/components/ThemeLab.vue";
</script>

<ClientOnly>
    <ThemeLab />
    <template #fallback>
        <div class="gallery-fallback">
            正在加载主题实验室…
        </div>
    </template>
</ClientOnly>
