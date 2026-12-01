<script setup lang="ts">
import type { EmptyStateLevel } from "./types";

/**
 * 空状态。对应 endfield-ui 的 EmptyState。
 * @description 没有内容时的占位：说清楚为什么为空、接下来能做什么。
 * 默认图形是取景角 + 准星（图鉴里"未获得"的符号），可用 #icon 替换或关掉。
 */
defineOptions({ name: "EfEmptyState" });

withDefaults(defineProps<{
    /** 一句话说明现状，例如"暂无记录" */
    title?: string;
    /** 一句话说明原因或下一步 */
    description?: string;
    /** 虚线描边 */
    bordered?: boolean;
    /** 标题层级，默认 3（<h3>） */
    level?: EmptyStateLevel;
    /** 挂上时淡入一次 */
    animate?: boolean;
    /** 是否显示图形 */
    showIcon?: boolean;
}>(), {
    title: undefined,
    description: undefined,
    bordered: true,
    level: 3,
    animate: true,
    showIcon: true
});
</script>

<template>
    <div
        class="ef-empty-state"
        :class="{ 'is-bordered': bordered, 'is-animated': animate }"
    >
        <div
            v-if="showIcon"
            class="ef-empty-state__graphic"
            aria-hidden="true"
        >
            <slot name="icon">
                <!-- 取景角 + 准星：与上游同一个 48 网格图形 -->
                <svg
                    width="56"
                    height="56"
                    viewBox="0 0 48 48"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.5"
                    stroke-linecap="butt"
                    stroke-linejoin="miter"
                    focusable="false"
                >
                    <path d="M4 14V4h10M34 4h10v10M44 34v10H34M14 44H4V34" />
                    <path d="M24 18v12M18 24h12" />
                </svg>
            </slot>
        </div>

        <component
            :is="`h${level}`"
            class="ef-empty-state__title"
        >
            <slot name="title">
                {{ title }}
            </slot>
        </component>

        <p
            v-if="description || $slots.description"
            class="ef-empty-state__description"
        >
            <slot name="description">
                {{ description }}
            </slot>
        </p>

        <slot />

        <div
            v-if="$slots.action"
            class="ef-empty-state__action"
        >
            <slot name="action" />
        </div>
    </div>
</template>

<style scoped>
.ef-empty-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 2.5rem 1.5rem;
    color: var(--ef-ink);
    text-align: center;
}

.ef-empty-state.is-bordered {
    border: 1px dashed var(--ef-line-strong);
}

/* 入场只是淡入，不加位移：它要管的就是挂上的那一刻 */
.ef-empty-state.is-animated {
    animation: ef-fade-in var(--duration-base) var(--ease-exit) both;
}

.ef-empty-state__graphic {
    margin-bottom: 1rem;
    color: var(--ef-ink-tertiary);
}

.ef-empty-state__graphic :deep(svg) {
    display: block;
}

.ef-empty-state__title {
    margin: 0;
    font-size: var(--text-base);
    font-weight: 500;
    line-height: 1.4;
}

.ef-empty-state__description {
    max-width: 40ch;
    margin: 0.25rem 0 0;
    color: var(--ef-ink-secondary);
    font-size: var(--text-sm);
}

.ef-empty-state__action {
    margin-top: 1.25rem;
}
</style>
