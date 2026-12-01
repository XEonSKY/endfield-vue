<script setup lang="ts">
import { computed, useId, useSlots } from "vue";

/**
 * 菜单分组。对应 endfield-ui 的 DropdownMenuGroup。
 * @description 可选的小标题；读屏会把这一组和标题关联起来。
 */
const props = withDefaults(defineProps<{
    /** 分组的小标题 */
    label?: string;
}>(), {
    label: undefined
});

const slots = useSlots();
const labelId = useId();
const hasLabel = computed(() => props.label !== undefined || Boolean(slots.label));
</script>

<template>
    <div
        class="ef-menu__group"
        role="group"
        :aria-labelledby="hasLabel ? labelId : undefined"
    >
        <div
            v-if="hasLabel"
            :id="labelId"
            class="ef-menu__group-label"
        >
            <slot name="label">
                {{ label }}
            </slot>
        </div>
        <slot />
    </div>
</template>

<style scoped>
.ef-menu__group-label {
    padding: 0.5rem 0.75rem 0.25rem;
    color: var(--ef-ink-tertiary);
    font-size: var(--text-xs);
}
</style>
