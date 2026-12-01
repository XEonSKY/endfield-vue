<script setup lang="ts">
import { computed, nextTick, provide, ref, useId, useSlots, watch } from "vue";
import type { Placement } from "@floating-ui/dom";
import type { VNode } from "vue";
import EfPopup from "../popover/EfPopup.vue";
import { useControllableOpen, useEscapeLayer, useTriggerNode } from "../popover/overlay";
import { MENU_KEY, getMenuItems, handleMenuKeydown } from "../dropdown-menu/menu";

/**
 * 展开条。对应 endfield-ui 的 FlyoutBar。
 * @description 从一个图标按钮旁边"拉开"的一条横排操作。语义和键盘都是横向菜单：
 * ← → 移动、回车选择、Esc 关闭。选项多于六个或者要文字才看得懂时用下拉菜单。
 */
const props = withDefaults(defineProps<{
    /** 受控展开状态，支持 v-model:open */
    open?: boolean;
    /** 非受控时的初始状态 */
    defaultOpen?: boolean;
    /** 展开在触发按钮的哪一侧，默认 right */
    side?: "right" | "left";
    /** 横条的可访问名称；不传时读屏取触发按钮的名称 */
    ariaLabel?: string;
}>(), {
    open: undefined,
    defaultOpen: false,
    side: "right",
    ariaLabel: undefined
});

const emit = defineEmits<{
    "update:open": [open: boolean];
    open: [];
    close: [];
}>();

const slots = useSlots();
const popup = ref<InstanceType<typeof EfPopup> | null>(null);
const group = useId();
const variant = computed(() => "plain" as const);

const { isOpen, setOpen, toggle } = useControllableOpen(
    () => props.open,
    (value) => emit("update:open", value),
    props.defaultOpen
);

const placement = computed<Placement>(() => props.side);
// 面板的名称取自触发按钮：给它补一个 id，再用 aria-labelledby 指回来（同上游的基元）
const generatedTriggerId = "ef-flyout-trigger-" + useId();
const triggerElementId = ref<string | null>(null);
const popupLabelledby = computed(() => (
    props.ariaLabel ? undefined : triggerElementId.value ?? generatedTriggerId
));
let returnFocus: HTMLElement | null = null;
// 键盘打开时要直接进到第一项（鼠标打开只把焦点放在面板上）
let focusFirstOnOpen = false;

/**
 * 关闭展开条。
 * @param restoreFocus 把焦点还给触发按钮
 */
function close(restoreFocus = false) {
    setOpen(false);
    if (restoreFocus) {
        void nextTick(() => {
            (returnFocus ?? triggerRef.value)?.focus({ preventScroll: true });
        });
    }
}

watch(isOpen, async (value) => {
    if (value) {
        emit("open");
    } else {
        emit("close");
    }
    if (!value) {
        return;
    }
    returnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : triggerRef.value;
    await nextTick();
    const panel = popup.value?.panel ?? null;
    if (focusFirstOnOpen) {
        (getMenuItems(panel)[0] ?? panel)?.focus({ preventScroll: true });
        focusFirstOnOpen = false;
        return;
    }
    panel?.focus({ preventScroll: true });
});

function onTriggerKeydown(event: KeyboardEvent) {
    if (isOpen.value && event.key === "Escape") {
        event.stopPropagation();
        close(true);
        return;
    }
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        event.preventDefault();
        setOpen(true);
        return;
    }
    // 回车 / 空格会再触发一次 click：这里先记下"键盘打开"，等面板挂上后进第一项
    if (!isOpen.value && (event.key === "Enter" || event.key === " ")) {
        focusFirstOnOpen = true;
    }
}

const { triggerRef, TriggerSlot } = useTriggerNode(slots, {
    props: (node: VNode) => {
        const existingId = node.props?.["id"];
        const id = typeof existingId === "string" && existingId.length > 0
            ? existingId
            : generatedTriggerId;
        if (triggerElementId.value !== id) {
            triggerElementId.value = id;
        }
        return {
            id,
            "aria-haspopup": "menu",
            "aria-expanded": isOpen.value ? "true" : "false",
            onClick: () => toggle(),
            onKeydown: onTriggerKeydown
        };
    }
});

function onPanelKeydown(event: KeyboardEvent) {
    handleMenuKeydown(event, popup.value?.panel ?? null, {
        orientation: "horizontal",
        onEscape: () => close(true),
        onTab: () => close(false)
    });
}

provide(MENU_KEY, { variant, group, close });

useEscapeLayer(isOpen, () => close(true));
</script>

<template>
    <component :is="TriggerSlot" />
    <EfPopup
        ref="popup"
        :key="placement"
        :open="isOpen"
        :reference="triggerRef"
        variant="flyout"
        :placement="placement"
        :offset="0"
        theme="dark"
        role="menu"
        aria-orientation="horizontal"
        :aria-label="ariaLabel"
        :aria-labelledby="popupLabelledby"
        close-on-outside
        @outside="close(false)"
        @keydown="onPanelKeydown"
    >
        <slot />
    </EfPopup>
</template>
