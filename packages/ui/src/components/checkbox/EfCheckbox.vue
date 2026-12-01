<script setup lang="ts">
import { computed, ref, useAttrs, watchEffect } from "vue";
import { Check, Minus } from "../../icons";
import { useFieldControl } from "../field/context";

/**
 * 复选框。对应 endfield-ui 的 Checkbox。
 * @description 原生 <input type="checkbox"> 做底，整行（控件 + 文字标签）都可点。
 * 已选是反转底 + 强调色记号；祖先带 data-choice="diamond" 时换成菱形方案。
 * 放进 EfField 时自动接上说明文字、错误态、禁用与必填。
 */
defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<{
    /** 受控的选中状态；不传时自己记（非受控） */
    value?: boolean;
    /** 非受控时的初始状态 */
    defaultValue?: boolean;
    /** 半选：一组子项只选了一部分。显示为短横，读屏读作"部分选中" */
    indeterminate?: boolean;
    /** 错误态：描边变红 */
    invalid?: boolean;
    /** 禁用 */
    disabled?: boolean;
    /** 必填 */
    required?: boolean;
    /** 表单字段名 */
    name?: string;
    /** 随表单提交的值，默认 "on" */
    nativeValue?: string;
    /** 原生 id；放进 EfField 时缺省自动接上 */
    id?: string;
}>(), {
    value: undefined,
    defaultValue: false,
    indeterminate: false,
    invalid: undefined,
    disabled: undefined,
    required: undefined,
    name: undefined,
    nativeValue: "on",
    id: undefined
});

const emit = defineEmits<{
    "update:value": [value: boolean];
    change: [event: Event];
}>();

const attrs = useAttrs();
const inputRef = ref<HTMLInputElement | null>(null);

const {
    id: controlId,
    disabled: isDisabled,
    required: isRequired,
    invalid: isInvalid,
    describedBy
} = useFieldControl(() => ({
    id: props.id,
    disabled: props.disabled,
    required: props.required,
    invalid: props.invalid,
    "aria-describedby": attrs["aria-describedby"] as string | undefined
}));

/** 去掉 class / style：它们给整行，其余给 input */
const inputAttrs = computed(() => {
    const { class: _class, style: _style, ...rest } = attrs;
    return rest;
});

const inner = ref(props.defaultValue);
const isChecked = computed(() => props.value ?? inner.value);

const classes = computed(() => [
    "ef-checkbox",
    {
        "is-checked": isChecked.value,
        "is-indeterminate": props.indeterminate,
        "is-disabled": isDisabled.value
    }
]);

// indeterminate 只能通过 DOM 属性设置，没有对应的 HTML 特性
watchEffect(() => {
    if (inputRef.value) {
        inputRef.value.indeterminate = props.indeterminate;
    }
});

function onChange(event: Event) {
    const target = event.target as HTMLInputElement;
    inner.value = target.checked;
    emit("update:value", target.checked);
    emit("change", event);
}
</script>

<template>
    <label
        :class="[classes, $attrs.class]"
        :style="$attrs.style as any"
        :data-invalid="isInvalid ? '' : undefined"
    >
        <span class="ef-checkbox__control">
            <span class="ef-checkbox__frame">
                <input
                    ref="inputRef"
                    v-bind="inputAttrs"
                    :id="controlId"
                    type="checkbox"
                    class="ef-checkbox__box ef-focus-ring"
                    :checked="isChecked"
                    :name="name"
                    :value="nativeValue"
                    :disabled="isDisabled"
                    :required="isRequired"
                    :aria-invalid="isInvalid || undefined"
                    :aria-describedby="describedBy"
                    @change="onChange"
                >
                <Check
                    class="ef-checkbox__mark ef-checkbox__mark--check"
                    :size="14"
                    :stroke-width="3"
                    aria-hidden="true"
                />
                <Minus
                    class="ef-checkbox__mark ef-checkbox__mark--minus"
                    :size="14"
                    :stroke-width="3"
                    aria-hidden="true"
                />
            </span>
        </span>
        <span
            v-if="$slots.default"
            class="ef-checkbox__label"
        >
            <slot />
        </span>
    </label>
</template>

<style scoped>
.ef-checkbox {
    display: inline-flex;
    min-height: 2.5rem;
    align-items: flex-start;
    gap: 0.5rem;
    padding: 0.5rem 0;
    color: var(--ef-ink);
    font-size: var(--text-base);
    cursor: pointer;
}

