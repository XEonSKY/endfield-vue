<script setup lang="ts">
import { useId } from "vue";

/**
 * 下拉面板里的一组选项。对应 endfield-ui 的 SelectGroup。
 * @description 只在用子元素自定义面板时写；小标题跟着面板的三种画法自适应。
 */
defineProps<{
    /** 分组的小标题 */
    label: string;
}>();

const labelId = useId();
</script>

<template>
    <div
        class="ef-select__group"
        role="group"
        :aria-labelledby="labelId"
    >
        <div
            :id="labelId"
            class="ef-select__group-label"
        >
            {{ label }}
        </div>
        <slot />
    </div>
</template>

<style scoped>
.ef-select__group-label {
    padding: 8px 12px 4px;
    font-size: var(--text-xs);
    color: var(--ef-ink-tertiary);
}
</style>
