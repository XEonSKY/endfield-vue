<script setup lang="ts">
import { computed, provide, useId, useSlots, watch } from "vue";
import type { Placement } from "@floating-ui/dom";
import EfPopup from "./EfPopup.vue";
import { useControllableOpen, useTriggerNode, type OverlayFocusTarget } from "./overlay";
import { POPOVER_KEY } from "./context";

/**
 * 气泡卡片。对应 endfield-ui 的 Popover。
 * @description 点击触发、里面可以操作的一小块面板；不是模态，页面其余部分照常可用。
 * 点外面、按 Esc、焦点移出去都会关，关闭后焦点回到触发元素。
 */
const props = withDefaults(defineProps<{
    /** 受控展开状态，支持 v-model:open */
    open?: boolean;
    /** 非受控时的初始状态 */
    defaultOpen?: boolean;
    /** 面板标题；有它时它就是面板的可访问名称 */
    title?: string;
    /** 标题下的一行说明，会关联给读屏 */
    description?: string;
    /** 面板出现在触发元素的哪一侧，默认 bottom */
    side?: "top" | "bottom" | "left" | "right";
    /** 和触发元素的哪一边对齐，默认 start */
    align?: "start" | "center" | "end";
    /** 没有 title 时的可访问名称 */
    ariaLabel?: string;
    /** 打开时焦点落在哪：元素、面板内选择器，或 false 不抢焦点；默认面板里第一个可聚焦元素 */
    initialFocus?: OverlayFocusTarget;
    /** 关闭后焦点回到哪：元素、面板内选择器，或 false 不恢复；默认触发元素 */
    finalFocus?: OverlayFocusTarget;
    /** 追加到面板上的 class，不改变默认样式 */
    panelClass?: string;
}>(), {
    open: undefined,
    defaultOpen: false,
    title: undefined,
    description: undefined,
    side: "bottom",
    align: "start",
    ariaLabel: undefined,
    initialFocus: undefined,
    finalFocus: undefined,
    panelClass: undefined
});

const emit = defineEmits<{
    "update:open": [open: boolean];
    open: [];
    close: [];
}>();

const slots = useSlots();
const titleId = useId();
const descriptionId = useId();
const { isOpen, setOpen, toggle } = useControllableOpen(
    () => props.open,
    (value) => emit("update:open", value),
    props.defaultOpen
);

const placement = computed<Placement>(() => (
    props.align === "center" ? props.side : `${props.side}-${props.align}`
) as Placement);

const { triggerRef, TriggerSlot } = useTriggerNode(slots, {
    props: () => ({
        "aria-haspopup": "dialog",
        "aria-expanded": isOpen.value ? "true" : "false",
        onClick: () => toggle(),
        onKeydown: (event: KeyboardEvent) => {
            if (event.key === "Escape" && isOpen.value) {
                event.stopPropagation();
                close();
            }
        }
    })
});

/** 用户主动关闭：抛 update:open 与 close */
function close() {
    setOpen(false);
}

watch(isOpen, (value) => {
    if (value) {
        emit("open");
    } else {
        emit("close");
    }
});

provide(POPOVER_KEY, { close });
</script>

<template>
    <component :is="TriggerSlot" />
    <EfPopup
        :key="placement"
        :open="isOpen"
        :reference="triggerRef"
        variant="popover"
        :placement="placement"
        :offset="4"
        :role="'dialog'"
        :aria-labelledby="title ? titleId : undefined"
        :aria-describedby="description ? descriptionId : undefined"
        :aria-label="title ? undefined : ariaLabel"
        close-on-outside
        close-on-focus-out
        close-on-escape
        focus-on-open="first"
        restore-focus
        :initial-focus="initialFocus"
        :final-focus="finalFocus"
        :panel-class="panelClass"
        @outside="close"
        @escape="close"
    >
        <div
            v-if="title || description"
            class="ef-popover__heading"
        >
            <h2
                v-if="title"
                :id="titleId"
                class="ef-popover__title"
            >
                {{ title }}
            </h2>
            <p
                v-if="description"
                :id="descriptionId"
                class="ef-popover__description"
            >
                {{ description }}
            </p>
        </div>
        <slot :close="close" />
    </EfPopup>
</template>

<style scoped>
.ef-popover__heading {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
}

.ef-popover__title {
    margin: 0;
    font-size: var(--text-base);
    font-weight: 700;
}

.ef-popover__description {
    margin: 0;
    color: var(--ef-ink-secondary);
}
</style>