.ef-checkbox:has(.ef-checkbox__box:disabled) {
    color: var(--ef-ink-disabled);
    cursor: not-allowed;
}

/* 控件的定位盒：高度等于一行文字，标签换行时控件仍对齐第一行 */
.ef-checkbox__control {
    display: flex;
    height: 1lh;
    flex-shrink: 0;
    align-items: center;
}

.ef-checkbox__frame {
    position: relative;
    display: inline-flex;
    width: 1.25rem;
    height: 1.25rem;
    align-items: center;
    justify-content: center;
}

.ef-checkbox__box {
    width: 1.25rem;
    height: 1.25rem;
    flex-shrink: 0;
    margin: 0;
    appearance: none;
    background-color: var(--ef-surface-sunken);
    border: 2px solid var(--ef-line-strong);
    border-radius: 0;
    cursor: inherit;
    transition:
        border-color var(--duration-fast) var(--ease-standard),
        background-color var(--duration-fast) var(--ease-standard),
        scale var(--duration-instant) var(--ease-standard);
}

/* 按下时缩一点：只是给手指一个回应，控件的占位尺寸不变 */
.ef-checkbox:active .ef-checkbox__box:not(:disabled) {
    scale: 0.92;
}

.ef-checkbox:hover .ef-checkbox__box:not(:disabled) {
    border-color: var(--ef-ink-secondary);
}

.ef-checkbox__box:checked,
.ef-checkbox__box:indeterminate {
    background-color: var(--ef-surface-inverse);
    border-color: var(--ef-surface-inverse);
}

/* 错误态压在选中色之上，和输入框一样靠边线说状态 */
.ef-checkbox__box[aria-invalid="true"] {
    border-color: var(--ef-danger);
}

.ef-checkbox__box:disabled {
    background-color: var(--ef-surface-sunken);
    border-color: var(--ef-ink-disabled);
    cursor: not-allowed;
}

.ef-checkbox__mark {
    position: absolute;
    inset: 0;
    margin: auto;
    color: var(--ef-accent-ink-inverse);
    pointer-events: none;
    opacity: 0;
    scale: 0.6;
    transition:
        opacity var(--duration-fast) var(--ease-standard),
        scale var(--duration-fast) var(--ease-standard);
}

/* 记号从中间弹出来一点，不是硬生生出现 */
.ef-checkbox__box:checked ~ .ef-checkbox__mark--check {
    opacity: 1;
    scale: 1;
}

/* 半选和全选互换时两个记号交叉淡化 */
.ef-checkbox__box:indeterminate ~ .ef-checkbox__mark--check {
    opacity: 0;
}

.ef-checkbox__box:indeterminate ~ .ef-checkbox__mark--minus {
    opacity: 1;
    scale: 1;
}

.ef-checkbox__box:disabled ~ .ef-checkbox__mark {
    color: var(--ef-ink-disabled);
}

.ef-checkbox__label {
    min-width: 0;
}

/* 菱形方案：14px 的方格转 45°，对角线正好还是 20px */
[data-choice="diamond"] .ef-checkbox__box {
    width: 0.875rem;
    height: 0.875rem;
    transform: rotate(45deg);
}

[data-choice="diamond"] .ef-checkbox__mark--check {
    display: none;
}

/* 菱形方案没有对勾，"已选"就是实心块；禁用的已选也要保持实心 */
[data-choice="diamond"] .ef-checkbox__box:checked:disabled {
    background-color: var(--ef-ink-disabled);
    border-color: var(--ef-ink-disabled);
}

@media (forced-colors: active) {
    .ef-checkbox__box:checked,
    .ef-checkbox__box:indeterminate {
        background-color: Highlight;
        border-color: Highlight;
    }

    .ef-checkbox__box:disabled {
        background-color: Canvas;
        border-color: GrayText;
    }

    [data-choice="diamond"] .ef-checkbox__box:checked:disabled {
        background-color: GrayText;
    }

    .ef-checkbox__mark {
        color: HighlightText;
    }

    .ef-checkbox__box:disabled ~ .ef-checkbox__mark {
        color: GrayText;
    }

    .ef-checkbox:has(.ef-checkbox__box:disabled) {
        color: GrayText;
    }
}
</style>
