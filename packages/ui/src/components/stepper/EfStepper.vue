<script setup lang="ts">
import { computed, onUnmounted, ref, useAttrs } from "vue";
import { Minus, Plus } from "../../icons";
import { useFieldControl } from "../field/context";
import type { StepperSize } from "./types";

/**
 * 步进器。对应 endfield-ui 的 Stepper。
 * @description "− 数字 +" 三段紧贴：两端是方形按钮，中间可以直接输入。
 * ↑ ↓ 走一步、PageUp / PageDown 走十步、Home / End 到上下限；按住按钮连续加减。
 * 按钮不占 Tab 顺序，键盘用户在输入框里操作即可。
 */
defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<{
    /** 受控的当前值 */
    value?: number;
    /** 非受控时的初始值；缺省取 min，没有 min 则为 0 */
    defaultValue?: number;
    min?: number;
    max?: number;
    /** 每一步的增量，可以是小数 */
    step?: number;
    /** 32 / 40 / 56px 高 */
    size?: StepperSize;
    /** 错误态；放在 EfField 里时跟随它的 error */
    invalid?: boolean;
    disabled?: boolean;
    required?: boolean;
    readonly?: boolean;
    /** 减少钮的可访问名称 */
    decrementLabel?: string;
    /** 增加钮的可访问名称 */
    incrementLabel?: string;
    id?: string;
}>(), {
    value: undefined,
    defaultValue: undefined,
    min: undefined,
    max: undefined,
    step: 1,
    size: "md",
    invalid: undefined,
    disabled: undefined,
    required: undefined,
    readonly: false,
    decrementLabel: "减少",
    incrementLabel: "增加",
    id: undefined
});

