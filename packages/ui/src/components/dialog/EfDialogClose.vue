<script setup lang="ts">
import { inject, useSlots } from "vue";
import { useClonedSlot } from "../popover/overlay";
import { DIALOG_KEY } from "./context";

/**
 * 弹窗里"点了就关"的按钮包装。对应 endfield-ui 的 DialogClose。
 * @description 把点击事件合并到插槽里的真实按钮上；弹窗与抽屉里都能用。
 */
const slots = useSlots();
const context = inject(DIALOG_KEY, null);

const { Slot } = useClonedSlot(slots, "default", () => ({
    onClick: () => context?.close()
}));
</script>

<template>
    <component :is="Slot" />
</template>
