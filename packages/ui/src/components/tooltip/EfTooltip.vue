<script setup lang="ts">
import { computed, inject, useId, useSlots, watch } from "vue";
import type { VNode } from "vue";
import type { Placement } from "@floating-ui/dom";
import { useMediaQuery } from "@vueuse/core";
import EfPopup from "../popover/EfPopup.vue";
import { useClonedSlot, useControllableOpen } from "../popover/overlay";
import { TOOLTIP_PROVIDER_KEY } from "./context";

/**
 * 文字提示。对应 endfield-ui 的 Tooltip。
 * @description 悬停或键盘聚焦时出现的一句说明；触屏上不出现。
 * 内容通过 aria-describedby 关联给触发元素，读屏能读到。
 */
const props = withDefaults(defineProps<{
    /** 提示的文字；也可以用 #content 插槽放富内容 */
    content?: string;
    /** 受控展开状态，支持 v-model:open */
    open?: boolean;
    /** 非受控时的初始状态 */
    defaultOpen?: boolean;
    /** 出现在触发元素的哪一侧，默认 top */
    side?: "top" | "bottom" | "left" | "right";
    /** 和触发元素的哪一边对齐，默认 center */
    align?: "start" | "center" | "end";
    /** 悬停多久后出现，毫秒；不传则跟随 TooltipProvider，默认 300 */
    delay?: number;
    /** 指向触发元素的小三角，默认有 */
    arrow?: boolean;
    /** 不再出现 */
    disabled?: boolean;
    /** 追加到提示面板上的 class，不改变默认样式 */
    panelClass?: string;
}>(), {
    content: undefined,
    open: undefined,
    defaultOpen: false,
    side: "top",
    align: "center",
    delay: undefined,
    arrow: true,
    disabled: false,
    panelClass: undefined
});

const emit = defineEmits<{
    "update:open": [open: boolean];
    open: [];
    close: [];
}>();

const slots = useSlots();
const provider = inject(TOOLTIP_PROVIDER_KEY, null);
const hoverable = useMediaQuery("(hover: hover)");
const contentId = useId();
const { isOpen, setOpen } = useControllableOpen(
    () => props.open,
    (value) => emit("update:open", value),
    props.defaultOpen
);

const placement = computed<Placement>(() => (
    props.align === "center" ? props.side : `${props.side}-${props.align}`
) as Placement);

const hasContent = computed(() => props.content !== undefined || Boolean(slots.content));

// 常驻的隐藏说明：与上游一致，触发元素一直带着 aria-describedby，
// 不必等到提示出现的瞬间才把说明关联上（提示本身是视觉层，读屏靠这份副本）
const showDescription = computed(() => !props.disabled && hasContent.value);

let showTimer: ReturnType<typeof setTimeout> | undefined;
let focused = false;

function clearShowTimer() {
    if (showTimer !== undefined) {
        clearTimeout(showTimer);
        showTimer = undefined;
    }
}

/** 打开提示；provider 里有刚消失的邻居时跳过延迟 */
function openNow() {
    clearShowTimer();
    if (props.disabled || !hasContent.value) {
        return;
    }
    setOpen(true);
}

function openWithDelay() {
    if (props.disabled || !hasContent.value) {
        return;
    }
    clearShowTimer();
    const wait = props.delay ?? provider?.delay() ?? 300;
    const skip = provider?.isWarm() ?? false;
    if (wait <= 0 || skip) {
        openNow();
        return;
    }
    showTimer = setTimeout(openNow, wait);
}

function closeNow() {
    clearShowTimer();
    setOpen(false);
}

watch(isOpen, (value) => {
    if (value) {
        emit("open");
    } else {
        emit("close");
    }
    if (!value) {
        provider?.warm();
    }
});

/** 触发元素上要合并的事件与描述关系 */
function triggerProps(node: VNode): Record<string, unknown> {
    const label = node.props?.["aria-label"];
    const repeats = typeof props.content === "string"
        && typeof label === "string"
        && props.content.trim() === label.trim();
    const described = showDescription.value && !repeats;
    const existing = node.props?.["aria-describedby"];
    const describedBy = described
        ? (typeof existing === "string" ? `${existing} ${contentId}` : contentId)
        : existing;

    return {
        "aria-describedby": describedBy,
        onPointerenter: () => {
            if (hoverable.value) {
                openWithDelay();
            }
        },
        onPointerleave: () => {
            // 键盘焦点还在触发元素上时不要因为指针移开而收起
            if (hoverable.value && !focused) {
                closeNow();
            }
        },
        onFocus: () => {
            focused = true;
            if (hoverable.value) {
                openNow();
            }
        },
        onBlur: () => {
            focused = false;
            closeNow();
        },
        onKeydown: (event: KeyboardEvent) => {
            if (event.key === "Escape" && isOpen.value) {
                event.stopPropagation();
                closeNow();
            }
        }
    };
}

// 触发元素既可以写在默认插槽里（比照上游的 children），也可以显式用 #trigger
const triggerSlot = (slots as Record<string, unknown>).trigger ? "trigger" : "default";
const { element: triggerRef, Slot: TriggerSlot } = useClonedSlot(slots, triggerSlot, triggerProps);
</script>

<template>
    <component :is="TriggerSlot" />
    <span
        v-if="showDescription"
        :id="contentId"
        hidden
    >
        <slot name="content">
            {{ content }}
        </slot>
    </span>
    <EfPopup
        :key="placement"
        :open="isOpen"
        :reference="triggerRef"
        variant="tooltip"
        :placement="placement"
        :offset="arrow ? 8 : 2"
        theme="inverse"
        role="tooltip"
        :panel-class="panelClass"
        close-on-escape
        @escape="closeNow"
    >
        <span
            class="ef-tooltip__content"
        >
            <slot name="content">{{ content }}</slot>
        </span>
        <span
            v-if="arrow"
            class="ef-tooltip__arrow"
            aria-hidden="true"
        />
    </EfPopup>
</template>

<style scoped>
.ef-tooltip__content {
    display: block;
}

/* 小三角：和提示同一块底色，跟着面板翻边 */
.ef-tooltip__arrow {
    position: absolute;
    width: 0.5rem;
    height: 0.5rem;
    background-color: var(--ef-surface-raised);
    rotate: 45deg;
}

/* 面板翻边后 data-side 会变，三角跟着换到对面 */
.ef-popup[data-side="bottom"] .ef-tooltip__arrow {
    top: -0.25rem;
    left: calc(50% - 0.25rem);
}

.ef-popup[data-side="top"] .ef-tooltip__arrow {
    bottom: -0.25rem;
    left: calc(50% - 0.25rem);
}

.ef-popup[data-side="left"] .ef-tooltip__arrow {
    top: calc(50% - 0.25rem);
    right: -0.25rem;
}

.ef-popup[data-side="right"] .ef-tooltip__arrow {
    top: calc(50% - 0.25rem);
    left: -0.25rem;
}

@media (forced-colors: active) {
    .ef-tooltip__arrow {
        display: none;
    }
}
</style>
