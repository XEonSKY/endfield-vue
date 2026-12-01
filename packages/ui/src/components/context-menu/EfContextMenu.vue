<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, provide, ref, useId, useSlots, watch } from "vue";
import EfPopup from "../popover/EfPopup.vue";
import { useEscapeLayer, useTriggerNode } from "../popover/overlay";
import { MENU_KEY, handleMenuKeydown, type MenuVariant } from "../dropdown-menu/menu";

/**
 * 右键菜单。对应 endfield-ui 的 ContextMenu。
 * @description 在一块区域上点右键（或按菜单键、Shift+F10）时出现在指针处的下拉菜单。
 * 面板和选项与下拉菜单完全一致；它只是捷径，里面的操作在页面上必须另有入口。
 */
const props = withDefaults(defineProps<{
    /** plain 跟随主题；strong 固定深色面板 */
    variant?: MenuVariant;
    /** 不再拦右键：回到浏览器自己的菜单 */
    disabled?: boolean;
    /** 面板的可访问名称 */
    ariaLabel?: string;
    /** 追加到菜单面板上的 class，不改变默认样式 */
    panelClass?: string;
}>(), {
    variant: "plain",
    disabled: false,
    ariaLabel: undefined,
    panelClass: undefined
});

const emit = defineEmits<{
    open: [];
    close: [];
}>();

const slots = useSlots();
const popup = ref<InstanceType<typeof EfPopup> | null>(null);
const anchor = ref<HTMLElement | null>(null);
const group = useId();
const isOpen = ref(false);
const point = ref({ x: 0, y: 0 });

const variant = computed<MenuVariant>(() => props.variant);
let returnFocus: HTMLElement | null = null;

/**
 * 在指针处打开菜单。
 * @param x 视口坐标 x
 * @param y 视口坐标 y
 */
function openAt(x: number, y: number) {
    if (props.disabled) {
        return;
    }
    returnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    point.value = { x, y };
    isOpen.value = true;
    emit("open");
    // 菜单已经开着时又右键了别处：锚点位置变了，手动重算一次
    void nextTick(async () => {
        await popup.value?.update();
    });
}

/**
 * 关闭菜单。
 * @param restoreFocus 把焦点还给打开前所在的元素
 */
function close(restoreFocus = false) {
    if (!isOpen.value) {
        return;
    }
    isOpen.value = false;
    emit("close");
    if (restoreFocus) {
        void nextTick(() => {
            returnFocus?.focus({ preventScroll: true });
        });
    }
}

function onContextMenu(event: MouseEvent) {
    if (props.disabled) {
        return;
    }
    event.preventDefault();
    openAt(event.clientX, event.clientY);
}

function onTriggerKeydown(event: KeyboardEvent) {
    if (props.disabled) {
        return;
    }
    const isMenuKey = event.key === "ContextMenu" || (event.shiftKey && event.key === "F10");
    if (!isMenuKey) {
        return;
    }
    event.preventDefault();
    const element = triggerRef.value;
    const rect = element?.getBoundingClientRect();
    openAt(rect?.left ?? 0, rect?.top ?? 0);
}

const { triggerRef, TriggerSlot } = useTriggerNode(slots, {
    props: () => ({
        onContextmenu: onContextMenu,
        onKeydown: onTriggerKeydown
    })
});

watch(isOpen, async (value) => {
    if (!value) {
        return;
    }
    await nextTick();
    popup.value?.panel?.focus({ preventScroll: true });
});

function onPanelKeydown(event: KeyboardEvent) {
    handleMenuKeydown(event, popup.value?.panel ?? null, {
        orientation: "vertical",
        onEscape: () => close(true),
        onTab: () => close(false)
    });
}

function onScroll(event: Event) {
    const target = event.target;
    if (target instanceof Node && popup.value?.panel?.contains(target)) {
        return;
    }
    close(false);
}

provide(MENU_KEY, { variant, group, close });

useEscapeLayer(isOpen, () => close(true));

onMounted(() => {
    document.addEventListener("scroll", onScroll, true);
});

onBeforeUnmount(() => {
    document.removeEventListener("scroll", onScroll, true);
});
</script>

<template>
    <component :is="TriggerSlot" />
    <Teleport to="body">
        <span
            v-if="isOpen"
            ref="anchor"
            class="ef-context-menu__anchor"
            :style="{ left: point.x + 'px', top: point.y + 'px' }"
            aria-hidden="true"
        />
    </Teleport>
    <EfPopup
        ref="popup"
        :open="isOpen"
        :reference="anchor"
        variant="menu"
        placement="bottom-start"
        :offset="0"
        :theme="variant === 'strong' ? 'dark' : 'inherit'"
        role="menu"
        :aria-label="ariaLabel"
        :group="group"
        :panel-class="panelClass"
        close-on-outside
        @outside="close(false)"
        @keydown="onPanelKeydown"
    >
        <slot />
    </EfPopup>
</template>

<style scoped>
/* 零尺寸的定位锚点：让浮层定位逻辑直接落在指针处 */
.ef-context-menu__anchor {
    position: fixed;
    width: 0;
    height: 0;
    pointer-events: none;
}
</style>
