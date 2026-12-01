<script setup lang="ts">
import { inject, useSlots } from "vue";
import { useClonedSlot } from "./overlay";
import { POPOVER_KEY } from "./context";

/**
 * 气泡卡片里"点了就关"的按钮包装。对应 endfield-ui 的 PopoverClose。
 * @description 把点击事件合并到插槽里的真实按钮上，不在外面再包一层元素。
 */
const slots = useSlots();
const context = inject(POPOVER_KEY, null);

const { Slot } = useClonedSlot(slots, "default", () => ({
    onClick: () => context?.close()
}));
</script>

<template>
    <component :is="Slot" />
</template>
