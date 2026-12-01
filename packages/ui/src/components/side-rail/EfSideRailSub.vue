<script setup lang="ts">
import { computed, inject, provide, ref, watch, type Ref } from "vue";
import { onClickOutside, useEventListener } from "@vueuse/core";
import { TriangleRight } from "../../icons";
import { useFloating } from "../../composables/useFloating";
import {
    SIDE_RAIL_COLLAPSED_KEY,
    SIDE_RAIL_SUB_KEY,
    type SideRailSubContext
} from "./types";

/**
 * 侧轨里带二级的栏目。对应 endfield-ui 的 SideRailSub。
 * @description 展开的侧轨里就地折叠；收起时没有地方展开，改成向右弹出一块菜单。
 * 当前项挪到里面时会自己展开，免得藏着看不出人在哪。
 */
const props = withDefaults(defineProps<{
    /** 这一组的名称：父项上的文字，也是子列表和弹出菜单的名称 */
    label: string;
    /** 受控的展开状态 */
    open?: boolean;
    /** 非受控时的初始状态；不传时"当前项在里面"就展开 */
    defaultOpen?: boolean;
}>(), {
    open: undefined,
    defaultOpen: undefined
});

const emit = defineEmits<{
    "update:open": [open: boolean];
    change: [open: boolean];
}>();

const collapsed = inject(SIDE_RAIL_COLLAPSED_KEY, ref(false));

const innerOpen = ref<boolean>(props.defaultOpen ?? false);
const isOpen = computed<boolean>(() => props.open ?? innerOpen.value);

/** 子项交上来的 current：父项据此显示成当前的样子并自动展开 */
const flags = ref<Ref<boolean>[]>([]);
const hasCurrent = computed<boolean>(() => flags.value.some((flag) => flag.value));

const triggerRef = ref<HTMLElement | null>(null);
const menuRef = ref<HTMLElement | null>(null);
const menuVisible = ref(false);
const { x, y, strategy } = useFloating(triggerRef, menuRef, {
    placement: "right",
    offset: 0
});

/** 子项点完收起侧轨里的弹出菜单 */
function closeMenu() {
    menuVisible.value = false;
}

provide(SIDE_RAIL_SUB_KEY, {
    placement: computed(() => (collapsed.value ? "menu" : "list")),
    close: closeMenu,
    registerCurrent(flag: Ref<boolean>) {
        flags.value = [...flags.value, flag];
    },
    unregisterCurrent(flag: Ref<boolean>) {
        flags.value = flags.value.filter((item) => item !== flag);
    }
} satisfies SideRailSubContext);

/**
 * 改展开状态：受控时只通知外面。
 * @param next 目标状态
 */
function setOpen(next: boolean) {
    if (props.open === undefined) {
        innerOpen.value = next;
    }
    emit("update:open", next);
    emit("change", next);
}

/* 当前项从别处挪进来，或者一开始就在里面：自己展开 */
watch(hasCurrent, (value, old) => {
    if (props.open !== undefined) {
        return;
    }
    if (value && !old) {
        innerOpen.value = true;
    }
}, { flush: "post" });

onClickOutside(menuRef, closeMenu, { ignore: [triggerRef] });
useEventListener(document, "keydown", (event: KeyboardEvent) => {
    if (event.key === "Escape" && menuVisible.value) {
        menuVisible.value = false;
    }
});
</script>

<template>
    <li class="ef-side-rail-sub">
        <!-- 收起：点（或悬停）父项，菜单向右浮出 -->
        <template v-if="collapsed">
            <button
                ref="triggerRef"
                type="button"
                class="ef-side-rail__link"
                :class="{ 'is-current': hasCurrent && !menuVisible }"
                aria-haspopup="true"
                :aria-expanded="menuVisible"
                :aria-label="label"
                @click="menuVisible = !menuVisible"
                @mouseenter="menuVisible = true"
            >
                <span
                    class="ef-side-rail__icon"
                    aria-hidden="true"
                >
                    <slot name="icon" />
                </span>
                <span class="ef-sr-only">{{ label }}</span>
                <TriangleRight
                    class="ef-side-rail-sub__arrow"
                    :size="8"
                    aria-hidden="true"
                />
            </button>

            <Teleport to="body">
                <div
                    v-if="menuVisible"
                    ref="menuRef"
                    class="ef-side-rail-sub__menu"
                    :style="{ position: strategy, left: `${x}px`, top: `${y}px` }"
                >
                    <p class="ef-side-rail-sub__menu-label">
                        {{ label }}
                    </p>
                    <ul
                        class="ef-side-rail-sub__menu-list"
                        :aria-label="label"
                    >
                        <slot />
                    </ul>
                </div>
            </Teleport>
        </template>

        <!-- 展开：就地折叠 -->
        <template v-else>
            <button
                type="button"
                class="ef-side-rail__link"
                :class="{ 'is-current': hasCurrent && !isOpen, 'has-current': hasCurrent }"
                :aria-expanded="isOpen"
                @click="setOpen(!isOpen)"
            >
                <span
                    class="ef-side-rail__icon"
                    aria-hidden="true"
                >
                    <slot name="icon" />
                </span>
                <span class="ef-side-rail__label">{{ label }}</span>
                <TriangleRight
                    class="ef-side-rail-sub__arrow"
                    :class="{ 'is-open': isOpen }"
                    :size="8"
                    aria-hidden="true"
                />
            </button>
            <div
                class="ef-side-rail-sub__panel"
                :class="{ 'is-open': isOpen }"
            >
                <div class="ef-side-rail-sub__panel-inner">
                    <ul
                        class="ef-side-rail-sub__list"
                        :aria-label="label"
                    >
                        <slot />
                    </ul>
                </div>
            </div>
        </template>
    </li>
