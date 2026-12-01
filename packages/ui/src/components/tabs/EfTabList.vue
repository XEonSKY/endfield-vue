<script setup lang="ts">
import { computed, inject, nextTick, onMounted, ref, watch } from "vue";
import { useEventListener, useResizeObserver } from "@vueuse/core";
import { TABS_KEY } from "./types";

/**
 * 页签的一栏。对应 endfield-ui 的 TabList。
 * @description 方向键 / Home / End 在页签之间移动焦点并直接切换（roving tabindex）。
 * capsule 变体里那块墨底画在这一栏上，换页签时是同一块滑过去。
 */
const context = inject(TABS_KEY, null);

const listRef = ref<HTMLElement | null>(null);
const pillVisible = ref(false);
const pillLeft = ref(0);
const pillTop = ref(0);
const pillWidth = ref(0);
const pillHeight = ref(0);

const variant = computed(() => context?.variant ?? "block");

const pillStyle = computed(() => ({
    width: `${pillWidth.value}px`,
    height: `${pillHeight.value}px`,
    opacity: pillVisible.value ? 1 : 0,
    transform: `translate(${pillLeft.value}px, ${pillTop.value}px)`
}));

/**
 * 量出选中页签的位置，让胶囊底块滑过去。
 * @description offsetLeft / offsetWidth 相对列表的填充盒，列表自己滚动时底块跟着内容走。
 */
function measure() {
    const list = listRef.value;
    if (!list) {
        return;
    }
    const tab = list.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]');
    if (!tab) {
        pillVisible.value = false;
        return;
    }
    pillVisible.value = true;
    pillLeft.value = tab.offsetLeft;
    pillTop.value = tab.offsetTop;
    pillWidth.value = tab.offsetWidth;
    pillHeight.value = tab.offsetHeight;
}

watch(
    () => context?.value.value,
    () => {
        void nextTick(measure);
    }
);

onMounted(() => {
    void nextTick(measure);
    if (typeof document !== "undefined" && document.fonts) {
        void document.fonts.ready.then(measure);
    }
});

useResizeObserver(listRef, measure);
useEventListener(window, "resize", measure);

/**
 * roving tabindex：左右箭头循环，Home / End 到头。
 * @param event 键盘事件
 */
function onKeydown(event: KeyboardEvent) {
    const list = event.currentTarget as HTMLElement;
    const tabs = Array.from(list.querySelectorAll<HTMLButtonElement>('[role="tab"]:not(:disabled)'));
    const index = tabs.indexOf(document.activeElement as HTMLButtonElement);
    if (index === -1) {
        return;
    }

    let next: number;
    switch (event.key) {
        case "ArrowRight":
            next = (index + 1) % tabs.length;
            break;
        case "ArrowLeft":
            next = (index - 1 + tabs.length) % tabs.length;
            break;
        case "Home":
            next = 0;
            break;
        case "End":
            next = tabs.length - 1;
            break;
        default:
            return;
    }

    event.preventDefault();
    const target = tabs[next];
    target?.focus();
    target?.click();
}
</script>

<template>
    <div
        ref="listRef"
        class="ef-tabs__list"
        :class="`ef-tabs__list--${variant}`"
        role="tablist"
        aria-orientation="horizontal"
        @keydown="onKeydown"
    >
        <span
            v-if="variant === 'capsule'"
            class="ef-tabs__pill"
            aria-hidden="true"
            :style="pillStyle"
        />
        <slot />
    </div>
</template>

<style scoped>
.ef-tabs__list {
    position: relative;
    display: flex;
    overflow-x: auto;
    scrollbar-width: thin;
}

.ef-tabs__list--block {
    align-items: stretch;
}

.ef-tabs__list--capsule {
    padding: 0.25rem;
    gap: 0.5rem;
}

/* 楔形坐在一条墨线上：亮色页面上黄色对白底的明度差很小，靠这条线托住 */
.ef-tabs__list--wedge {
    border-bottom: 2px solid var(--ef-ink);
    align-items: stretch;
}

/* 胶囊的滑动底：换页签时同一块滑过去，宽度跟着目标走 */
.ef-tabs__pill {
    position: absolute;
    top: 0;
    left: 0;
    z-index: 0;
    background-color: var(--ef-surface-inverse);
    border-radius: 9999px;
    transition: transform var(--duration-fast) var(--ease-standard),
        width var(--duration-fast) var(--ease-standard),
        height var(--duration-fast) var(--ease-standard),
        opacity var(--duration-fast) var(--ease-standard);
    pointer-events: none;
}

/* 高对比模式：滑动的那块底改用系统的「选中」色，否则和页面同色 */
@media (forced-colors: active) {
    .ef-tabs__pill {
        background-color: Highlight;
    }
}
</style>
