<script setup lang="ts">
import { computed, nextTick, onMounted, provide, ref, watch } from "vue";
import { useEventListener, useScrollLock } from "@vueuse/core";
import { Close } from "../../icons";
import { useFocusTrap } from "../../composables/useFocusTrap";
import { markLeavingInert } from "../popover/overlay";
import { NAV_ACTION_LAYOUT_KEY, type NavActionLayout } from "../nav-action/types";
import { NAV_MENU_CLOSE_KEY } from "./types";

/**
 * 全屏导航菜单。对应 endfield-ui 的 NavMenu。
 * @description 窄屏上顶栏的菜单钮打开的一整屏栏目：打开时锁滚动、焦点锁在面板里，
 * Esc 关闭，关闭后焦点回到菜单钮。菜单项点击后自动收起。
 */
const props = withDefaults(defineProps<{
    /** 受控的打开状态，配合 v-model:open */
    open?: boolean;
    /** 非受控时的初始状态 */
    defaultOpen?: boolean;
    /** 菜单的名称，读屏打开时读它；没有标志时也显示在最上面一行 */
    title: string;
    /** 背景底部的一行镂空巨字，纯装饰 */
    ghost?: string;
    /** 里面那组栏目的名称 */
    navLabel?: string;
    /** 关闭钮的可访问名称 */
    closeLabel?: string;
}>(), {
    open: undefined,
    defaultOpen: false,
    title: "",
    ghost: undefined,
    navLabel: "主导航",
    closeLabel: "关闭菜单"
});

const emit = defineEmits<{
    "update:open": [open: boolean];
    change: [open: boolean];
}>();

const innerOpen = ref<boolean>(props.defaultOpen);
const isOpen = computed<boolean>(() => props.open ?? innerOpen.value);

const panelRef = ref<HTMLElement | null>(null);
const bodyRef = ref<HTMLElement | null>(null);
const scrollLock = useScrollLock(bodyRef);

useFocusTrap(panelRef, isOpen);

/* 打开时锁页面滚动，关闭时还原 */
watch(isOpen, (value) => {
    scrollLock.value = value;
}, { immediate: true });

onMounted(() => {
    bodyRef.value = document.body;
    /* 一开始就打开（defaultOpen）时，此时才拿得到 body，补锁一次 */
    scrollLock.value = isOpen.value;
});

/* 全屏菜单底部的主行动块一律通宽横条 */
provide(NAV_ACTION_LAYOUT_KEY, computed<NavActionLayout>(() => "block"));
provide(NAV_MENU_CLOSE_KEY, () => setOpen(false));

/**
 * 改状态：受控时只通知外面，非受控时自己收下。
 * @param next 目标状态
 */
function setOpen(next: boolean) {
    if (props.open === undefined) {
        innerOpen.value = next;
    }
    emit("update:open", next);
    emit("change", next);
}

/** 点菜单钮打开；真正的开关交给 setOpen */
function onTriggerClick() {
    setOpen(true);
}

/**
 * Esc 关闭。只在打开时接，避免和页面上别的浮层抢按键。
 * @param event 键盘事件
 */
function onKeydown(event: KeyboardEvent) {
    if (!isOpen.value || event.key !== "Escape") {
        return;
    }
    event.preventDefault();
    setOpen(false);
}

useEventListener(document, "keydown", onKeydown);

/* 打开后把焦点放到第一个栏目上，而不是关闭钮 */
watch(isOpen, async (value) => {
    if (!value) {
        return;
    }
    await nextTick();
    const first = bodyRef.value?.querySelector<HTMLElement>(".ef-nav-menu__item a, .ef-nav-menu__item button");
    first?.focus();
});
</script>