</template>

<style scoped>
.ef-side-rail-sub {
    list-style: none;
}

.ef-side-rail-sub > .ef-side-rail__link {
    position: relative;
    display: flex;
    width: 100%;
    height: 3rem;
    align-items: center;
    padding: 0 1rem 0 1.25rem;
    color: var(--ef-ink-secondary);
    font-family: inherit;
    font-size: var(--text-sm);
    font-weight: 500;
    text-align: left;
    cursor: pointer;
    background: transparent;
    border: 0;
    gap: 0.75rem;
    transition: background-color var(--duration-fast) var(--ease-standard),
        color var(--duration-fast) var(--ease-standard);
}

.ef-side-rail-sub > .ef-side-rail__link:hover {
    color: var(--ef-ink);
    background-color: var(--ef-surface-muted);
}

.ef-side-rail-sub > .ef-side-rail__link:focus-visible {
    outline: 2px solid var(--ef-focus);
    outline-offset: -2px;
}

.ef-side-rail-sub > .ef-side-rail__link.is-current {
    color: var(--ef-ink);
    font-weight: 700;
}

.ef-side-rail-sub > .ef-side-rail__link.is-current::before {
    position: absolute;
    top: 50%;
    left: 0;
    width: 0.25rem;
    height: 1.25rem;
    background-color: var(--ef-ink);
    content: "";
    transform: translateY(-50%);
}

.ef-side-rail-sub > .ef-side-rail__link.has-current {
    color: var(--ef-ink);
}

.ef-side-rail__icon {
    display: flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    width: 1.5rem;
    height: 1.5rem;
}

.ef-side-rail__icon :deep(svg) {
    width: 1.25rem;
    height: 1.25rem;
}

.ef-side-rail__label {
    min-width: 0;
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.ef-side-rail-sub__arrow {
    flex-shrink: 0;
    transition: transform var(--duration-fast) var(--ease-standard);
}

.ef-side-rail-sub__arrow.is-open {
    transform: rotate(90deg);
}

/* 展开/收起用 grid-template-rows，高度从 0 过渡到内容高度 */
.ef-side-rail-sub__panel {
    display: grid;
    grid-template-rows: 0fr;
    transition: grid-template-rows var(--duration-base) var(--ease-standard);
}

.ef-side-rail-sub__panel.is-open {
    grid-template-rows: 1fr;
}

.ef-side-rail-sub__panel-inner {
    overflow: hidden;
    opacity: 0;
    transition: opacity var(--duration-fast) var(--ease-standard);
}

/* 高度先展开一点点，内容再淡进来，收起时反过来 */
.ef-side-rail-sub__panel.is-open .ef-side-rail-sub__panel-inner {
    opacity: 1;
}

/* 引线对着父项图标的中线（左起 32px） */
.ef-side-rail-sub__list {
    position: relative;
    padding: 0;
    margin: 0;
    list-style: none;
}

.ef-side-rail-sub__list::before {
    position: absolute;
    top: 0;
    bottom: 0;
    left: 2rem;
    width: 1px;
    background-color: var(--ef-line);
    content: "";
}

.ef-side-rail-sub__menu {
    z-index: var(--z-overlay);
    min-width: 12rem;
    max-height: min(24rem, var(--available-height, 24rem));
    overflow-y: auto;
    color: var(--ef-ink);
    background-color: var(--ef-surface);
    border: 1px solid var(--ef-line);
    box-shadow: var(--shadow-lg);
    overscroll-behavior: contain;
    animation: ef-side-rail-menu-in var(--duration-fast) var(--ease-exit) both;
}

@keyframes ef-side-rail-menu-in {
    from {
        opacity: 0;
        transform: translateX(calc(var(--motion-shift) * -1));
    }
}

.ef-side-rail-sub__menu-label {
    padding: 0.5rem 0.75rem;
    margin: 0;
    color: var(--ef-ink-tertiary);
    font-family: var(--font-tech);
    font-size: var(--text-xs);
    border-bottom: 1px solid var(--ef-line);
}

.ef-side-rail-sub__menu-list {
    padding: 0.25rem;
    margin: 0;
    list-style: none;
}

/* 读屏专用文字 */
.ef-sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
}

/* 高对比模式下墨色当前条、浅色引线与弹出菜单边线都会看不清：换成系统色 */
@media (forced-colors: active) {
    .ef-side-rail-sub > .ef-side-rail__link.is-current::before {
        background-color: Highlight;
    }

    .ef-side-rail-sub__list::before {
        background-color: CanvasText;
    }

    .ef-side-rail-sub__menu {
        border-color: CanvasText;
    }
}
</style>