const emit = defineEmits<{
    "update:value": [value: number];
    change: [value: number];
    keydown: [event: KeyboardEvent];
    blur: [event: FocusEvent];
    focus: [event: FocusEvent];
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

/** class / style 给外框，其余属性给 input */
const inputAttrs = computed(() => {
    const { class: _class, style: _style, ...rest } = attrs;
    return rest;
});

/** 取一个数的小数位数：小数步长会带出 0.1 + 0.2 这样的浮点尾数 */
function decimalsOf(value: number) {
    const text = String(value);
    const dot = text.indexOf(".");
    return dot === -1 ? 0 : text.length - dot - 1;
}

const precision = computed(() => Math.max(
    decimalsOf(props.step),
    decimalsOf(props.min ?? 0),
    decimalsOf(props.max ?? 0)
));

function normalize(next: number) {
    const clamped = Math.min(Math.max(next, props.min ?? -Infinity), props.max ?? Infinity);
    return Number(clamped.toFixed(precision.value));
}

const inner = ref(normalize(props.defaultValue ?? 0));
const current = computed(() => props.value ?? inner.value);

/** 输入到一半的文字：不为 null 时输入框显示它，失焦或回车时才变成数值 */
const draft = ref<string | null>(null);

const display = computed(() => draft.value ?? String(current.value));

const atMin = computed(() => props.min !== undefined && current.value <= props.min);
const atMax = computed(() => props.max !== undefined && current.value >= props.max);
const locked = computed(() => isDisabled.value || props.readonly);

/** 按钮宽度与图标尺寸跟着档位走 */
const iconSize = computed(() => (props.size === "lg" ? 20 : props.size === "sm" ? 14 : 16));

function setValue(next: number) {
    if (next === current.value) {
        return;
    }
    if (props.value === undefined) {
        inner.value = next;
    }
    emit("update:value", next);
    emit("change", next);
}

/** 加减一段；值真的变了才返回 true，按住连续加减靠它在到头时停表 */
function stepBy(delta: number): boolean {
    const typed = draft.value === null || draft.value.trim() === "" ? Number.NaN : Number(draft.value);
    const base = Number.isFinite(typed) ? typed : current.value;
    const next = normalize(base + delta);
    draft.value = null;
    if (next === current.value) {
        return false;
    }
    setValue(next);
    return true;
}

function commitDraft() {
    if (draft.value === null) {
        return;
    }
    const typed = draft.value.trim() === "" ? Number.NaN : Number(draft.value);
    draft.value = null;
    // 清空或只敲了一个负号：还原成原来的值
    if (!Number.isFinite(typed)) {
        return;
    }
    setValue(normalize(typed));
}

/* 按住多久开始连续加减，以及之后每一步的间隔 */
const HOLD_DELAY = 400;
const HOLD_INTERVAL = 80;

let holdDelay: ReturnType<typeof setTimeout> | undefined;
let holdRepeat: ReturnType<typeof setInterval> | undefined;

function release() {
    if (holdDelay !== undefined) {
        window.clearTimeout(holdDelay);
        holdDelay = undefined;
    }
    if (holdRepeat !== undefined) {
        window.clearInterval(holdRepeat);
        holdRepeat = undefined;
    }
}

onUnmounted(release);

function press(event: PointerEvent, delta: number) {
    // 只认主键；触屏和笔没有 button 的区分
    if (event.button > 0 || locked.value) {
        return;
    }
    release();
    if (!stepBy(delta)) {
        return;
    }
    holdDelay = window.setTimeout(() => {
        holdRepeat = window.setInterval(() => {
            if (!stepBy(delta)) {
                release();
            }
        }, HOLD_INTERVAL);
    }, HOLD_DELAY);
}

/** 指针按下时已经走过一步；click 只留给键盘和读屏（它们触发的 click 没有次数） */
function onClick(event: MouseEvent, delta: number) {
    if (event.detail === 0) {
        stepBy(delta);
    }
}

function onInput(event: Event) {
    const element = event.target as HTMLInputElement;
    const raw = element.value;
    // 只收数字、负号和小数点，其余按键不进输入框
    if (/^-?\d*\.?\d*$/.test(raw)) {
        draft.value = raw;
        return;
    }
    // 收不进的字当场退回：draft 没变，Vue 不会重绘，只能把 DOM 值改回去
    element.value = display.value;
}

function onKeydown(event: KeyboardEvent) {
    emit("keydown", event);
    if (event.defaultPrevented || locked.value) {
        return;
    }

    switch (event.key) {
        case "ArrowUp":
            stepBy(props.step);
            break;
        case "ArrowDown":
            stepBy(-props.step);
            break;
        case "PageUp":
            stepBy(props.step * 10);
            break;
        case "PageDown":
            stepBy(-props.step * 10);
            break;
        case "Home":
            if (props.min === undefined) {
                return;
            }
            draft.value = null;
            setValue(props.min);
            break;
        case "End":
            if (props.max === undefined) {
                return;
            }
            draft.value = null;
            setValue(props.max);
            break;
        case "Enter":
            // 不拦回车：所在的表单照常提交，只是先把输入到一半的数落定
            commitDraft();
            return;
        default:
            return;
    }
    event.preventDefault();
}

function onBlur(event: FocusEvent) {
    emit("blur", event);
    commitDraft();
}

function onFocus(event: FocusEvent) {
    emit("focus", event);
    inputRef.value?.select();
}
</script>

<template>
    <div
        class="ef-stepper"
        :class="[$attrs.class, { 'is-disabled': isDisabled, 'is-invalid': isInvalid }]"
        :style="$attrs.style as any"
        :data-size="size"
        :data-invalid="isInvalid ? '' : undefined"
    >
        <button
            type="button"
            class="ef-stepper__button"
            tabindex="-1"
            :aria-label="decrementLabel"
            :disabled="locked || atMin"
            @pointerdown="press($event, -step)"
            @pointerup="release"
            @pointerleave="release"
            @pointercancel="release"
            @click="onClick($event, -step)"
        >
            <Minus
                :size="iconSize"
                aria-hidden="true"
            />
        </button>

        <input
            ref="inputRef"
            v-bind="inputAttrs"
            :id="controlId"
            type="text"
            role="spinbutton"
            class="ef-stepper__input"
            :inputmode="precision > 0 ? 'decimal' : 'numeric'"
            autocomplete="off"
            :value="display"
            :disabled="isDisabled"
            :required="isRequired"
            :readonly="readonly"
            :aria-valuenow="current"
            :aria-valuemin="min"
            :aria-valuemax="max"
            :aria-invalid="isInvalid || undefined"
            :aria-describedby="describedBy"
            @input="onInput"
            @keydown="onKeydown"
            @blur="onBlur"
            @focus="onFocus"
        >

        <button
            type="button"
            class="ef-stepper__button"
            tabindex="-1"
            :aria-label="incrementLabel"
            :disabled="locked || atMax"
            @pointerdown="press($event, step)"
            @pointerup="release"
            @pointerleave="release"
            @pointercancel="release"
            @click="onClick($event, step)"
        >
            <Plus
                :size="iconSize"
                aria-hidden="true"
            />
        </button>
    </div>
</template>

<style scoped>
.ef-stepper {
    display: inline-flex;
    align-items: stretch;
}

.ef-stepper[data-size="sm"] {
    height: 2rem;
    font-size: var(--text-sm);
}

.ef-stepper[data-size="md"] {
    height: 2.5rem;
    font-size: var(--text-base);
}

.ef-stepper[data-size="lg"] {
    height: 3.5rem;
    font-size: var(--text-lg);
}

.ef-stepper__button {
    display: flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    padding: 0;
    color: var(--ef-on-control);
    background-color: var(--ef-control);
    border: 0;
    cursor: pointer;
    user-select: none;
    transition: background-color var(--duration-fast) var(--ease-standard);
}

.ef-stepper[data-size="sm"] .ef-stepper__button {
    width: 2rem;
}

.ef-stepper[data-size="md"] .ef-stepper__button {
    width: 2.5rem;
}

.ef-stepper[data-size="lg"] .ef-stepper__button {
    width: 3.5rem;
}

.ef-stepper__button svg {
    transition: scale var(--duration-instant) var(--ease-standard);
}

/* 按住时图标缩一点：底色已经是按下色，这里再加一层按压感 */
.ef-stepper__button:active:not(:disabled) svg {
    scale: 0.86;
}

.ef-stepper__button:hover:not(:disabled) {
    background-color: var(--ef-control-hover);
}

.ef-stepper__button:active:not(:disabled) {
    background-color: var(--ef-control-pressed);
}

.ef-stepper__button:disabled {
    color: var(--ef-on-disabled);
    background-color: var(--ef-disabled);
    cursor: not-allowed;
}

.ef-stepper__input {
    min-width: 0;
    flex: 1;
    padding: 0;
    color: var(--ef-ink);
    font-family: var(--font-tech);
    font-size: inherit;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    text-align: center;
    background-color: var(--ef-surface-sunken);
    border: 0;
    border-top: 2px solid transparent;
    border-bottom: 2px solid transparent;
    outline: none;
}

.ef-stepper[data-size="sm"] .ef-stepper__input {
    width: 3rem;
}

.ef-stepper[data-size="md"] .ef-stepper__input {
    width: 3.5rem;
}

.ef-stepper[data-size="lg"] .ef-stepper__input {
    width: 5rem;
}

.ef-stepper__input:disabled {
    color: var(--ef-ink-disabled);
    cursor: not-allowed;
}

/* 错误态压在禁用之上没有意义：禁用时也不该画红线（与上游一致） */
.ef-stepper.is-invalid:not(.is-disabled) .ef-stepper__input {
    border-bottom-color: var(--ef-danger);
}

/* 键盘聚焦时把环画在外框上，和上游的 focusRingWithin 一致 */
.ef-stepper:has(:focus-visible) {
    outline: 2px solid var(--ef-focus);
    outline-offset: 2px;
}

/* 高对比模式下底色都被系统换掉，加减钮只剩一个记号：补线，连成三格 */
@media (forced-colors: active) {
    .ef-stepper__button {
        border: 1px solid ButtonText;
    }

    .ef-stepper__button:disabled {
        border-color: GrayText;
    }

    .ef-stepper__input {
        border-top: 1px solid ButtonText;
        border-bottom: 1px solid ButtonText;
    }

    .ef-stepper__input:disabled {
        border-color: GrayText;
    }
}
</style>
