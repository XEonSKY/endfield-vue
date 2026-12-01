<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";
import { nextSlotIndex, type SlotPosition } from "./next-index";

defineOptions({ name: "EfItemGrid" });

/**
 * 物品格的矩阵。对应 endfield-ui 的 ItemGrid。
 * @description 一组 EfItemSlot 排成自动填充的网格，整个矩阵只占一个 Tab 停靠点，
 * 进去之后用方向键在格子之间走。给它一个 aria-label，说明这是哪一组物品。
 * 默认每格最小 72px、间距 8px，四周留 4px 给选中格的角括号。
 */
const gridRef = ref<HTMLElement | null>(null);

const CONTROL = "[data-slot-control]";
/** 禁用的按钮本来就聚焦不了；禁用的链接只是标了 aria-disabled */
const ENABLED = `${CONTROL}:not(:disabled):not([aria-disabled="true"])`;
const SELECTED = '[aria-pressed="true"], [aria-current]';

let observer: MutationObserver | undefined;

/**
 * 重新决定哪个格子能被 Tab 停到。
 * @description 漫游 tabindex：优先是上次聚焦的那一格，其次是选中的，再其次是第一格。
 * 直接写在 DOM 上——格子自己不管 tabindex，Vue 不会把它改回去。
 */
function syncTabStops() {
    const grid = gridRef.value;
    if (!grid) {
        return;
    }
    const enabled = Array.from(grid.querySelectorAll<HTMLElement>(ENABLED));
    const stop = enabled.find((control) => control === document.activeElement) ??
        enabled.find((control) => control.getAttribute("tabindex") === "0") ??
        enabled.find((control) => control.matches(SELECTED)) ??
        enabled[0];
    for (const control of Array.from(grid.querySelectorAll<HTMLElement>(CONTROL))) {
        const next = control === stop ? "0" : "-1";
        if (control.getAttribute("tabindex") !== next) {
            control.setAttribute("tabindex", next);
        }
    }
}

function onFocus(event: FocusEvent) {
    const target = event.target as HTMLElement | null;
    const grid = gridRef.value;
    if (!target || !grid || !target.matches(CONTROL)) {
        return;
    }
    // 焦点到了哪一格（方向键走过去的，或者点的），停靠点就跟到哪一格
    for (const control of Array.from(grid.querySelectorAll<HTMLElement>(CONTROL))) {
        control.setAttribute("tabindex", control === target ? "0" : "-1");
    }
}

function onKeyDown(event: KeyboardEvent) {
    if (event.defaultPrevented) {
        return;
    }
    const keys = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"];
    if (!keys.includes(event.key)) {
        return;
    }
    if (event.altKey || event.metaKey || event.shiftKey) {
        return;
    }
    const ctrl = event.ctrlKey;
    // Ctrl 只和 Home / End 配
    if (ctrl && event.key !== "Home" && event.key !== "End") {
        return;
    }

    const grid = gridRef.value;
    if (!grid) {
        return;
    }
    const controls = Array.from(grid.querySelectorAll<HTMLElement>(ENABLED));
    const current = controls.indexOf(document.activeElement as HTMLElement);
    if (current === -1) {
        return;
    }

    // 网格是自动填充的，一行几格随宽度变：按格子此刻的实际位置算
    const positions: SlotPosition[] = controls.map((control) => {
        const rect = control.getBoundingClientRect();
        return { top: rect.top, left: rect.left };
    });
    const next = nextSlotIndex(positions, current, event.key, ctrl);

    // 走到边上不动的时候也拦下来，免得页面跟着滚
    event.preventDefault();
    if (next !== current) {
        controls[next]?.focus();
    }
}

onMounted(() => {
    syncTabStops();
    const grid = gridRef.value;
    if (!grid) {
        return;
    }
    // 格子增减、禁用状态变化之后重新定一次；只盯这些，自己改 tabindex 不会再触发
    observer = new MutationObserver(syncTabStops);
    observer.observe(grid, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["disabled", "aria-disabled"]
    });
});

onBeforeUnmount(() => {
    observer?.disconnect();
});
</script>

<template>
    <div
        ref="gridRef"
        class="ef-item-grid"
        role="group"
        @focus="onFocus"
        @keydown="onKeyDown"
    >
        <slot />
    </div>
</template>

<style scoped>
.ef-item-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(4.5rem, 1fr));
    gap: 0.5rem;
    /* 四周留 4px：选中格的角括号画在格子外面，不能被容器裁掉 */
    padding: 0.25rem;
}
</style>
