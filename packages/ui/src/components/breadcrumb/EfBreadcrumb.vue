<script setup lang="ts">
import { computed, nextTick, provide, ref } from "vue";
import { BREADCRUMB_KEY } from "./types";

/**
 * 层级路径。对应 endfield-ui 的 Breadcrumb。
 * @description 形如 `// 档案 / 干员 / 详情`：双斜杠起头，单斜杠分隔。
 * 超过 maxItems 时保留首项和靠后的几项，中间折成 … ，点击展开。
 */
const props = withDefaults(defineProps<{
    /** 最多显示几项；不传则全部显示 */
    maxItems?: number;
    /** 折叠按钮的可访问名称 */
    expandLabel?: string;
    /** 导航地标的名称 */
    label?: string;
}>(), {
    maxItems: undefined,
    expandLabel: "显示完整路径",
    label: "面包屑"
});

const expanded = ref(false);
const listRef = ref<HTMLOListElement | null>(null);
const ids = ref<symbol[]>([]);

const total = computed<number>(() => ids.value.length);
const collapsed = computed<boolean>(() => {
    if (props.maxItems === undefined || props.maxItems < 2) {
        return false;
    }
    return total.value > props.maxItems && !expanded.value;
});

/**
 * 项在 setup 时登记，顺序就是模板里的顺序。
 * @param id 项的稳定标识
 */
function register(id: symbol) {
    ids.value = [...ids.value, id];
}

/**
 * 项卸载时把它摘掉，总项数与位置跟着更新。
 * @param id 项的稳定标识
 */
function unregister(id: symbol) {
    ids.value = ids.value.filter((item) => item !== id);
}

/**
 * 展开完整路径，并把焦点交给第一个刚露出来的链接——
 * 折叠按钮随即消失，键盘用户不会掉回页面开头。
 */
function expand() {
    expanded.value = true;
    void nextTick(() => {
        listRef.value
            ?.querySelector<HTMLElement>('[data-index="1"] a, [data-index="1"] button')
            ?.focus();
    });
}

provide(BREADCRUMB_KEY, {
    register,
    unregister,
    indexOf: (id: symbol) => ids.value.indexOf(id),
    total,
    collapsed,
    expand,
    expandLabel: props.expandLabel,
    maxItems: props.maxItems
});
</script>

<template>
    <nav
        class="ef-breadcrumb"
        :aria-label="label"
    >
        <span
            class="ef-breadcrumb__prefix"
            aria-hidden="true"
        >{{ "//" }}</span>
        <ol
            ref="listRef"
            class="ef-breadcrumb__list"
        >
            <slot />
        </ol>
    </nav>
</template>

<style scoped>
.ef-breadcrumb {
    display: flex;
    align-items: baseline;
    color: var(--ef-ink);
    font-size: var(--text-sm);
    gap: 0.5rem;
}

.ef-breadcrumb__prefix {
    flex-shrink: 0;
    color: var(--ef-ink-tertiary);
}

.ef-breadcrumb__list {
    display: flex;
    min-width: 0;
    flex-wrap: wrap;
    align-items: baseline;
    padding: 0;
    margin: 0;
    list-style: none;
    column-gap: 0.5rem;
    row-gap: 0.25rem;
}
</style>
