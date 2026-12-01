<script setup lang="ts">
import { computed, inject, provide } from "vue";
import { TOOLBAR_GROUP_KEY, TOOLBAR_KEY } from "./types";

defineOptions({ name: "EfToolbarGroup" });

/**
 * 把几个钮在读屏里算成一组。对应 endfield-ui 的 ToolbarGroup。
 * @description 看上去没有区别；要分开看，中间放 EfToolbarSeparator。
 */
const props = withDefaults(defineProps<{
    /** 整组禁用 */
    disabled?: boolean;
}>(), {
    disabled: false
});

provide(TOOLBAR_GROUP_KEY, { disabled: computed(() => props.disabled) });

const toolbar = inject(TOOLBAR_KEY, null);
const classes = computed(() => [
    "ef-toolbar__group",
    toolbar ? "ef-toolbar__group--" + toolbar.orientation.value : ""
]);
</script>

<template>
    <div
        :class="classes"
        role="group"
    >
        <slot />
    </div>
</template>

<style scoped>
.ef-toolbar__group {
    display: flex;
    gap: 2px;
}

.ef-toolbar__group--horizontal {
    flex-wrap: wrap;
    align-items: center;
}

.ef-toolbar__group--vertical {
    flex-direction: column;
}
</style>
