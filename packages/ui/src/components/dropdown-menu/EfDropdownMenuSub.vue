<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from "vue";
import { TriangleRight } from "../../icons";
import EfPopup from "../popover/EfPopup.vue";
import { useEscapeLayer } from "../popover/overlay";
import { getMenuItems, handleMenuKeydown, useMenuContext } from "./menu";

/**
 * 子菜单。对应 endfield-ui 的 DropdownMenuSub。
 * @description 菜单里的一行，指针停留或按 → 时在侧边展开另一块面板。
 * 只做一层：再往下套，指针要走的路太长，不如换成弹窗或单独的页面。
 */
const props = withDefaults(defineProps<{
    /** 这一行的文字 */
    label: string;
    /** 子面板出现在哪一侧，默认 right-start（放不下时自动翻） */
    side?: "right" | "left";
    disabled?: boolean;
}>(), {
    side: "right",
    disabled: false
});

const menu = useMenuContext();
const variant = computed(() => menu?.variant.value ?? "plain");
const placement = computed(() => (props.side === "left" ? "left-start" : "right-start"));

const rowRef = ref<HTMLElement | null>(null);
const popup = ref<InstanceType<typeof EfPopup> | null>(null);
const subOpen = ref(false);

let openTimer: ReturnType<typeof setTimeout> | undefined;
let closeTimer: ReturnType<typeof setTimeout> | undefined;

function clearTimers() {
    if (openTimer !== undefined) {
        clearTimeout(openTimer);
        openTimer = undefined;
    }
    if (closeTimer !== undefined) {
        clearTimeout(closeTimer);
        closeTimer = undefined;
    }
}

/**
 * 展开子面板。
 * @param focusFirst 键盘打开时把焦点放到第一项
 */
function openSub(focusFirst = false) {
    if (props.disabled) {
        return;
    }
    clearTimers();
    subOpen.value = true;
    if (!focusFirst) {
        return;
    }
    void nextTick(() => {
        const panel = popup.value?.panel ?? null;
        (getMenuItems(panel)[0] ?? panel)?.focus({ preventScroll: true });
    });
}

/**
 * 收起子面板。
 * @param restoreFocus 把焦点还给这一行
 */
function closeSub(restoreFocus = false) {
    clearTimers();
    if (!subOpen.value) {
        return;
    }
    subOpen.value = false;
    if (restoreFocus) {
        rowRef.value?.focus({ preventScroll: true });
    }
}

function onRowPointerEnter() {
    if (subOpen.value || props.disabled) {
        return;
    }
    clearTimers();
    openTimer = setTimeout(() => openSub(false), 100);
}

function onRowPointerLeave() {
    if (openTimer !== undefined) {
        clearTimeout(openTimer);
        openTimer = undefined;
    }
    closeTimer = setTimeout(() => closeSub(false), 150);
}

function onPanelPointerEnter() {
    clearTimers();
}

function onPanelPointerLeave() {
    closeTimer = setTimeout(() => closeSub(false), 150);
}

function onRowClick() {
    if (props.disabled) {
        return;
    }
    if (subOpen.value) {
        closeSub(true);
        return;
    }
    openSub(true);
}

function onRowKeydown(event: KeyboardEvent) {
    if (props.disabled) {
        return;
    }
    if (event.key === "ArrowRight" || event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        event.stopPropagation();
        openSub(true);
        return;
    }
    if (event.key === "Escape" && subOpen.value) {
        event.preventDefault();
        event.stopPropagation();
        closeSub(true);
    }
}

function onFocusIn(event: FocusEvent) {
    if (!subOpen.value) {
        return;
    }
    const target = event.target as Node | null;
    if (target && (rowRef.value?.contains(target) || popup.value?.panel?.contains(target))) {
        return;
    }
    closeSub(false);
}

