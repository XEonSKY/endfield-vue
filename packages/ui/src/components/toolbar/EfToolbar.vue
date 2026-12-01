<script setup lang="ts">
import { computed, nextTick, onMounted, provide, ref } from "vue";
import { useMutationObserver } from "@vueuse/core";
import { TOOLBAR_KEY } from "./types";
import type { ToolbarOrientation, ToolbarSize, ToolbarVariant } from "./types";

defineOptions({ name: "EfToolbar" });

/**
 * 工具栏。对应 endfield-ui 的 Toolbar。
 * @description 一排作用于同一个对象的小工具，收在一条带子里。整条只占一个 Tab 停靠点，
 * 方向键在各项之间走（Home / End 到首尾），roving tabindex 由根节点统一管理。
 * 里面放 EfToolbarButton、EfToolbarToggle、EfToolbarToggleGroup、EfToolbarGroup、EfToolbarSeparator；
 * 不要放输入框：左右方向键在输入框里是移光标。
 */
const props = withDefaults(defineProps<{
    /** 带子高 32 / 40px（里面的钮 28 / 36px），默认 md */
    size?: ToolbarSize;
    /** sunken 凹陷的底（默认）| outline 四边描边 */
    variant?: ToolbarVariant;
    /** 竖排时方向键换成上下 */
    orientation?: ToolbarOrientation;
    /** 整条禁用 */
    disabled?: boolean;
}>(), {
    size: "md",
    variant: "sunken",
    orientation: "horizontal",
    disabled: false
});

const root = ref<HTMLElement | null>(null);

provide(TOOLBAR_KEY, {
    size: computed(() => props.size),
    orientation: computed(() => props.orientation),
    disabled: computed(() => props.disabled)
});

const ITEM_SELECTOR = "[data-ef-toolbar-item]";

/** 当前工具栏里所有可参与 roving 的项（含禁用的：禁用的钮仍然走得到） */
function items(): HTMLElement[] {
    if (!root.value) {
        return [];
    }
    return Array.from(root.value.querySelectorAll<HTMLElement>(ITEM_SELECTOR));
}

let syncing = false;

/**
 * 保证整条只有一个 Tab 停靠点：当前项 tabindex 为 0，其余为 -1。
 * @description 只在同步时写 tabindex，避免自身改动再次触发 MutationObserver 造成循环。
 */
function syncTabStops() {
    if (syncing) {
        return;
    }
    const list = items();
    if (list.length === 0) {
        return;
    }
    syncing = true;
    const current = document.activeElement as HTMLElement | null;
    let active = list.find((item) => item.getAttribute("tabindex") === "0") ?? null;
    if (!active) {
        active = current && list.includes(current) ? current : list[0] ?? null;
    }
    for (const item of list) {
        item.setAttribute("tabindex", item === active ? "0" : "-1");
    }
    syncing = false;
}

onMounted(syncTabStops);

// 项是动态增删的（例如开关钮按条件出现）：变化后重新落一次停靠点
useMutationObserver(
    root,
    () => {
        void nextTick(syncTabStops);
    },
    { childList: true, subtree: true }
);

/** 点到哪一项，哪一项就成为停靠点 */
function onFocusIn(event: FocusEvent) {
    const target = event.target as HTMLElement | null;
    if (!target || !target.matches(ITEM_SELECTOR)) {
        return;
    }
    for (const item of items()) {
        item.setAttribute("tabindex", item === target ? "0" : "-1");
    }
}

/** 方向键 / Home / End 在项之间移动焦点；放不下时换行由布局负责 */
function onKeyDown(event: KeyboardEvent) {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) {
        return;
    }
    const list = items();
    if (list.length === 0) {
        return;
    }
    const current = document.activeElement as HTMLElement | null;
    const index = current ? list.indexOf(current) : -1;
    const horizontal = props.orientation === "horizontal";
    let next: number;
    if (event.key === "Home") {
        next = 0;
    } else if (event.key === "End") {
        next = list.length - 1;
    } else if (horizontal && event.key === "ArrowRight") {
        next = index < 0 ? 0 : (index + 1) % list.length;
    } else if (horizontal && event.key === "ArrowLeft") {
        next = index <= 0 ? list.length - 1 : index - 1;
    } else if (!horizontal && event.key === "ArrowDown") {
        next = index < 0 ? 0 : (index + 1) % list.length;
    } else if (!horizontal && event.key === "ArrowUp") {
        next = index <= 0 ? list.length - 1 : index - 1;
    } else {
        return;
    }
    const target = list[next];
    if (!target) {
        return;
    }
    event.preventDefault();
    for (const item of list) {
        item.setAttribute("tabindex", item === target ? "0" : "-1");
    }
    target.focus();
}

const classes = computed(() => [
    "ef-toolbar",
    "ef-toolbar--" + props.variant,
    "ef-toolbar--" + props.orientation,
    { "is-disabled": props.disabled }
]);
</script>

<template>
    <div
        ref="root"
        :class="classes"
        role="toolbar"
        :aria-orientation="orientation"
        :aria-disabled="disabled || undefined"
        :data-size="size"
        :data-variant="variant"
        :data-disabled="disabled ? '' : undefined"
        @keydown="onKeyDown"
        @focusin="onFocusIn"
    >
        <slot />
    </div>
</template>

<style scoped>
.ef-toolbar {
    display: inline-flex;
    max-width: 100%;
    gap: 2px;
    color: var(--ef-ink);
}

.ef-toolbar--horizontal {
    flex-wrap: wrap;
    align-items: center;
}

.ef-toolbar--vertical {
    flex-direction: column;
}

/* 带子的总高和输入框同档：内边距 + 里面的钮 */
.ef-toolbar--sunken {
    padding: 2px;
    background-color: var(--ef-surface-sunken);
}

.ef-toolbar--outline {
    padding: 1px;
    border: 1px solid var(--ef-line-strong);
    background-color: var(--ef-surface);
}

/* 高对比模式下底色被系统换成页面色，带子就没了：补一圈线 */
@media (forced-colors: active) {
    .ef-toolbar--sunken {
        outline: 1px solid ButtonText;
        outline-offset: -1px;
    }

    .ef-toolbar--outline {
        border-color: ButtonText;
    }

    .ef-toolbar.is-disabled.ef-toolbar--sunken {
        outline-color: GrayText;
    }

    .ef-toolbar.is-disabled.ef-toolbar--outline {
        border-color: GrayText;
    }
}
</style>
