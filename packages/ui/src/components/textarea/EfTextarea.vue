<script setup lang="ts">
import { computed, nextTick, onMounted, ref, useAttrs, watch } from "vue";
import { useFieldControl } from "../field/context";
import type { TextareaVariant } from "./types";

/**
 * 多行文本。对应 endfield-ui 的 Textarea。
 * @description 外框与输入框同两种画法（sunken / outline），最少三行；
 * 可选右下角字数统计与随内容自动增高。其余属性原样落在原生 <textarea> 上。
 */
defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<{
    /** 输入值，支持 v-model:value */
    value?: string;
    /** 非受控时的初始值 */
    defaultValue?: string;
    /** sunken 凹陷底 + 底边线（默认），或 outline 四边描边 */
    variant?: TextareaVariant;
    /** 在右下角显示字数；有 maxLength 时显示成 "12 / 200" */
    showCount?: boolean;
    /** 随内容自动增高（手动拖动高度会被接管） */
    autoResize?: boolean;
    /** 错误态；放在 EfField 里时跟随它的 error */
    invalid?: boolean;
    disabled?: boolean;
    required?: boolean;
    readonly?: boolean;
    /** 原生 rows，默认 3 */
    rows?: number;
    /** 原生 maxlength */
    maxLength?: number;
    /** 原生 id；放进 EfField 时缺省自动接上 */
    id?: string;
}>(), {
    value: undefined,
    defaultValue: "",
    variant: "sunken",
    showCount: false,
    autoResize: false,
    invalid: undefined,
    disabled: undefined,
    required: undefined,
    readonly: false,
    rows: 3,
    maxLength: undefined,
    id: undefined
});

const emit = defineEmits<{
    "update:value": [value: string];
    input: [event: Event];
    change: [event: Event];
}>();

const attrs = useAttrs();
const textareaRef = ref<HTMLTextAreaElement | null>(null);
const inner = ref(props.defaultValue);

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

/** class / style 给外框，其余属性给 textarea */
const elementAttrs = computed(() => {
    const { class: _class, style: _style, ...rest } = attrs;
    return rest;
});

const current = computed(() => props.value ?? inner.value);
const length = computed(() => current.value.length);

const countText = computed(() => (props.maxLength !== undefined
    ? `${length.value} / ${props.maxLength}`
    : String(length.value)));

const classes = computed(() => [
    `ef-textarea--${props.variant}`,
    {
        "is-invalid": isInvalid.value,
        "is-disabled": isDisabled.value,
        "is-readonly": props.readonly,
        "is-auto": props.autoResize
    }
]);

/**
 * 把高度贴到内容高度。
 * @description 先归零再读 scrollHeight，否则缩小内容时高度只增不减。
 */
function resize() {
    const element = textareaRef.value;
    if (!element || !props.autoResize) {
        return;
    }
    element.style.height = "auto";
    element.style.height = `${element.scrollHeight}px`;
}

function onInput(event: Event) {
    const target = event.target as HTMLTextAreaElement;
    inner.value = target.value;
    emit("update:value", target.value);
    emit("input", event);
    resize();
}

watch(current, () => {
    nextTick(resize);
});

watch(() => [props.autoResize, props.rows], () => {
    nextTick(resize);
});

onMounted(() => {
    resize();
});
</script>

<template>
    <div
        class="ef-textarea"
        :class="[classes, $attrs.class]"
        :style="$attrs.style as any"
        :data-variant="variant"
        :data-invalid="isInvalid ? '' : undefined"
    >
        <textarea
            ref="textareaRef"
            v-bind="elementAttrs"
            :id="controlId"
            class="ef-textarea__element"
            :value="current"
            :rows="rows"
            :maxlength="maxLength"
            :disabled="isDisabled"
            :required="isRequired"
            :readonly="readonly"
            :aria-invalid="isInvalid || undefined"
            :aria-describedby="describedBy"
            @input="onInput"
            @change="emit('change', $event)"
        />
        <span
            v-if="showCount"
            class="ef-textarea__count"
            aria-hidden="true"
        >{{ countText }}</span>
    </div>
</template>

