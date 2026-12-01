<script setup lang="ts">
import { computed, inject, ref } from "vue";
import { useFloating } from "../../composables/useFloating";
import { SIDE_RAIL_COLLAPSED_KEY } from "./types";

/**
 * 侧轨里的一个栏目。对应 endfield-ui 的 SideRailItem。
 * @description 当前项墨色加粗、左缘一条短竖条；收起时只剩图标，
 * 悬停或聚焦会在右侧浮出栏目名，读屏读的仍然是行内的隐藏文字。
 */
const props = withDefaults(defineProps<{
    /** 栏目名称；也可以用默认插槽，两者等价 */
    label?: string;
    /** 当前所在的栏目，输出 aria-current="page" */
    current?: boolean;
    /** 兼容别名：等同 current */
    active?: boolean;
    /** 禁用：按钮不可点，链接去掉地址 */
    disabled?: boolean;
    /** 传了就渲染成链接 */
    href?: string;
    target?: string;
    rel?: string;
}>(), {
    label: undefined,
    current: false,
    active: false,
    disabled: false,
    href: undefined,
    target: undefined,
    rel: undefined
});

const emit = defineEmits<{
    click: [event: MouseEvent];
}>();

const collapsed = inject(SIDE_RAIL_COLLAPSED_KEY, ref(false));
const isCurrent = computed<boolean>(() => props.current || props.active);
const isLink = computed<boolean>(() => props.href !== undefined);

const itemRef = ref<HTMLElement | null>(null);
const tipRef = ref<HTMLElement | null>(null);
const tipVisible = ref(false);
const { x, y, strategy } = useFloating(itemRef, tipRef, {
    placement: "right",
    offset: 0
});

/**
 * 收起时才需要浮出的名字：展开状态下文字本来就在行里。
 * @param event 原生点击事件
 */
function onClick(event: MouseEvent) {
    if (props.disabled) {
        event.preventDefault();
        return;
    }
    emit("click", event);
}

/** 收起时鼠标进入或键盘聚焦，浮出名字 */
function showTip() {
    if (!collapsed.value || props.disabled) {
        return;
    }
    tipVisible.value = true;
}

function hideTip() {
    tipVisible.value = false;
}
</script>

<template>
    <li class="ef-side-rail__item">
        <component
            :is="isLink ? 'a' : 'button'"
            ref="itemRef"
            class="ef-side-rail__link"
            :class="{ 'is-current': isCurrent, 'is-disabled': disabled }"
            :href="isLink ? (disabled ? undefined : href) : undefined"
            :target="isLink ? target : undefined"
            :rel="isLink ? rel : undefined"
            :role="isLink && disabled ? 'link' : undefined"
            :aria-disabled="disabled || undefined"
            :aria-current="isCurrent ? 'page' : undefined"
            :type="isLink ? undefined : 'button'"
            :disabled="isLink ? undefined : disabled"
            @click="onClick"
            @mouseenter="showTip"
            @mouseleave="hideTip"
            @focusin="showTip"
            @focusout="hideTip"
        >
            <span
                v-if="$slots.icon"
                class="ef-side-rail__icon"
                aria-hidden="true"
            >
                <slot name="icon" />
            </span>
            <span :class="collapsed ? 'ef-sr-only' : 'ef-side-rail__label'">
                <slot>{{ label }}</slot>
            </span>
            <span
                v-if="!collapsed && $slots.end"
                class="ef-side-rail__end"
            >
                <slot name="end" />
            </span>
        </component>

        <!-- 收起时浮出的名字：挂在 body 下，侧轨自己的滚动裁不到 -->
        <Teleport to="body">
            <div
                v-if="collapsed && tipVisible"
                ref="tipRef"
                class="ef-side-rail__tip"
                :style="{ position: strategy, left: `${x}px`, top: `${y}px` }"
                aria-hidden="true"
            >
                <slot>{{ label }}</slot>
            </div>
        </Teleport>
    </li>
</template>

<style scoped>
.ef-side-rail__item {
    position: relative;
    list-style: none;
}

.ef-side-rail__link {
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
    text-decoration: none;
    cursor: pointer;
    background: transparent;
    border: 0;
    gap: 0.75rem;
    transition: background-color var(--duration-fast) var(--ease-standard),
        color var(--duration-fast) var(--ease-standard);
}

.ef-side-rail__link:hover:not(.is-disabled) {
    color: var(--ef-ink);
    background-color: var(--ef-surface-muted);
}

.ef-side-rail__link:focus-visible {
    outline: 2px solid var(--ef-focus);
    outline-offset: -2px;
}

.ef-side-rail__link.is-current {
    color: var(--ef-ink);
    font-weight: 700;
}

/* 当前项左缘的短竖条：收起时也保留，位置不动。
   每一项都画，靠透明度和纵向缩放切换，切页时是长出来而不是跳出来 */
.ef-side-rail__link::before {
    position: absolute;
    top: 50%;
    left: 0;
    width: 0.25rem;
    height: 1.25rem;
    background-color: var(--ef-ink);
    content: "";
    opacity: 0;
    scale: 1 0.4;
    transform: translateY(-50%);
    transition: opacity var(--duration-fast) var(--ease-standard),
        scale var(--duration-fast) var(--ease-exit);
}

.ef-side-rail__link.is-current::before {
    opacity: 1;
    scale: 1;
}

.ef-side-rail__link.is-disabled {
    color: var(--ef-ink-disabled);
    cursor: not-allowed;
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

.ef-side-rail__end {
    display: flex;
    flex-shrink: 0;
    align-items: center;
}

.ef-side-rail__tip {
    z-index: var(--z-overlay);
    display: flex;
    height: 3rem;
    align-items: center;
    padding: 0 1.25rem 0 0.25rem;
    color: var(--ef-ink);
    font-size: var(--text-sm);
    font-weight: 500;
    white-space: nowrap;
    pointer-events: none;
    background-color: var(--ef-surface-muted);
    animation: ef-side-rail-tip-in var(--duration-fast) var(--ease-exit);
}

@keyframes ef-side-rail-tip-in {
    from {
        clip-path: inset(0 100% 0 0);
    }
}

/* 高对比模式下当前项的墨色短竖条会被系统抹平：换成高亮色；禁用项写明灰 */
@media (forced-colors: active) {
    .ef-side-rail__link.is-current::before {
        background-color: Highlight;
    }

    .ef-side-rail__link.is-disabled {
        color: GrayText;
    }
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
</style>
