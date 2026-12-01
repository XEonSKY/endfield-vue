<script setup lang="ts">
import { computed, provide, ref, watch } from "vue";
import EfToolbarGroup from "./EfToolbarGroup.vue";
import { TOOLBAR_TOGGLE_GROUP_KEY } from "./types";

defineOptions({ name: "EfToolbarToggleGroup", inheritAttrs: false });

/**
 * 一组开关钮。对应 endfield-ui 的 ToolbarToggleGroup。
 * @description 值是数组：没有按下的就是空的。默认按下这个、那个就弹起来，
 * 打开 multiple 后可以同时按下几个。
 */
const props = withDefaults(defineProps<{
    /** 按下的那几个钮的 value，支持 v-model:value */
    value?: string[];
    /** 非受控时的初始值 */
    defaultValue?: string[];
    /** 可以同时按下几个 */
    multiple?: boolean;
    disabled?: boolean;
}>(), {
    value: undefined,
    defaultValue: () => [],
    multiple: false,
    disabled: false
});

const emit = defineEmits<{
    "update:value": [value: string[]];
}>();

const inner = ref<string[]>([...props.defaultValue]);

watch(
    () => props.value,
    (value) => {
        if (value) {
            inner.value = [...value];
        }
    },
    { deep: true }
);

const selected = computed(() => props.value ?? inner.value);

/**
 * 切换一个 value。
 * @param value 这一项在组里的标识
 */
function toggle(value: string) {
    if (props.disabled) {
        return;
    }
    const current = selected.value;
    let next: string[];
    if (props.multiple) {
        next = current.includes(value)
            ? current.filter((item) => item !== value)
            : [...current, value];
    } else {
        next = current.includes(value) ? [] : [value];
    }
    if (props.value === undefined) {
        inner.value = next;
    }
    emit("update:value", next);
}

provide(TOOLBAR_TOGGLE_GROUP_KEY, {
    selected,
    multiple: computed(() => props.multiple),
    disabled: computed(() => props.disabled),
    toggle
});
</script>

<template>
    <EfToolbarGroup
        v-bind="$attrs"
        :disabled="disabled"
    >
        <slot />
    </EfToolbarGroup>
</template>
