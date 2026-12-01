---
layout: page
title: 组合示例
description: 用库里的组件拼一屏完整的监控界面
---

<script setup lang="ts">
import PlaygroundView from "../.vitepress/theme/components/PlaygroundView.vue";
</script>

<ClientOnly>
    <PlaygroundView />
    <template #fallback>
        <div class="gallery-fallback">
            正在加载示例…
        </div>
    </template>
</ClientOnly>