<template>
    <span
        v-if="$slots.trigger"
        class="ef-nav-menu__trigger"
        @click="onTriggerClick"
    >
        <slot
            name="trigger"
            :open="isOpen"
            :toggle="() => setOpen(!isOpen)"
        />
    </span>

    <Teleport to="body">
        <Transition
            name="ef-nav-menu-fade"
            @before-leave="markLeavingInert"
        >
            <div
                v-if="isOpen"
                ref="panelRef"
                class="ef-nav-menu"
                role="dialog"
                aria-modal="true"
                :aria-label="title"
                tabindex="-1"
            >
                <div class="ef-nav-menu__head">
                    <div class="ef-nav-menu__brand">
                        <slot name="brand" />
                        <span
                            v-if="!$slots.brand"
                            class="ef-nav-menu__title"
                        >{{ title }}</span>
                    </div>
                    <button
                        type="button"
                        class="ef-nav-menu__close ef-focus-ring"
                        :aria-label="closeLabel"
                        @click="setOpen(false)"
                    >
                        <Close />
                    </button>
                </div>

                <div
                    ref="bodyRef"
                    class="ef-nav-menu__body"
                >
                    <nav :aria-label="navLabel">
                        <ul class="ef-nav-menu__list">
                            <slot />
                        </ul>
                    </nav>

                    <div
                        v-if="$slots.tools"
                        class="ef-nav-menu__tools"
                    >
                        <slot name="tools" />
                    </div>

                    <div
                        class="ef-nav-menu__filler"
                        :class="{ 'has-ghost': ghost }"
                        aria-hidden="true"
                    >
                        <span
                            v-if="ghost"
                            class="ef-nav-menu__ghost ef-ghost-outline"
                        >{{ ghost }}</span>
                    </div>

                    <div
                        v-if="$slots.footer"
                        class="ef-nav-menu__footer"
                    >
                        <slot name="footer" />
                    </div>
                </div>
            </div>
        </Transition>
    </Teleport>
</template>

<style scoped>
.ef-nav-menu__trigger {
    display: contents;
}

.ef-nav-menu {
    position: fixed;
    inset: 0;
    z-index: var(--z-overlay);
    display: flex;
    flex-direction: column;
    overflow: hidden;
    color: var(--ef-ink);
    background-color: var(--ef-surface);
    outline: none;
}

.ef-nav-menu__head {
    display: flex;
    flex-shrink: 0;
    align-items: center;
    height: 3.5rem;
    padding: 0 1rem;
    background-color: var(--ef-surface);
    border-bottom: 1px solid var(--ef-line);
    gap: 0.5rem;
}

.ef-nav-menu__brand {
    display: flex;
    min-width: 0;
    flex: 1;
    align-items: center;
}

.ef-nav-menu__title {
    overflow: hidden;
    font-size: var(--text-base);
    font-weight: 500;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.ef-nav-menu__close {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    width: 2.5rem;
    height: 2.5rem;
    color: var(--ef-ink-secondary);
    background-color: var(--ef-surface-sunken);
    border: 0;
    border-radius: var(--radius-sm);
    cursor: pointer;
    transition: color var(--duration-fast) var(--ease-standard),
        background-color var(--duration-fast) var(--ease-standard),
        transform var(--duration-instant) var(--ease-standard);
}

.ef-nav-menu__close:active {
    transform: scale(0.96);
}

.ef-nav-menu__close:hover {
    color: var(--ef-ink);
    background-color: var(--ef-surface-muted);
}

.ef-nav-menu__close:focus-visible {
    outline: 2px solid var(--ef-focus);
    outline-offset: 2px;
}

.ef-nav-menu__body {
    display: flex;
    flex-direction: column;
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
}

.ef-nav-menu__list {
    display: flex;
    flex-direction: column;
    padding: 1rem;
    margin: 0;
    list-style: none;
    gap: 0.25rem;
}

.ef-nav-menu__tools {
    display: flex;
    flex-wrap: wrap;
    padding: 0.25rem;
    margin: 0 1rem;
    background-color: var(--ef-surface-muted);
    gap: 0.25rem;
}

.ef-nav-menu__filler {
    position: relative;
    flex: 1;
    overflow: hidden;
}

.ef-nav-menu__filler.has-ghost {
    min-height: 5rem;
}

.ef-nav-menu__ghost {
    position: absolute;
    bottom: 0;
    left: 1rem;
    color: transparent;
    font-family: var(--font-display);
    font-size: var(--text-6xl);
    font-weight: 700;
    line-height: 0.8;
    letter-spacing: var(--tracking-ghost);
    transform: translateY(25%);
    pointer-events: none;
    user-select: none;
    -webkit-text-stroke: 1.5px color-mix(in srgb, var(--ef-ink) 22%, transparent);
}

.ef-nav-menu__footer {
    display: flex;
    flex-shrink: 0;
    flex-direction: column;
    padding: 1rem;
    gap: 0.5rem;
}

/* 整层淡入；里面的栏目另有逐条滑入 */
.ef-nav-menu-fade-enter-active,
.ef-nav-menu-fade-leave-active {
    transition: opacity var(--duration-fast) var(--ease-standard);
}

.ef-nav-menu-fade-enter-from,
.ef-nav-menu-fade-leave-to {
    opacity: 0;
}
</style>
