<script setup lang="ts">
import { computed, ref, useAttrs } from "vue";
import { useFieldControl } from "../field/context";

/**
 * 开关。对应 endfield-ui 的 Switch。
 * @description 原生 <input type="checkbox" role="switch">，空格键切换。
 * 默认是胶囊轨道 + 圆形旋钮；同时传 offLabel 与 onLabel 时变成双标签开关，
 * 两个值并排写在轨道上、旋钮盖住当前的那一个。
 */
defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<{
    /** 受控的开关状态 */
    value?: boolean;
    /** 非受控时的初始状态 */
    defaultValue?: boolean;
    /** 双标签开关：关闭时的值，写在轨道左半 */
    offLabel?: string;
    /** 双标签开关：开启时的值，写在轨道右半 */
    onLabel?: string;
    disabled?: boolean;
    /** 必填 */
    required?: boolean;
    /** 错误态 */
    invalid?: boolean;
    /** 表单字段名 */
    name?: string;
    /** 随表单提交的值，默认 "on" */
    nativeValue?: string;
    id?: string;
}>(), {
    value: undefined,
    defaultValue: false,
    offLabel: undefined,
    onLabel: undefined,
    disabled: undefined,
    required: undefined,
    invalid: undefined,
    name: undefined,
    nativeValue: "on",
    id: undefined
});

const emit = defineEmits<{
    "update:value": [value: boolean];
    change: [event: Event];
}>();

const attrs = useAttrs();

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

/** class / style 给整行，其余属性给 input */
const inputAttrs = computed(() => {
    const { class: _class, style: _style, ...rest } = attrs;
    return rest;
});

const inner = ref(props.defaultValue);
const isChecked = computed(() => props.value ?? inner.value);
const dual = computed(() => props.offLabel !== undefined && props.onLabel !== undefined);

function onChange(event: Event) {
    const target = event.target as HTMLInputElement;
    inner.value = target.checked;
    emit("update:value", target.checked);
    emit("change", event);
}
</script>

<template>
    <label
        :class="['ef-switch', $attrs.class, { 'is-disabled': isDisabled, 'is-checked': isChecked, 'is-dual': dual }]"
        :style="$attrs.style as any"
        :data-invalid="isInvalid ? '' : undefined"
    >
        <span class="ef-switch__control">
            <!-- 双标签：两格等宽，按较宽的那个值定宽 -->
            <span
                v-if="dual"
                class="ef-switch__dual"
            >
                <input
                    v-bind="inputAttrs"
                    :id="controlId"
                    type="checkbox"
                    role="switch"
                    class="ef-switch__dual-input ef-focus-ring"
                    :checked="isChecked"
                    :name="name"
                    :value="nativeValue"
                    :disabled="isDisabled"
                    :required="isRequired"
                    :aria-invalid="isInvalid || undefined"
                    :aria-describedby="describedBy"
                    @change="onChange"
                >
                <span
                    class="ef-switch__dual-track"
                    aria-hidden="true"
                />
                <span
                    class="ef-switch__dual-knob"
                    aria-hidden="true"
                />
                <span
                    class="ef-switch__dual-label"
                    data-value="off"
                    aria-hidden="true"
                >{{ offLabel }}</span>
                <span
                    class="ef-switch__dual-label"
                    data-value="on"
                    aria-hidden="true"
                >{{ onLabel }}</span>
            </span>

            <!-- 单标签：输入框自己就是轨道 -->
            <span
                v-else
                class="ef-switch__single"
            >
                <input
                    v-bind="inputAttrs"
                    :id="controlId"
                    type="checkbox"
                    role="switch"
                    class="ef-switch__input ef-focus-ring"
                    :checked="isChecked"
                    :name="name"
                    :value="nativeValue"
                    :disabled="isDisabled"
                    :required="isRequired"
                    :aria-invalid="isInvalid || undefined"
                    :aria-describedby="describedBy"
                    @change="onChange"
                >
                <span
                    class="ef-switch__knob"
                    aria-hidden="true"
                />
            </span>
        </span>

        <span
            v-if="$slots.default"
            class="ef-switch__label"
        >
            <slot />
        </span>
    </label>
</template>

<style scoped>
.ef-switch {
    display: inline-flex;
    min-height: 2.5rem;
    align-items: flex-start;
    gap: 0.75rem;
    padding: 0.5rem 0;
    color: var(--ef-ink);
    font-size: var(--text-base);
    cursor: pointer;
}

.ef-switch:has(input:disabled) {
    color: var(--ef-ink-disabled);
    cursor: not-allowed;
}

/* 控件的定位盒：高度等于一行文字，标签换行时控件仍对齐第一行 */
.ef-switch__control {
    display: flex;
    height: 1lh;
    flex-shrink: 0;
    align-items: center;
}

.ef-switch__single {
    position: relative;
    display: inline-flex;
    width: 3.25rem;
    height: 1.75rem;
}

.ef-switch__input {
    width: 3.25rem;
    height: 1.75rem;
    margin: 0;
    appearance: none;
    background-color: var(--ef-line-strong);
    border: 0;
    border-radius: 999px;
    cursor: inherit;
    transition: background-color var(--duration-fast) var(--ease-standard);
}

.ef-switch:hover .ef-switch__input:not(:disabled) {
    background-color: var(--ef-ink-tertiary);
}

/* 开：墨色轨道 + 黄色旋钮，颜色只点在旋钮上 */
.ef-switch__input:checked {
    background-color: var(--ef-surface-inverse);
}

.ef-switch__input:disabled {
    background-color: var(--ef-surface-muted);
    cursor: not-allowed;
}

.ef-switch__input[aria-invalid="true"] {
    box-shadow: 0 0 0 1px var(--ef-danger);
}

