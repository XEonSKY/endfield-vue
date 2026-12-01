<script setup lang="ts">
import { computed } from "vue";
import type { PanelHeaderLevel, PanelHeaderVariant } from "./types";

defineOptions({ name: "EfPanelHeader" });

/**
 * 面板标题带。对应 endfield-ui 的 PanelHeader。
 * @description band 是反转的横带 + 左端短竖条（默认）：它把整条换成 data-theme="inverse"，
 * 里面的按钮、标签、焦点环都按这条带子的底色取值；line 只有一条细线和标题，更轻。
 * 同一个界面选一种。
 */
const props = withDefaults(defineProps<{
    /** band | line */
    variant?: PanelHeaderVariant;
    /** 标题层级，默认 3 */
    level?: PanelHeaderLevel;
}>(), {
    variant: "band",
    level: 3
});

const headingTag = computed(() => "h" + props.level);
const classes = computed(() => [
    "ef-panel__header",
    "ef-panel__header--" + props.variant
]);
</script>

<template>
    <div
        :class="classes"
        :data-variant="variant"
        :data-theme="variant === 'band' ? 'inverse' : undefined"
    >
        <!-- 亮色页面上是黄条压墨底，暗色页面上是深黄条压近白底 -->
        <span
            v-if="variant === 'band'"
            class="ef-panel__marker"
            aria-hidden="true"
        />
        <component
            :is="headingTag"
            class="ef-panel__title"
        >
            <slot />
        </component>
        <div
            v-if="$slots.extra"
            class="ef-panel__extra"
        >
            <slot name="extra" />
        </div>
    </div>
</template>

<style scoped>
.ef-panel__header {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    padding: 0 1rem;
    color: var(--ef-ink);
    font-size: var(--text-sm);
    font-weight: 500;
}

.ef-panel__header--band {
    min-height: 2rem;
    background-color: var(--ef-surface);
}

.ef-panel__header--line {
    min-height: 2.5rem;
    border-bottom: 1px solid var(--ef-line);
}

.ef-panel__marker {
    position: absolute;
    top: 50%;
    left: 0;
    width: 4px;
    height: 1rem;
    background-color: var(--ef-accent-ink);
    transform: translateY(-50%);
}

.ef-panel__title {
    min-width: 0;
    margin: 0;
    overflow: hidden;
    font: inherit;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.ef-panel__extra {
    display: flex;
    flex-shrink: 0;
    align-items: center;
    gap: 0.5rem;
}
</style>
