<script setup lang="ts">
import { inject, ref } from "vue";
import { SIDE_RAIL_COLLAPSED_KEY } from "./types";

/**
 * 侧轨里的一组栏目。对应 endfield-ui 的 SideRailGroup。
 * @description 只是分组：收起时小标题换成一条短线，组的名称仍然由内部的 ul 读出来。
 */
defineProps<{
    /** 这一组的小标题 */
    label: string;
}>();

const collapsed = inject(SIDE_RAIL_COLLAPSED_KEY, ref(false));
</script>

<template>
    <li class="ef-side-rail-group">
        <div
            v-if="collapsed"
            class="ef-side-rail-group__rule"
            aria-hidden="true"
        />
        <div
            v-else
            class="ef-side-rail-group__label"
            aria-hidden="true"
        >
            {{ `// ${label}` }}
        </div>
        <ul
            class="ef-side-rail-group__list"
            :aria-label="label"
        >
            <slot />
        </ul>
    </li>
</template>

<style scoped>
.ef-side-rail-group {
    list-style: none;
}

.ef-side-rail-group + .ef-side-rail-group {
    margin-top: 0.5rem;
}

.ef-side-rail-group__label {
    padding: 0.5rem 1.25rem 0.25rem;
    overflow: hidden;
    color: var(--ef-ink-tertiary);
    font-family: var(--font-tech);
    font-size: var(--text-xs);
    text-overflow: ellipsis;
    white-space: nowrap;
}

.ef-side-rail-group__rule {
    width: 1.5rem;
    height: 1px;
    margin: 0 auto 0.5rem;
    background-color: var(--ef-line-strong);
}

.ef-side-rail-group__list {
    padding: 0;
    margin: 0;
    list-style: none;
}

/* 高对比模式下收起态的分组短线会被系统换成画布色：改用正文色 */
@media (forced-colors: active) {
    .ef-side-rail-group__rule {
        background-color: CanvasText;
    }
}
</style>
