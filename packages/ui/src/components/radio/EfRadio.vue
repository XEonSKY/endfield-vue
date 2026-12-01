<script setup lang="ts">
import { computed, inject, useAttrs } from "vue";
import { RADIO_GROUP } from "./types";

/**
 * 单选框。对应 endfield-ui 的 Radio。
 * @description 原生 <input type="radio"> 做底，放在 EfRadioGroup 里共享 name 与选中值。
 * 脱离单选组时就是一个原生单选，自己管 name 与 checked。
 */
defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<{
    /** 这一段代表的值；组里靠它区分 */
    value: string;
    /** 禁用；不传时跟随单选组 */
    disabled?: boolean;
    /** 必填；不传时跟随单选组 */
    required?: boolean;
    /** 错误态；不传时跟随单选组 */
    invalid?: boolean;
    /** 原生 id */
    id?: string;
}>(), {
    value: "",
    disabled: undefined,
    required: undefined,
    invalid: undefined,
    id: undefined
});

const emit = defineEmits<{
    change: [event: Event];
}>();

const attrs = useAttrs();
const group = inject(RADIO_GROUP, null);

const isDisabled = computed(() => props.disabled ?? group?.disabled.value ?? false);
const isRequired = computed(() => props.required ?? group?.required.value ?? false);
const isInvalid = computed(() => props.invalid ?? group?.invalid.value ?? false);
const isChecked = computed(() => (group ? group.value.value === props.value : undefined));

/** class / style 给整行，其余属性给 input */
const inputAttrs = computed(() => {
    const { class: _class, style: _style, ...rest } = attrs;
    return rest;
});

/** 组内共享 name 与选中状态；脱离组时原样透传调用方给的原生属性 */
const mergedAttrs = computed(() => {
    if (!group) {
        return inputAttrs.value;
    }
    return {
        ...inputAttrs.value,
        name: group.name,
        checked: isChecked.value
    };
});

function onChange(event: Event) {
    emit("change", event);
    if ((event.target as HTMLInputElement).checked) {
        group?.select(props.value);
    }
}
</script>

<template>
    <label
        :class="['ef-radio', $attrs.class, { 'is-disabled': isDisabled, 'is-checked': isChecked }]"
        :style="$attrs.style as any"
        :data-invalid="isInvalid ? '' : undefined"
    >
        <span class="ef-radio__control">
            <span class="ef-radio__frame">
                <input
                    v-bind="mergedAttrs"
                    :id="id"
                    type="radio"
                    class="ef-radio__box ef-focus-ring"
                    :value="value"
                    :disabled="isDisabled"
                    :required="isRequired"
                    :aria-invalid="isInvalid || undefined"
                    @change="onChange"
                >
                <span
                    class="ef-radio__dot"
                    aria-hidden="true"
                />
            </span>
        </span>
        <span
            v-if="$slots.default"
            class="ef-radio__label"
        >
            <slot />
        </span>
    </label>
</template>

<style scoped>
.ef-radio {
    display: inline-flex;
    min-height: 2.5rem;
    align-items: flex-start;
    gap: 0.5rem;
    padding: 0.5rem 0;
    color: var(--ef-ink);
    font-size: var(--text-base);
    cursor: pointer;
}

.ef-radio:has(.ef-radio__box:disabled) {
    color: var(--ef-ink-disabled);
    cursor: not-allowed;
}

.ef-radio__control {
    display: flex;
    height: 1lh;
    flex-shrink: 0;
    align-items: center;
}

.ef-radio__frame {
    position: relative;
    display: inline-flex;
    width: 1.25rem;
    height: 1.25rem;
    align-items: center;
    justify-content: center;
}

.ef-radio__box {
    width: 1.25rem;
    height: 1.25rem;
    flex-shrink: 0;
    margin: 0;
    appearance: none;
    background-color: var(--ef-surface-sunken);
    border: 2px solid var(--ef-line-strong);
    border-radius: 999px;
    cursor: inherit;
    transition:
        border-color var(--duration-fast) var(--ease-standard),
        background-color var(--duration-fast) var(--ease-standard),
        scale var(--duration-instant) var(--ease-standard);
}

/* 按下时缩一点：只是给手指一个回应，控件的占位尺寸不变 */
.ef-radio:active .ef-radio__box:not(:disabled) {
    scale: 0.92;
}

.ef-radio:hover .ef-radio__box:not(:disabled) {
    border-color: var(--ef-ink-secondary);
}

.ef-radio__box:checked {
    background-color: var(--ef-surface-inverse);
    border-color: var(--ef-surface-inverse);
}

.ef-radio__box[aria-invalid="true"] {
    border-color: var(--ef-danger);
}

.ef-radio__box:disabled {
    background-color: var(--ef-surface-sunken);
    border-color: var(--ef-ink-disabled);
    cursor: not-allowed;
}

.ef-radio__dot {
    position: absolute;
    inset: 0;
    width: 0.5rem;
    height: 0.5rem;
    margin: auto;
    background-color: var(--ef-accent-ink-inverse);
    border-radius: 999px;
    pointer-events: none;
    opacity: 0;
    scale: 0.4;
    transition:
        opacity var(--duration-fast) var(--ease-standard),
        scale var(--duration-fast) var(--ease-standard);
}

.ef-radio__box:checked ~ .ef-radio__dot {
    opacity: 1;
    scale: 1;
}

.ef-radio__box:disabled ~ .ef-radio__dot {
    background-color: var(--ef-ink-disabled);
}

.ef-radio__label {
    min-width: 0;
}

/* 菱形方案：方形转 45°，圆点不画，"已选"就是实心块 */
[data-choice="diamond"] .ef-radio__box {
    width: 0.875rem;
    height: 0.875rem;
    border-radius: 0;
    transform: rotate(45deg);
}

[data-choice="diamond"] .ef-radio__dot {
    display: none;
}

[data-choice="diamond"] .ef-radio__box:checked:disabled {
    background-color: var(--ef-ink-disabled);
    border-color: var(--ef-ink-disabled);
}

@media (forced-colors: active) {
    .ef-radio__box:checked {
        background-color: Highlight;
        border-color: Highlight;
    }

    .ef-radio__box:disabled {
        background-color: Canvas;
        border-color: GrayText;
    }

    [data-choice="diamond"] .ef-radio__box:checked:disabled {
        background-color: GrayText;
    }

    .ef-radio__dot {
        background-color: HighlightText;
    }

    .ef-radio__box:disabled ~ .ef-radio__dot {
        background-color: GrayText;
    }

    .ef-radio:has(.ef-radio__box:disabled) {
        color: GrayText;
    }
}
</style>
