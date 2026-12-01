<script setup lang="ts">
import { computed, useSlots, watch } from "vue";
import type { Placement } from "@floating-ui/dom";
import EfPopup from "../popover/EfPopup.vue";
import { useControllableOpen, useTriggerNode } from "../popover/overlay";

/**
 * 悬浮卡。对应 endfield-ui 的 HoverCard。
 * @description 指针停在一个链接上时，在旁边预览它的去处；面板就是气泡卡片那一块。
 * 触屏上不出现，读屏也不读它——里面只能放"点进去也看得到"的内容。
 */
const props = withDefaults(defineProps<{
    /** 受控展开状态，支持 v-model:open */
    open?: boolean;
    /** 非受控时的初始状态 */
    defaultOpen?: boolean;
    /** 卡片里的标题 */
    title?: string;
    /** 标题下的一行说明 */
    description?: string;
    /** 出现在链接的哪一侧，默认 bottom */
    side?: "top" | "bottom" | "left" | "right";
    /** 和链接的哪一边对齐，默认 start */
    align?: "start" | "center" | "end";
    /** 指针停住多久后出现，毫秒，默认 600 */
    delay?: number;
    /** 指针离开多久后消失，毫秒，默认 300 */
    closeDelay?: number;
    /** 不再出现 */
    disabled?: boolean;
    /** 追加到卡片面板上的 class，不改变默认样式 */
    panelClass?: string;
}>(), {
    open: undefined,
    defaultOpen: false,
    title: undefined,
    description: undefined,
    side: "bottom",
    align: "start",
    delay: 600,
    closeDelay: 300,
    disabled: false,
    panelClass: undefined
});

const emit = defineEmits<{
    "update:open": [open: boolean];
    open: [];
    close: [];
}>();

const slots = useSlots();

const { isOpen, setOpen } = useControllableOpen(
    () => props.open,
    (value) => emit("update:open", value),
    props.defaultOpen
);

const placement = computed<Placement>(() => (
    props.align === "center" ? props.side : `${props.side}-${props.align}`
) as Placement);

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

function scheduleOpen() {
    if (props.disabled) {
        return;
    }
    clearTimers();
    openTimer = setTimeout(() => {
        setOpen(true);
    }, Math.max(0, props.delay));
}

function scheduleClose() {
    clearTimers();
    closeTimer = setTimeout(() => {
        closeNow();
    }, Math.max(0, props.closeDelay));
}

function closeNow() {
    clearTimers();
    setOpen(false);
}

function keepOpen() {
    clearTimers();
}

watch(isOpen, (value) => {
    if (value) {
        emit("open");
    } else {
        emit("close");
    }
});

const { triggerRef, TriggerSlot } = useTriggerNode(slots, {
    props: () => ({
        onPointerenter: scheduleOpen,
        onPointerleave: scheduleClose,
        onFocus: scheduleOpen,
        onBlur: scheduleClose,
        onKeydown: (event: KeyboardEvent) => {
            if (event.key === "Escape" && isOpen.value) {
                event.stopPropagation();
                closeNow();
            }
        }
    })
});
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
        aria-hidden
        :panel-class="panelClass"
        close-on-outside
        close-on-escape
        @outside="closeNow"
        @escape="closeNow"
    >
        <div
            class="ef-hover-card__inner"
            @pointerenter="keepOpen"
            @pointerleave="scheduleClose"
        >
            <div
                v-if="title || description"
                class="ef-hover-card__heading"
            >
                <p
                    v-if="title"
                    class="ef-hover-card__title"
                >
                    {{ title }}
                </p>
                <p
                    v-if="description"
                    class="ef-hover-card__description"
                >
                    {{ description }}
                </p>
            </div>
            <slot />
        </div>
    </EfPopup>
</template>

<style scoped>
.ef-hover-card__inner {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    min-width: 0;
}

.ef-hover-card__heading {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
}

.ef-hover-card__title {
    margin: 0;
    font-size: var(--text-base);
    font-weight: 700;
}

.ef-hover-card__description {
    margin: 0;
    color: var(--ef-ink-secondary);
}
</style>