.ef-switch__knob {
    position: absolute;
    top: 0.25rem;
    left: 0.25rem;
    width: 1.25rem;
    height: 1.25rem;
    background-color: var(--ef-surface-raised);
    border-radius: 999px;
    pointer-events: none;
    transition:
        translate var(--duration-fast) var(--ease-standard),
        background-color var(--duration-fast) var(--ease-standard),
        scale var(--duration-instant) var(--ease-standard);
}

/* 按住时旋钮收一点，切换的位移仍由 translate 走 */
.ef-switch__input:active:not(:disabled) ~ .ef-switch__knob {
    scale: 0.9;
}

.ef-switch__input:checked ~ .ef-switch__knob {
    background-color: var(--ef-accent-ink-inverse);
    translate: 1.5rem 0;
}

.ef-switch__input:disabled ~ .ef-switch__knob {
    background-color: var(--ef-ink-disabled);
}

/* 双标签开关 */
.ef-switch__dual {
    position: relative;
    display: inline-grid;
    height: 2rem;
    grid-template-columns: 1fr 1fr;
    align-items: center;
    font-family: var(--font-tech);
    font-size: var(--text-xs);
    font-weight: 700;
    line-height: 1;
}

.ef-switch__dual-input {
    position: absolute;
    inset: 0;
    z-index: 2;
    width: 100%;
    height: 100%;
    margin: 0;
    appearance: none;
    background: transparent;
    border: 0;
    border-radius: 999px;
    cursor: inherit;
}

/* 两个值都是有效值，轨道不随开关变色：反转块的 80% */
.ef-switch__dual-track {
    position: absolute;
    inset: 0;
    background-color: color-mix(in srgb, var(--ef-surface-inverse) 80%, transparent);
    border-radius: 999px;
    transition: background-color var(--duration-fast) var(--ease-standard);
}

.ef-switch:hover .ef-switch__dual-input:not(:disabled) ~ .ef-switch__dual-track {
    background-color: var(--ef-surface-inverse);
}

.ef-switch__dual-input:disabled ~ .ef-switch__dual-track {
    background-color: var(--ef-surface-muted);
}

.ef-switch__dual-input[aria-invalid="true"] ~ .ef-switch__dual-track {
    box-shadow: 0 0 0 1px var(--ef-danger);
}

.ef-switch__dual-knob {
    position: absolute;
    top: 0.25rem;
    bottom: 0.25rem;
    left: 0.25rem;
    width: calc(50% - 0.25rem);
    background-color: var(--ef-surface-muted);
    border-radius: 999px;
    pointer-events: none;
    transition:
        translate var(--duration-fast) var(--ease-standard),
        background-color var(--duration-fast) var(--ease-standard),
        scale var(--duration-instant) var(--ease-standard);
}

/* 按住时旋钮收一点，切换的位移仍由 translate 走 */
.ef-switch__dual-input:active:not(:disabled) ~ .ef-switch__dual-knob {
    scale: 0.94;
}

.ef-switch__dual-input:checked ~ .ef-switch__dual-knob {
    translate: 100% 0;
}

.ef-switch__dual-input:disabled ~ .ef-switch__dual-knob {
    background-color: var(--ef-surface-raised);
}

.ef-switch__dual-label {
    position: relative;
    z-index: 1;
    min-width: 2.25rem;
    padding: 0 0.75rem;
    text-align: center;
    transition: color var(--duration-fast) var(--ease-standard);
}

.ef-switch__dual-label[data-value="off"] {
    color: var(--ef-ink);
}

.ef-switch__dual-label[data-value="on"] {
    color: color-mix(in srgb, var(--ef-ink-inverse) 70%, transparent);
}

.ef-switch__dual-input:checked ~ .ef-switch__dual-label[data-value="off"] {
    color: color-mix(in srgb, var(--ef-ink-inverse) 70%, transparent);
}

.ef-switch__dual-input:checked ~ .ef-switch__dual-label[data-value="on"] {
    color: var(--ef-ink);
}

.ef-switch__dual-input:disabled ~ .ef-switch__dual-label {
    color: var(--ef-ink-disabled);
}

.ef-switch__label {
    min-width: 0;
}

@media (forced-colors: active) {
    .ef-switch__input {
        background-color: Canvas;
        border: 2px solid ButtonText;
    }

    .ef-switch__input:checked {
        background-color: Highlight;
        border-color: Highlight;
    }

    .ef-switch__input:disabled {
        border-color: GrayText;
    }

    .ef-switch__input:checked:disabled {
        background-color: GrayText;
    }

    .ef-switch__knob {
        background-color: ButtonText;
    }

    .ef-switch__input:checked ~ .ef-switch__knob {
        background-color: HighlightText;
    }

    .ef-switch__input:disabled ~ .ef-switch__knob {
        background-color: GrayText;
    }

    .ef-switch__input:checked:disabled ~ .ef-switch__knob {
        background-color: Canvas;
    }

    .ef-switch__dual-track {
        background-color: Canvas;
        border: 1px solid ButtonText;
    }

    .ef-switch__dual-knob {
        background-color: Highlight;
    }

    .ef-switch__dual-input:disabled ~ .ef-switch__dual-knob {
        background-color: GrayText;
    }

    .ef-switch__dual-label {
        color: CanvasText;
    }

    .ef-switch__dual-input:checked ~ .ef-switch__dual-label[data-value="off"] {
        color: CanvasText;
    }

    .ef-switch__dual-input:checked ~ .ef-switch__dual-label[data-value="on"] {
        color: HighlightText;
    }

    .ef-switch__dual-input:disabled ~ .ef-switch__dual-label {
        color: GrayText;
    }

    .ef-switch:has(input:disabled) {
        color: GrayText;
    }
}
</style>
