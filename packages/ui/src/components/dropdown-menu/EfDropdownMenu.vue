<script setup lang="ts">
import { computed, nextTick, provide, ref, useId, useSlots, watch } from "vue";
import type { Placement } from "@floating-ui/dom";
import type { VNode } from "vue";
import EfPopup from "../popover/EfPopup.vue";
import { useControllableOpen, useEscapeLayer, useTriggerNode } from "../popover/overlay";
import {
    MENU_KEY,
    getMenuItems,
    handleMenuKeydown,
    type MenuVariant
} from "./menu";

/**
 * 下拉菜单。对应 endfield-ui 的 DropdownMenu。
 * @description 点击触发的一组操作或选项。方向键移动、回车选择、Esc 关闭、按首字母跳转；
 * 危险项放最后并和其他项隔开。面板挂在 <body> 下，开着时点外面关闭。
 */
const props = withDefaults(defineProps<{
    /** 受控展开状态，支持 v-model:open */
    open?: boolean;
    /** 非受控时的初始状态 */
    defaultOpen?: boolean;
    /** plain 跟随主题；strong 固定深色面板，当前项整行黄底 */
    variant?: MenuVariant;
    /** 出现在触发元素的哪一侧，默认 bottom */
    side?: "top" | "bottom" | "left" | "right";
    /** 和触发元素的哪一边对齐，默认 start */
    align?: "start" | "center" | "end";
    /** 面板的可访问名称 */
    ariaLabel?: string;
    /** 追加到菜单面板上的 class，不改变默认样式 */
    panelClass?: string;
}>(), {
    open: undefined,
    defaultOpen: false,
    variant: "plain",
    side: "bottom",
    align: "start",
    ariaLabel: undefined,
    panelClass: undefined
});

const emit = defineEmits<{
    "update:open": [open: boolean];
    open: [];
    close: [];
}>();

const slots = useSlots();
const popup = ref<InstanceType<typeof EfPopup> | null>(null);
const group = useId();
// 面板的名称取自触发按钮：给它补一个 id，再用 aria-labelledby 指回来（同上游的基元）
const generatedTriggerId = "ef-menu-trigger-" + useId();
const triggerElementId = ref<string | null>(null);
const popupLabelledby = computed(() => (
    props.ariaLabel ? undefined : triggerElementId.value ?? generatedTriggerId
));

const { isOpen, setOpen, toggle } = useControllableOpen(
    () => props.open,
    (value) => emit("update:open", value),
    props.defaultOpen
);

const placement = computed<Placement>(() => (
    props.align === "center" ? props.side : props.side + "-" + props.align
) as Placement);

const variant = computed<MenuVariant>(() => props.variant);

let returnFocus: HTMLElement | null = null;
let focusFirstOnOpen = false;

/**
 * 关闭菜单。
 * @param restoreFocus 是否把焦点还给打开前的元素（Esc、选择之后）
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

/** 触发元素上的键盘：方向键打开菜单，Esc 关闭 */
function onTriggerKeydown(event: KeyboardEvent) {
    if (isOpen.value && event.key === "Escape") {
        event.stopPropagation();
        close(true);
        return;
    }
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        if (isOpen.value) {
            return;
        }
        focusFirstOnOpen = true;
        setOpen(true);
        return;
    }
    // 回车 / 空格随后会触发 click 打开菜单：记下"键盘打开"，面板挂上后直接进第一项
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
        orientation: "vertical",
        onEscape: () => close(true),
        onTab: () => close(false)
    });
}

provide(MENU_KEY, { variant, group, close });

// 每一层菜单各自登记一层 Esc：子菜单先关，之后才轮到主菜单
useEscapeLayer(isOpen, () => close(true));
</script>

<template>
    <component :is="TriggerSlot" />
    <EfPopup
        ref="popup"
        :key="placement"
        :open="isOpen"
        :reference="triggerRef"
        variant="menu"
        :placement="placement"
        :offset="4"
        :theme="variant === 'strong' ? 'dark' : 'inherit'"
        role="menu"
        :aria-label="ariaLabel"
        :aria-labelledby="popupLabelledby"
        :group="group"
        :panel-class="panelClass"
        close-on-outside
        @outside="close(false)"
        @keydown="onPanelKeydown"
    >
        <slot />
    </EfPopup>
</template>
