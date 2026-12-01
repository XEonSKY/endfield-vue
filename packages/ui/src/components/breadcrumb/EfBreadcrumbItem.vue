<script setup lang="ts">
import { computed, inject, onBeforeUnmount } from "vue";
import { BREADCRUMB_KEY } from "./types";

/**
 * 面包屑里的一项。对应 endfield-ui 的 BreadcrumbItem。
 * @description 有 href 时是链接；当前页加粗、不可点，并输出 aria-current="page"。
 * 斜杠是装饰，对读屏隐藏。
 */
withDefaults(defineProps<{
    /** 传了就渲染成链接 */
    href?: string;
    target?: string;
    rel?: string;
    /** 当前页：加粗、不可点击，输出 aria-current="page"。给最后一项 */
    current?: boolean;
}>(), {
    href: undefined,
    target: undefined,
    rel: undefined,
    current: false
});

const context = inject(BREADCRUMB_KEY, null);
const id = Symbol("ef-breadcrumb-item");

if (context) {
    context.register(id);
    onBeforeUnmount(() => context.unregister(id));
}

const index = computed<number>(() => context?.indexOf(id) ?? -1);
const collapsed = computed<boolean>(() => context?.collapsed.value ?? false);
const total = computed<number>(() => context?.total.value ?? 0);

/** 折叠时中间这些项不显示：首项与靠后的 maxItems - 1 项留下 */
const hidden = computed<boolean>(() => {
    if (!context || !collapsed.value || index.value < 1) {
        return false;
    }
    const maxItems = context.maxItems ?? 0;
    if (maxItems < 2) {
        return false;
    }
    return index.value < total.value - (maxItems - 1);
});

/** 折叠状态下，被折掉的中间只在第一项的位置画一个 … */
const isEllipsis = computed<boolean>(() => collapsed.value && index.value === 1);
</script>

<template>
    <li
        v-if="!hidden"
        class="ef-breadcrumb__item"
        :data-index="index >= 0 ? index : undefined"
    >
        <span
            class="ef-breadcrumb__sep"
            aria-hidden="true"
        >/</span>
        <span
            v-if="current"
            class="ef-breadcrumb__current"
            aria-current="page"
        >
            <slot />
        </span>
        <a
            v-else-if="href !== undefined"
            class="ef-breadcrumb__link ef-focus-ring"
            :href="href"
            :target="target"
            :rel="rel"
        >
            <slot />
        </a>
        <span
            v-else
            class="ef-breadcrumb__plain"
        >
            <slot />
        </span>
    </li>
    <li
        v-else-if="isEllipsis"
        class="ef-breadcrumb__item"
        :data-index="index"
    >
        <span
            class="ef-breadcrumb__sep"
            aria-hidden="true"
        >/</span>
        <button
            type="button"
            class="ef-breadcrumb__expand ef-focus-ring"
            :aria-label="context?.expandLabel"
            aria-expanded="false"
            @click="context?.expand()"
        >
            …
        </button>
    </li>
</template>

<style scoped>
.ef-breadcrumb__item {
    display: flex;
    min-width: 0;
    align-items: baseline;
    list-style: none;
    gap: 0.5rem;
}

.ef-breadcrumb__item:first-child .ef-breadcrumb__sep {
    display: none;
}

.ef-breadcrumb__sep {
    color: var(--ef-ink-tertiary);
}

.ef-breadcrumb__current {
    font-weight: 700;
    color: var(--ef-ink);
    overflow-wrap: anywhere;
}

.ef-breadcrumb__plain {
    color: var(--ef-ink-secondary);
}

.ef-breadcrumb__link {
    color: var(--ef-ink-secondary);
    text-decoration: none;
    text-underline-offset: 4px;
    overflow-wrap: anywhere;
    transition: color var(--duration-fast) var(--ease-standard);
}

.ef-breadcrumb__link:hover {
    color: var(--ef-ink);
    text-decoration: underline;
}

.ef-breadcrumb__link:focus-visible {
    outline: 2px solid var(--ef-focus);
    outline-offset: 2px;
}

.ef-breadcrumb__expand {
    padding: 0 0.25rem;
    color: var(--ef-ink-secondary);
    font: inherit;
    cursor: pointer;
    background: transparent;
    border: 0;
    transition: color var(--duration-fast) var(--ease-standard),
        transform var(--duration-instant) var(--ease-standard);
}

.ef-breadcrumb__expand:hover {
    color: var(--ef-ink);
}

.ef-breadcrumb__expand:active {
    color: var(--ef-action-pressed);
    transform: translateY(1px);
}

.ef-breadcrumb__expand:focus-visible {
    outline: 2px solid var(--ef-focus);
    outline-offset: 2px;
}

/* 高对比模式下层级靠字色区分不出来：链接常驻下划线，当前页用更粗的一条线 */
@media (forced-colors: active) {
    .ef-breadcrumb__link {
        text-decoration: underline;
    }

    .ef-breadcrumb__current {
        text-decoration: underline;
        text-decoration-thickness: 2px;
    }

    .ef-breadcrumb__expand {
        border: 1px solid ButtonText;
    }
}
</style>
