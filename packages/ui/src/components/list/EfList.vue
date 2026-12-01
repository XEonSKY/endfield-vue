<script setup lang="ts">
import { computed, provide } from "vue";
import { usePreferredReducedMotion } from "@vueuse/core";
import { LIST_VARIANT, type ListVariant } from "./context";

defineOptions({ name: "EfList" });

/**
 * 列表容器。对应 endfield-ui 的 List。
 * @description 外圈不描边，里面只放 EfListRow。plain 行间一条 1px 细线；
 * band 是浅色画布上一条条固定深色的行，行间留缝。
 */
const props = withDefaults(defineProps<{
    /** plain 细线分隔（默认）| band 行带 */
    variant?: ListVariant;
}>(), {
    variant: "plain"
});

provide(LIST_VARIANT, computed(() => props.variant));

/** 减少动态效果时不挂过渡类，行直接移除（Vue 的 TransitionGroup 会当场卸载） */
const reduced = usePreferredReducedMotion();
const motion = computed(() => reduced.value !== "reduce");

/**
 * 行开始退场：Tab 进不去、读屏也不再读它。
 * @description 元素在 DOM 里还要留到动画结束，不标记的话这 200ms 里它仍然可聚焦、可读。
 * @param el 正在离开的行
 */
function onBeforeLeave(el: Element): void {
    const node = el as HTMLElement;
    node.setAttribute("inert", "");
    node.setAttribute("aria-hidden", "true");
}

/**
 * 退场被打断（同一个 key 又回来了）：把标记撤掉。
 * @param el 被打断的行
 */
function onLeaveCancelled(el: Element): void {
    const node = el as HTMLElement;
    node.removeAttribute("inert");
    node.removeAttribute("aria-hidden");
}
</script>

<template>
    <ul
        class="ef-list"
        :data-variant="variant"
    >
        <!--
            行由使用方的 v-for 给出，删除时 Vue 会先把离开的元素留到动画结束：
            高度收到 0、淡出，其余行滑到新位置。无 tag 的 TransitionGroup 不额外包一层，
            ul > li 的结构和 :deep 选择器都不变。
        -->
        <TransitionGroup
            name="ef-list"
            :css="motion"
            @before-leave="onBeforeLeave"
            @leave-cancelled="onLeaveCancelled"
        >
            <slot />
        </TransitionGroup>
    </ul>
</template>

<style scoped>
.ef-list {
    padding: 0;
    margin: 0;
    color: var(--ef-ink);
    list-style: none;
}

.ef-list[data-variant="plain"] > :deep(.ef-list__item + .ef-list__item) {
    border-top: 1px solid var(--ef-line);
}

.ef-list[data-variant="band"] {
    display: flex;
    flex-direction: column;
    gap: 0.375rem;
    padding: 0.75rem;
    background-color: var(--ef-surface-sunken);
}

/*
 * 退出：整行从 1fr 收到 0fr 并淡出（约 180ms）；行内的上下内边距一起收，
 * 收完 Vue 才移除元素，下面的行由 move 过渡滑上来。
 * 选择器用 :deep：行是使用方的插槽内容，不带本组件的 scope 标记。
 */
.ef-list :deep(.ef-list-leave-active) {
    display: grid;
    grid-template-rows: 0fr;
    overflow: hidden;
    pointer-events: none;
    opacity: 0;
    transition:
        grid-template-rows var(--duration-fast) var(--ease-standard),
        opacity var(--duration-fast) var(--ease-standard);
}

.ef-list :deep(.ef-list-leave-from) {
    grid-template-rows: 1fr;
    opacity: 1;
}

.ef-list :deep(.ef-list-leave-active > *) {
    min-height: 0;
    overflow: hidden;
    transition: padding-block var(--duration-fast) var(--ease-standard);
}

.ef-list :deep(.ef-list-leave-to > *) {
    padding-top: 0;
    padding-bottom: 0;
}

/* 新行淡入 */
.ef-list :deep(.ef-list-enter-from) {
    opacity: 0;
}

.ef-list :deep(.ef-list-enter-active) {
    transition: opacity var(--duration-fast) var(--ease-standard);
}

/* 剩下的行滑到新位置 */
.ef-list :deep(.ef-list-move) {
    transition: transform var(--duration-fast) var(--ease-standard);
}
</style>
