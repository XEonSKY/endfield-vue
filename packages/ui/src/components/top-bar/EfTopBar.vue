<script setup lang="ts">
import { provide, ref } from "vue";
import { NAV_ACTION_LAYOUT_KEY, type NavActionLayout } from "../nav-action/types";

/**
 * 顶栏。对应 endfield-ui 的 TopBar。
 * @description 窄屏上的主导航：从左到右是标志、空白、工具钮、主行动、菜单钮。
 * 它只管排版，各格放什么由使用方通过插槽给；默认吸顶。
 */
withDefaults(defineProps<{
    /** 是否贴住滚动容器的顶边，默认开启 */
    sticky?: boolean;
}>(), {
    sticky: true
});

/*
 * 顶栏里的主行动块一律横排：使用方不用再手写 layout="inline"。
 */
provide(NAV_ACTION_LAYOUT_KEY, ref<NavActionLayout>("inline"));
</script>

<template>
    <header
        class="ef-top-bar"
        :class="{ 'is-sticky': sticky }"
    >
        <div
            v-if="$slots.brand"
            class="ef-top-bar__brand"
        >
            <slot name="brand" />
        </div>
        <div class="ef-top-bar__main">
            <slot />
        </div>
        <div
            v-if="$slots.tools"
            class="ef-top-bar__tools"
        >
            <slot name="tools" />
        </div>
        <div
            v-if="$slots.action"
            class="ef-top-bar__action"
        >
            <slot name="action" />
        </div>
        <slot name="menu" />
    </header>
</template>

<style scoped>
.ef-top-bar {
    display: flex;
    flex-shrink: 0;
    align-items: center;
    height: 3.5rem;
    padding: 0 1rem;
    color: var(--ef-ink);
    background-color: var(--ef-surface);
    border-bottom: 1px solid var(--ef-line);
    gap: 0.5rem;
    /* 环境阴影在暗色页面上看不出来，边线另外补一条 */
    box-shadow: var(--shadow-lg);
}

.ef-top-bar.is-sticky {
    position: sticky;
    top: 0;
    z-index: var(--z-nav);
}

.ef-top-bar__brand {
    display: flex;
    min-width: 0;
    align-items: center;
}

.ef-top-bar__main {
    min-width: 0;
    flex: 1;
}

.ef-top-bar__tools {
    display: flex;
    flex-shrink: 0;
    align-items: center;
    gap: 0.25rem;
}

.ef-top-bar__action {
    flex-shrink: 0;
}
</style>
