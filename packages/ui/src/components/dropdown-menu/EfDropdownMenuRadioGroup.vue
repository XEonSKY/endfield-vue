<script setup lang="ts">
import { computed, provide, ref, useId, useSlots } from "vue";
import { MENU_RADIO_GROUP_KEY } from "./menu";

/**
 * 菜单里的单选组。对应 endfield-ui 的 DropdownMenuRadioGroup。
 * @description 一组里只有一个"当前项"，比如语言、排序方式。
 * 选中项在 plain 面板里是浅灰底 + 左缘墨条，strong 面板里是整行黄底。
 */
const props = withDefaults(defineProps<{
    /** 受控值，支持 v-model:value */
    value?: string;
    /** 非受控时的初始值 */
    defaultValue?: string;
    /** 这一组的小标题 */
    label?: string;
    disabled?: boolean;
}>(), {
    value: undefined,
    defaultValue: undefined,
    label: undefined,
    disabled: false
});

const emit = defineEmits<{
    "update:value": [value: string];
    change: [value: string];
}>();

const slots = useSlots();
const labelId = useId();
const inner = ref(props.defaultValue);
const current = computed(() => props.value ?? inner.value);
const hasLabel = computed(() => props.label !== undefined || Boolean(slots.label));

/**
 * 选中一项。
 * @param value 目标值
 */
function select(value: string) {
    if (props.disabled) {
        return;
    }
    if (props.value === undefined) {
        inner.value = value;
    }
    emit("update:value", value);
    emit("change", value);
}

provide(MENU_RADIO_GROUP_KEY, {
    value: current,
    select,
    disabled: computed(() => props.disabled)
});
</script>

<template>
    <div
        class="ef-menu__radio-group"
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
