<script setup lang="ts">
import { computed, provide } from "vue";
import { NAV_ACTION_LAYOUT_KEY, type NavActionLayout } from "../nav-action/types";
import { SIDE_RAIL_COLLAPSED_KEY } from "./types";

/**
 * 侧轨。对应 endfield-ui 的 SideRail。
 * @description 桌面端贴在左边的主导航：自上而下是标志、导航项、工具组、主行动块、次要入口。
 * 导航项放不下时在中间那一段里滚动；收起成 64px 后只用图标。
 */
const props = withDefaults(defineProps<{
    /** 收起成只有图标的窄轨（64px），默认展开（224px） */
    collapsed?: boolean;
}>(), {
    collapsed: false
});

provide(SIDE_RAIL_COLLAPSED_KEY, computed<boolean>(() => props.collapsed));
/* 侧轨里的主行动块：展开时通宽横条，收起时竖排小方块 */
provide(NAV_ACTION_LAYOUT_KEY, computed<NavActionLayout>(() => (props.collapsed ? "stacked" : "block")));
</script>

<template>
    <nav
        class="ef-side-rail"
        :class="{ 'is-collapsed': collapsed }"
        :data-collapsed="collapsed ? '' : undefined"
    >
        <div
            v-if="$slots.brand"
            class="ef-side-rail__brand"
        >
            <slot name="brand" />
        </div>

        <ul class="ef-side-rail__list">
            <slot />
        </ul>

        <div
            v-if="$slots.tools"
            class="ef-side-rail__tools"
        >
            <slot name="tools" />
        </div>

        <div
            v-if="$slots.action"
            class="ef-side-rail__action"
        >
            <slot name="action" />
        </div>

        <div
            v-if="$slots.footer"
            class="ef-side-rail__footer"
        >
            <slot name="footer" />
        </div>
    </nav>
</template>

<style scoped>
.ef-side-rail {
    position: sticky;
    top: 0;
    z-index: var(--z-nav);
    display: flex;
    flex-shrink: 0;
    flex-direction: column;
    width: 14rem;
    height: 100dvh;
    color: var(--ef-ink);
    background-color: var(--ef-surface);
    border-right: 1px solid var(--ef-line);
    box-shadow: var(--shadow-rail);
    transition: width var(--duration-base) var(--ease-standard);
}

.ef-side-rail.is-collapsed {
    width: 4rem;
}

.ef-side-rail__brand {
    display: flex;
    flex-shrink: 0;
    align-items: center;
    height: 4rem;
    padding: 0 1.25rem;
    overflow: hidden;
}

.ef-side-rail.is-collapsed .ef-side-rail__brand {
    justify-content: center;
    padding: 0;
}

.ef-side-rail__list {
    display: flex;
    flex-direction: column;
    flex: 1;
    min-height: 0;
    padding: 0.5rem 0;
    margin: 0;
    overflow-x: hidden;
    overflow-y: auto;
    overscroll-behavior: contain;
    list-style: none;
}

.ef-side-rail__tools {
    display: flex;
    flex-shrink: 0;
    flex-wrap: wrap;
    padding: 0.75rem;
    gap: 0.25rem;
}

.ef-side-rail.is-collapsed .ef-side-rail__tools {
    flex-direction: column;
    align-items: center;
}

.ef-side-rail__action {
    display: flex;
    flex-shrink: 0;
    padding: 0.75rem;
}

.ef-side-rail.is-collapsed .ef-side-rail__action {
    justify-content: center;
}

.ef-side-rail__footer {
    display: flex;
    flex-shrink: 0;
    flex-direction: column;
    padding: 0.75rem;
    color: var(--ef-ink-secondary);
    font-size: var(--text-xs);
    border-top: 1px solid var(--ef-line);
    gap: 0.25rem;
}

.ef-side-rail.is-collapsed .ef-side-rail__footer {
    align-items: center;
}

/* 高对比模式下浅色边线会被系统换成画布色：侧轨的两条分界改用正文色才看得见 */
@media (forced-colors: active) {
    .ef-side-rail {
        border-right-color: CanvasText;
    }

    .ef-side-rail__footer {
        border-top-color: CanvasText;
    }
}
</style>