function onPanelKeydown(event: KeyboardEvent) {
    handleMenuKeydown(event, popup.value?.panel ?? null, {
        orientation: "vertical",
        onEscape: () => closeSub(true),
        onTab: () => closeSub(false),
        onArrowLeft: () => closeSub(true)
    });
}

useEscapeLayer(subOpen, () => closeSub(true));

onMounted(() => {
    document.addEventListener("focusin", onFocusIn);
});

onBeforeUnmount(() => {
    document.removeEventListener("focusin", onFocusIn);
});
</script>

<template>
    <button
        ref="rowRef"
        type="button"
        class="ef-menu__item ef-menu__sub-row"
        :class="{ 'is-open': subOpen }"
        :data-variant="variant"
        :data-disabled="disabled ? '' : undefined"
        role="menuitem"
        tabindex="-1"
        aria-haspopup="menu"
        :aria-expanded="subOpen ? 'true' : 'false'"
        :aria-disabled="disabled ? 'true' : undefined"
        @click="onRowClick"
        @keydown="onRowKeydown"
        @pointerenter="onRowPointerEnter"
        @pointerleave="onRowPointerLeave"
    >
        <span
            v-if="$slots['icon-start']"
            class="ef-menu__icon"
            aria-hidden="true"
        >
            <slot name="icon-start" />
        </span>
        <span class="ef-menu__label">{{ label }}</span>
        <span
            class="ef-menu__sub-arrow"
            aria-hidden="true"
        >
            <TriangleRight :size="10" />
        </span>
    </button>

    <EfPopup
        ref="popup"
        :open="subOpen"
        :reference="rowRef"
        variant="menu"
        :placement="placement"
        :offset="2"
        :theme="variant === 'strong' ? 'dark' : 'inherit'"
        :group="menu?.group"
        role="menu"
        close-on-outside
        @outside="closeSub(false)"
        @keydown="onPanelKeydown"
    >
        <div
            class="ef-menu__sub-panel"
            @pointerenter="onPanelPointerEnter"
            @pointerleave="onPanelPointerLeave"
        >
            <slot />
        </div>
    </EfPopup>
</template>

<style scoped>
.ef-menu__item {
    position: relative;
    display: flex;
    width: 100%;
    min-height: 2.25rem;
    align-items: center;
    gap: 0.5rem;
    padding: 0.375rem 0.75rem;
    color: inherit;
    font: inherit;
    font-size: var(--text-sm);
    line-height: 1.4;
    text-align: left;
    background: transparent;
    border: 0;
    border-radius: 0;
    cursor: default;
    user-select: none;
    transition: background-color var(--duration-fast) var(--ease-standard),
        color var(--duration-fast) var(--ease-standard);
}

.ef-menu__item:hover,
.ef-menu__item:focus-visible,
.ef-menu__sub-row.is-open {
    background-color: color-mix(in srgb, var(--ef-ink) 5%, transparent);
}

.ef-menu__item:active:not([data-disabled]):not(.is-open) {
    background-color: color-mix(in srgb, var(--ef-ink) 9%, transparent);
}

.ef-menu__item:focus-visible {
    outline: 2px solid var(--ef-focus);
    outline-offset: -2px;
}

.ef-menu__item[data-disabled] {
    color: var(--ef-ink-disabled);
    background-color: transparent;
    cursor: not-allowed;
}

.ef-menu__icon {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
}

.ef-menu__icon :deep(svg) {
    width: 1rem;
    height: 1rem;
}

.ef-menu__label {
    min-width: 0;
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.ef-menu__sub-arrow {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    margin-left: 1rem;
    color: var(--ef-ink-secondary);
}

/* 子面板展开时小三角转成朝下，指回它打开的那一层 */
.ef-menu__sub-arrow :deep(svg) {
    transition: transform var(--duration-fast) var(--ease-standard);
}

.ef-menu__sub-row.is-open .ef-menu__sub-arrow :deep(svg) {
    transform: rotate(90deg);
}

.ef-menu__sub-panel {
    min-width: 0;
}
</style>