<style scoped>
.ef-textarea {
    position: relative;
    display: flex;
    width: 100%;
    min-width: 0;
    flex-direction: column;
    color: var(--ef-ink);
    font-size: var(--text-base);
    transition:
        border-color var(--duration-fast) var(--ease-standard),
        background-color var(--duration-fast) var(--ease-standard);
}

.ef-textarea--sunken {
    border-bottom: 2px solid var(--ef-line-strong);
    background-color: var(--ef-surface-sunken);
}

.ef-textarea--outline {
    border: 1px solid var(--ef-line-strong);
    background-color: var(--ef-surface);
}

/* 键盘聚焦时把环画在外框上，和上游的 focusRingWithin 一致 */
.ef-textarea:has(:focus-visible) {
    outline: 2px solid var(--ef-focus);
    outline-offset: 2px;
}

/* 聚焦的墨线：另画一条压上去，比换边线颜色更能看出"变过来的" */
.ef-textarea::before {
    content: "";
    position: absolute;
    pointer-events: none;
}

.ef-textarea--sunken::before {
    right: 0;
    bottom: -2px;
    left: 0;
    height: 2px;
    background-color: var(--ef-ink);
    transform: scaleX(0);
    transform-origin: left;
    transition: transform var(--duration-fast) var(--ease-standard);
}

.ef-textarea--sunken:focus-within::before {
    transform: scaleX(1);
    transition-duration: var(--duration-base);
    transition-timing-function: var(--ease-exit);
}

.ef-textarea--outline::before {
    inset: -1px;
    border: 1px solid var(--ef-ink);
    clip-path: inset(0 100% 0 0);
    transition: clip-path var(--duration-fast) var(--ease-standard);
}

.ef-textarea--outline:focus-within::before {
    clip-path: inset(0);
    transition-duration: var(--duration-base);
    transition-timing-function: var(--ease-exit);
}

.ef-textarea--sunken:hover:not(:focus-within):not(.is-disabled):not(.is-invalid):not(.is-readonly) {
    border-bottom-color: var(--ef-ink-secondary);
}

.ef-textarea--outline:hover:not(:focus-within):not(.is-disabled):not(.is-invalid):not(.is-readonly) {
    border-color: var(--ef-ink-secondary);
}

/* 只读先写：只读又报错、只读又禁用时，边线仍是错误 / 禁用的颜色 */
.ef-textarea.is-readonly {
    border-color: transparent;
    background-color: transparent;
}

.ef-textarea.is-invalid {
    border-color: var(--ef-danger);
}

.ef-textarea.is-disabled {
    color: var(--ef-ink-disabled);
    cursor: not-allowed;
    border-color: var(--ef-line);
}

/* 错误态已经是红线，再压一条墨线会把红盖掉；只读也不是"可以填" */
.ef-textarea.is-invalid::before,
.ef-textarea.is-readonly::before {
    display: none;
}

.ef-textarea__element {
    display: block;
    width: 100%;
    min-height: calc(3lh + 1rem);
    padding: 0.5rem 0.75rem;
    color: inherit;
    font: inherit;
    background: transparent;
    border: 0;
    outline: none;
    resize: vertical;
}

.ef-textarea.is-auto .ef-textarea__element {
    overflow-y: hidden;
    resize: none;
}

.ef-textarea__element::placeholder {
    color: var(--ef-ink-tertiary);
}

.ef-textarea__element:disabled {
    cursor: not-allowed;
}

.ef-textarea__element:disabled::placeholder {
    color: var(--ef-ink-disabled);
}

/* 计数放在文字区域下方，不压在文字上 */
.ef-textarea__count {
    align-self: flex-end;
    padding: 0 0.75rem 0.375rem;
    color: var(--ef-ink-secondary);
    font-family: var(--font-tech);
    font-size: var(--text-xs);
    font-variant-numeric: tabular-nums;
    pointer-events: none;
}

.ef-textarea.is-disabled .ef-textarea__count {
    color: var(--ef-ink-disabled);
}

@media (forced-colors: active) {
    .ef-textarea.is-disabled .ef-textarea__count {
        color: GrayText;
    }

    .ef-textarea.is-readonly:not(.is-disabled):not(.is-invalid) {
        border-color: Canvas;
    }
}
</style>
