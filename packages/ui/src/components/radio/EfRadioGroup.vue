<script setup lang="ts">
import { computed, provide, ref, useAttrs, useId } from "vue";
import { useFieldContext, useFieldControl } from "../field/context";
import { RADIO_GROUP, type RadioGroupContext, type RadioGroupOrientation } from "./types";

/**
 * 单选组。对应 endfield-ui 的 RadioGroup。
 * @description 语义是原生单选组：方向键在组内移动并选中，Tab 只停一次，带 name 时随表单提交。
 * 标签用 EfField group 包住它，或者自己传 aria-label。
 */
defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<{
    /** 受控的当前值 */
    value?: string;
    /** 非受控时的初始值 */
    defaultValue?: string;
    /** 表单字段名，缺省自动生成 */
    name?: string;
    disabled?: boolean;
    required?: boolean;
    /** 错误态；放在 EfField 里时跟随它的 error */
    invalid?: boolean;
    /** 竖排（默认）或横排 */
    orientation?: RadioGroupOrientation;
}>(), {
    value: undefined,
    defaultValue: undefined,
    name: undefined,
    disabled: undefined,
    required: undefined,
    invalid: undefined,
    orientation: "vertical"
});

const emit = defineEmits<{
    "update:value": [value: string];
    change: [value: string];
}>();

const attrs = useAttrs();
const field = useFieldContext();
const autoName = useId();

const {
    disabled: isDisabled,
    required: isRequired,
    invalid: isInvalid,
    describedBy
} = useFieldControl(() => ({
    disabled: props.disabled,
    required: props.required,
    invalid: props.invalid,
    "aria-describedby": attrs["aria-describedby"] as string | undefined
}));

/**
 * 组的可访问名称：调用方显式给的优先；
 * 字段是 fieldset 时名称由 legend 给，否则指向字段的标签。
 */
const labelledBy = computed<string | undefined>(() => (attrs["aria-labelledby"] as string | undefined)
    ?? (field && !field.group ? field.labelId : undefined));

const inner = ref(props.defaultValue);
const current = computed<string | undefined>(() => props.value ?? inner.value);
const groupName = computed(() => props.name ?? autoName);

function select(value: string) {
    inner.value = value;
    emit("update:value", value);
    emit("change", value);
}

const context: RadioGroupContext = {
    name: groupName.value,
    value: current,
    select,
    disabled: isDisabled,
    required: isRequired,
    invalid: isInvalid
};

provide(RADIO_GROUP, context);
</script>

<template>
    <div
        v-bind="$attrs"
        class="ef-radio-group"
        role="radiogroup"
        :aria-labelledby="labelledBy"
        :data-orientation="orientation"
        :aria-describedby="describedBy"
        :aria-invalid="isInvalid || undefined"
        :aria-required="isRequired || undefined"
        :aria-disabled="isDisabled || undefined"
    >
        <slot />
    </div>
</template>

<style scoped>
.ef-radio-group {
    display: flex;
    min-width: 0;
}

.ef-radio-group[data-orientation="vertical"] {
    flex-direction: column;
}

.ef-radio-group[data-orientation="horizontal"] {
    flex-wrap: wrap;
    column-gap: 1.5rem;
}
</style>
