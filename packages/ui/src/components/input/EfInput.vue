<script setup lang="ts">
import { computed, useAttrs } from "vue";
import { StatusDanger } from "../../icons";
import { useFieldControl } from "../field/context";

/**
 * 单行输入框。对应 endfield-ui 的 Input。
 * @description 外框分 sunken（凹陷 + 底边线，默认）与 outline（四边描边）两种；
 * 其余属性与事件原样落在里面的原生 input 上，可直接放进 form。
 */
defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<{
    /** 输入值，支持 v-model:value */
    value?: string;
    /** sunken | outline */
    variant?: "sunken" | "outline";
    /** 32 / 40 / 56px 高 */
    size?: "sm" | "md" | "lg";
    /** 错误态：底边线变红，右侧出现菱形图标；放在 EfField 里时跟随它的 error */
    invalid?: boolean;
    /** 禁用；放在 EfField 里时跟随它的 disabled */
    disabled?: boolean;
    /** 必填；放在 EfField 里时跟随它的 required */
    required?: boolean;
    /** 原生 id；放进 EfField 时缺省自动接上 */
    id?: string;
    readonly?: boolean;
    type?: string;
}>(), {
    value: "",
    variant: "sunken",
    size: "md",
    invalid: undefined,
    disabled: undefined,
    required: undefined,
    id: undefined,
    readonly: false,
    type: "text"
});

const emit = defineEmits<{
    "update:value": [value: string];
    input: [event: Event];
    change: [event: Event];
    keydown: [event: KeyboardEvent];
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

/** 去掉 class / style：它们给外框，其余给 input */
const inputAttrs = computed(() => {
    const { class: _class, style: _style, ...rest } = attrs;
    return rest;
});

const iconSize = computed(() => (props.size === "lg" ? 20 : props.size === "sm" ? 14 : 16));

const classes = computed(() => [
    `ef-input--${props.variant}`,
    `ef-input--${props.size}`,
    {
        "is-invalid": isInvalid.value,
        "is-disabled": isDisabled.value,
        "is-readonly": props.readonly
    }
]);

function onInput(event: Event) {
    const target = event.target as HTMLInputElement;
    emit("update:value", target.value);
    emit("input", event);
}
</script>

<template>
    <div
        class="ef-input"
        :class="[classes, $attrs.class]"
        :style="$attrs.style as any"
        :data-variant="variant"
        :data-size="size"
        :data-invalid="isInvalid ? '' : undefined"
    >
        <span
            v-if="$slots.start"
            class="ef-input__start"
        >
            <slot name="start" />
        </span>
        <input
            v-bind="inputAttrs"
            :id="controlId"
            :type="type"
            :value="value"
            :disabled="isDisabled"
            :required="isRequired"
            :readonly="readonly"
            :aria-invalid="isInvalid || undefined"
            :aria-describedby="describedBy"
            class="ef-input__element"
            @input="onInput"
            @change="emit('change', $event)"
            @keydown="emit('keydown', $event)"
        >
        <StatusDanger
            v-if="isInvalid"
            class="ef-input__invalid"
            :size="iconSize"
            aria-hidden="true"
        />
        <span
            v-if="$slots.end"
            class="ef-input__end"
        >
            <slot name="end" />
        </span>
    </div>
</template>

<style scoped>
.ef-input {
    position: relative;
    display: flex;
    width: 100%;
    min-width: 0;
    align-items: center;
    color: var(--ef-ink);
    transition:
        border-color var(--duration-fast) var(--ease-standard),
        background-color var(--duration-fast) var(--ease-standard);
}

/* 键盘聚焦时把环画在外框上，和上游的 focusRingWithin 一致 */
.ef-input:has(:focus-visible) {
    outline: 2px solid var(--ef-focus);
    outline-offset: 2px;
}

.ef-input--sm {
    height: 2rem;
    font-size: var(--text-sm);
}

.ef-input--md {
    height: 2.5rem;
    font-size: var(--text-base);
}

.ef-input--lg {
    height: 3.5rem;
    font-size: var(--text-lg);
}

.ef-input--sunken {
    border-bottom: 2px solid var(--ef-line-strong);
    background-color: var(--ef-surface-sunken);
}

.ef-input--outline {
    border: 1px solid var(--ef-line-strong);
    background-color: var(--ef-surface);
}

/* 聚焦的墨线 */
.ef-input::before {
    content: "";
    position: absolute;
    pointer-events: none;
}

.ef-input--sunken::before {
    right: 0;
    bottom: -2px;
    left: 0;
    height: 2px;
    background-color: var(--ef-ink);
    transform: scaleX(0);
    transform-origin: left;
    transition: transform var(--duration-fast) var(--ease-standard);
}

.ef-input--sunken:focus-within::before {
    transform: scaleX(1);
    transition-duration: var(--duration-base);
    transition-timing-function: var(--ease-exit);
}

.ef-input--outline::before {
    inset: -1px;
    border: 1px solid var(--ef-ink);
    clip-path: inset(0 100% 0 0);
    transition: clip-path var(--duration-fast) var(--ease-standard);
}

.ef-input--outline:focus-within::before {
    clip-path: inset(0);
    transition-duration: var(--duration-base);
    transition-timing-function: var(--ease-exit);
}

.ef-input--sunken:hover:not(:focus-within):not(.is-disabled):not(.is-invalid):not(.is-readonly) {
    border-bottom-color: var(--ef-ink-secondary);
}

.ef-input--outline:hover:not(:focus-within):not(.is-disabled):not(.is-invalid):not(.is-readonly) {
    border-color: var(--ef-ink-secondary);
}

/* 只读先写：只读又报错、只读又禁用时，边线仍是错误 / 禁用的颜色 */
.ef-input.is-readonly {
    border-color: transparent;
    background-color: transparent;
}

.ef-input.is-invalid {
    border-color: var(--ef-danger);
}

.ef-input.is-disabled {
    color: var(--ef-ink-disabled);
    cursor: not-allowed;
    border-color: var(--ef-line);
}

/* 错误态已经是红线，再压一条墨线会把红盖掉；只读也不是"可以填" */
.ef-input.is-invalid::before,
.ef-input.is-readonly::before {
    display: none;
}

.ef-input__start,
.ef-input__end {
    display: flex;
    flex-shrink: 0;
    align-items: center;
    color: var(--ef-ink-secondary);
}

.ef-input__start {
    padding-left: 0.75rem;
}

.ef-input__end {
    padding-right: 0.75rem;
    font-size: var(--text-sm);
}

.ef-input__element {
    min-width: 0;
    flex: 1;
    height: 100%;
    padding-left: 0.75rem;
    padding-right: 0.75rem;
    color: inherit;
    font: inherit;
    background: transparent;
    border: 0;
    outline: none;
}

.ef-input__start + .ef-input__element {
    padding-left: 0.5rem;
}

.ef-input__element:has(+ .ef-input__invalid),
.ef-input__element:has(+ .ef-input__end) {
    padding-right: 0.5rem;
}

.ef-input__element::placeholder {
    color: var(--ef-ink-tertiary);
}

.ef-input__element:disabled {
    cursor: not-allowed;
}

.ef-input__element:disabled::placeholder {
    color: var(--ef-ink-disabled);
}

.ef-input__invalid {
    flex-shrink: 0;
    margin-right: 0.75rem;
    color: var(--ef-danger);
}

/* 后面还有 end 时，间距由 end 的 padding 给，不再叠一层外边距 */
.ef-input__invalid:has(+ .ef-input__end) {
    margin-right: 0;
}

.ef-input__invalid + .ef-input__end {
    padding-left: 0.5rem;
}
</style>
