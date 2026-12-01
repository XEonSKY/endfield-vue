<script setup lang="ts">
import { computed, nextTick, onMounted, ref, useAttrs, useId, watch } from "vue";
import { useFieldContext, useFieldControl } from "../field/context";
import type { OtpInputSize, OtpInputType, OtpInputVariant, OtpSlotLabel } from "./types";

/**
 * 验证码输入。对应 endfield-ui 的 OtpInput。
 * @description 一格一位的短码。每一格是一个真的 input：打一位跳一格，
 * 粘贴一整串会分到各格，整组在 Tab 顺序里只停一次。
 * 读屏名称默认是"第 N 位，共 M 位"；第一格跟随 EfField 的标签或 aria-label。
 */
defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<{
    /** 一共几位，默认 6 */
    length?: number;
    /** 受控的整串值 */
    value?: string;
    /** 非受控时的初始值 */
    defaultValue?: string;
    /** 每一位都填上了。粘贴一整串也算 */
    type?: OtpInputType;
    /** 字母统一成大写：值也是大写，不只是看起来 */
    uppercase?: boolean;
    /** 把填进去的字遮成圆点 */
    mask?: boolean;
    /** 每几格之间加一道短横，如 6 位的码写 3 分成两组。只是画的 */
    groupSize?: number;
    /** 32 / 40 / 56px 见方 */
    size?: OtpInputSize;
    /** sunken 凹陷底 + 底边线（默认），或 outline 四边描边 */
    variant?: OtpInputVariant;
    /** 错误态；放在 EfField 里时跟随它的 error */
    invalid?: boolean;
    disabled?: boolean;
    readonly?: boolean;
    required?: boolean;
    /** 传了就有一个隐藏字段随表单提交，值是拼起来的那一串 */
    name?: string;
    /** 关联到页面上的某个表单 */
    form?: string;
    /** 填满就提交所在的表单 */
    autoSubmit?: boolean;
    /** 挂载后焦点落在第一格 */
    autoFocus?: boolean;
    /** 第二格起每一格的可访问名称 */
    slotLabel?: OtpSlotLabel;
    id?: string;
}>(), {
    length: 6,
    value: undefined,
    defaultValue: "",
    type: "numeric",
    uppercase: false,
    mask: false,
    groupSize: undefined,
    size: "md",
    variant: "sunken",
    invalid: undefined,
    disabled: undefined,
    readonly: false,
    required: undefined,
    name: undefined,
    form: undefined,
    autoSubmit: false,
    autoFocus: false,
    slotLabel: (position: number, length: number) => `第 ${position} 位，共 ${length} 位`,
    id: undefined
});

const emit = defineEmits<{
    "update:value": [value: string];
    complete: [value: string];
}>();

const attrs = useAttrs();
const field = useFieldContext();
const ownLabelId = useId();
const slotEls = ref<HTMLInputElement[]>([]);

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

const ariaLabel = computed(() => attrs["aria-label"] as string | undefined);
const ariaLabelledBy = computed(() => attrs["aria-labelledby"] as string | undefined);

/** 第一格的名称：显式的 aria-labelledby → 自己的 aria-label → 所在 Field 的标签 */
const firstLabelledBy = computed(() => ariaLabelledBy.value
    ?? (ariaLabel.value ? ownLabelId : field?.labelId));

const slots = computed(() => Math.max(1, Math.floor(props.length)));
const group = computed(() => (props.groupSize !== undefined && props.groupSize > 0 ? props.groupSize : 0));

/** 统一过滤字符并处理大小写 */
function sanitizeText(raw: string) {
    const pattern = props.type === "numeric" ? /[^0-9]/g : /[^a-zA-Z0-9]/g;
    const filtered = raw.replace(pattern, "");
    return props.uppercase ? filtered.toUpperCase() : filtered;
}

function toChars(raw: string) {
    const text = sanitizeText(raw).slice(0, slots.value);
    return Array.from({ length: slots.value }, (_, index) => text[index] ?? "");
}

const chars = ref<string[]>(toChars(props.value ?? props.defaultValue));
const joined = computed(() => chars.value.join(""));
const complete = computed(() => chars.value.every((char) => char !== ""));

let lastComplete = complete.value;

watch(() => props.value, (next) => {
    if (next === undefined || next === joined.value) {
        return;
    }
    chars.value = toChars(next);
});

watch(() => props.length, () => {
    chars.value = toChars(joined.value);
});

/**
 * 提交一次改动。
 * @param next 新的格子内容
 * @description 只有从"没填满"跨到"填满"才发 complete，避免重复触发；
 * autoSubmit 顺便提交所在的表单。
 */
function commit(next: string[]) {
    chars.value = next;
    const value = next.join("");
    emit("update:value", value);

    const filled = next.every((char) => char !== "");
    if (filled && !lastComplete) {
        emit("complete", value);
        if (props.autoSubmit) {
            slotEls.value[0]?.form?.requestSubmit();
        }
    }
    lastComplete = filled;
}

/** 给 v-for 里的格子一个稳定的 ref 回调 */
function slotRef(index: number) {
    return (element: unknown) => {
        if (element instanceof HTMLInputElement) {
            slotEls.value[index] = element;
        }
    };
}

function focusAt(index: number) {
    const target = Math.min(Math.max(index, 0), slots.value - 1);
    nextTick(() => {
        slotEls.value[target]?.focus();
        slotEls.value[target]?.select();
    });
}

/** 把一串字符从某一格开始摊开；粘贴与一次输入多个字符都走这里 */
function distribute(raw: string, start: number) {
    const text = sanitizeText(raw);
    if (!text) {
        return;
    }
    const next = [...chars.value];
    let cursor = start;
    for (const char of text) {
        if (cursor >= slots.value) {
            break;
        }
        next[cursor] = char;
        cursor += 1;
    }
    commit(next);
    focusAt(cursor);
}

function onInput(index: number, event: Event) {
    const element = event.target as HTMLInputElement;
    const text = sanitizeText(element.value);

    if (text.length > 1) {
        distribute(text, index);
        return;
    }

    if (!text) {
        const next = [...chars.value];
        next[index] = "";
        commit(next);
        element.value = "";
        return;
    }

    const next = [...chars.value];
    next[index] = text;
    commit(next);
    element.value = text;
    focusAt(index + 1);
}

function onPaste(index: number, event: ClipboardEvent) {
    const text = event.clipboardData?.getData("text") ?? "";
    if (!sanitizeText(text)) {
        return;
    }
    event.preventDefault();
    distribute(text, index);
}

function onKeydown(index: number, event: KeyboardEvent) {
    switch (event.key) {
        case "Backspace": {
            event.preventDefault();
            const target = chars.value[index] ? index : index - 1;
            if (target < 0) {
                return;
            }
            const next = [...chars.value];
            next[target] = "";
            commit(next);
            focusAt(target);
            break;
        }
        case "Delete": {
            event.preventDefault();
            const next = [...chars.value];
            next[index] = "";
            commit(next);
            break;
        }
        case "ArrowLeft":
            event.preventDefault();
            focusAt(index - 1);
            break;
        case "ArrowRight":
            event.preventDefault();
            focusAt(index + 1);
            break;
        case "Home":
            event.preventDefault();
            focusAt(0);
            break;
        case "End":
            event.preventDefault();
            focusAt(slots.value - 1);
            break;
        default:
            break;
    }
}

function onFocus(index: number, event: FocusEvent) {
    (event.target as HTMLInputElement).select();
    // 让读屏与视觉焦点都落在真正在编辑的那一格
    if (index >= slots.value) {
        focusAt(slots.value - 1);
    }
}

const classes = computed(() => [
    `ef-otp--${props.variant}`,
    `ef-otp--${props.size}`,
    {
        "is-invalid": isInvalid.value,
        "is-disabled": isDisabled.value,
        "is-readonly": props.readonly,
        "is-masked": props.mask
    }
]);

onMounted(() => {
    if (props.autoFocus) {
        focusAt(0);
    }
});
</script>

<template>
    <div
        class="ef-otp"
        :class="[classes, $attrs.class]"
        :style="$attrs.style as any"
        role="group"
        :data-size="size"
        :data-variant="variant"
        :data-invalid="isInvalid ? '' : undefined"
        :aria-labelledby="firstLabelledBy"
        :aria-describedby="describedBy"
        :aria-invalid="isInvalid || undefined"
    >
        <span
            v-if="ariaLabel && !ariaLabelledBy"
            :id="ownLabelId"
            hidden
        >{{ ariaLabel }}</span>

        <template
            v-for="(slot, index) in chars"
            :key="index"
        >
            <span
                v-if="group > 0 && index > 0 && index % group === 0"
                class="ef-otp__separator"
                aria-hidden="true"
            />
            <span
                class="ef-otp__slot"
                :class="{ 'is-filled': slot !== '' }"
            >
                <input
                    :ref="slotRef(index)"
                    :id="index === 0 ? controlId : undefined"
                    class="ef-otp__input ef-focus-ring"
                    type="text"
                    :inputmode="type === 'numeric' ? 'numeric' : 'text'"
                    :value="slot"
                    maxlength="1"
                    :autocomplete="index === 0 ? 'one-time-code' : 'off'"
                    :autocapitalize="uppercase ? 'characters' : 'none'"
                    :spellcheck="false"
                    :tabindex="index === 0 ? undefined : -1"
                    :disabled="isDisabled"
                    :readonly="readonly"
                    :required="index === 0 ? isRequired : undefined"
                    :aria-invalid="isInvalid || undefined"
                    :aria-labelledby="index === 0 ? firstLabelledBy : undefined"
                    :aria-describedby="index === 0 ? describedBy : undefined"
                    :aria-label="index === 0 ? undefined : slotLabel(index + 1, slots)"
                    @input="onInput(index, $event)"
                    @paste="onPaste(index, $event)"
                    @keydown="onKeydown(index, $event)"
                    @focus="onFocus(index, $event)"
                >
            </span>
        </template>

        <input
            v-if="name"
            type="hidden"
            :name="name"
            :value="joined"
            :form="form"
        >
    </div>
</template>

<style scoped>
.ef-otp {
    display: flex;
    max-width: 100%;
    min-width: 0;
    align-items: center;
    gap: 0.5rem;
}

.ef-otp--sm {
    gap: 0.375rem;
}

.ef-otp__slot {
    position: relative;
    display: flex;
    min-width: 0;
    flex-shrink: 1;
    align-items: center;
    justify-content: center;
    transition:
        border-color var(--duration-fast) var(--ease-standard),
        background-color var(--duration-fast) var(--ease-standard);
}

.ef-otp--sm .ef-otp__slot {
    width: 2rem;
    height: 2rem;
}

.ef-otp--md .ef-otp__slot {
    width: 2.5rem;
    height: 2.5rem;
}

.ef-otp--lg .ef-otp__slot {
    width: 3.5rem;
    height: 3.5rem;
}

.ef-otp--sunken .ef-otp__slot {
    background-color: var(--ef-surface-sunken);
    border-bottom: 2px solid var(--ef-line-strong);
}

.ef-otp--outline .ef-otp__slot {
    background-color: var(--ef-surface);
    border: 1px solid var(--ef-line-strong);
}

/* 聚焦的墨线画在格子上：input 是替换元素，自己画不了伪元素 */
.ef-otp__slot::before {
    content: "";
    position: absolute;
    pointer-events: none;
}

.ef-otp--sunken .ef-otp__slot::before {
    right: 0;
    bottom: -2px;
    left: 0;
    height: 2px;
    background-color: var(--ef-ink);
    transform: scaleX(0);
    transform-origin: left;
    transition: transform var(--duration-fast) var(--ease-standard);
}

.ef-otp--sunken .ef-otp__slot:focus-within::before {
    transform: scaleX(1);
    transition-duration: var(--duration-base);
    transition-timing-function: var(--ease-exit);
}

.ef-otp--outline .ef-otp__slot::before {
    inset: -1px;
    border: 1px solid var(--ef-ink);
    clip-path: inset(0 100% 0 0);
    transition: clip-path var(--duration-fast) var(--ease-standard);
}

.ef-otp--outline .ef-otp__slot:focus-within::before {
    clip-path: inset(0);
    transition-duration: var(--duration-base);
    transition-timing-function: var(--ease-exit);
}

.ef-otp--sunken:not(.is-disabled):not(.is-readonly) .ef-otp__slot:hover:not(:focus-within) {
    border-bottom-color: var(--ef-ink-secondary);
}

.ef-otp--outline:not(.is-disabled):not(.is-readonly) .ef-otp__slot:hover:not(:focus-within) {
    border-color: var(--ef-ink-secondary);
}

/* 只读先写：只读又报错、只读又禁用时，边线仍是错误 / 禁用的颜色 */
.ef-otp.is-readonly .ef-otp__slot {
    background-color: transparent;
    border-color: transparent;
}

.ef-otp.is-invalid .ef-otp__slot {
    border-color: var(--ef-danger);
}

.ef-otp.is-disabled .ef-otp__slot {
    border-color: var(--ef-line);
}

/* 错误态已经是红线，再压一条墨线会把红盖掉；只读也不是"可以填" */
.ef-otp.is-invalid .ef-otp__slot::before,
.ef-otp.is-readonly .ef-otp__slot::before {
    display: none;
}

/* 焦点环优先于下面的 outline: none：两者的选择器特异性相同时靠这里写死 */
.ef-otp__input:focus-visible {
    outline: 2px solid var(--ef-focus);
    outline-offset: 2px;
}

.ef-otp__input {
    position: relative;
    z-index: 1;
    width: 100%;
    height: 100%;
    min-width: 0;
    padding: 0;
    color: transparent;
    font-family: var(--font-tech);
    font-size: var(--text-lg);
    font-weight: 500;
    font-variant-numeric: tabular-nums;
    text-align: center;
    caret-color: var(--ef-ink);
    background: transparent;
    border: 0;
    outline: none;
}

.ef-otp--sm .ef-otp__input {
    font-size: var(--text-base);
}

.ef-otp--lg .ef-otp__input {
    font-size: var(--text-2xl);
}

.ef-otp__slot.is-filled .ef-otp__input {
    color: var(--ef-ink);
    transition: color var(--duration-fast) var(--ease-standard);
}

.ef-otp.is-disabled .ef-otp__slot.is-filled .ef-otp__input {
    color: var(--ef-ink-disabled);
}

.ef-otp.is-masked .ef-otp__input {
    -webkit-text-security: disc;
    text-security: disc;
}

/* 分组的短横是装饰：高对比模式下换成页面字色，否则只剩一段空白 */
.ef-otp__separator {
    width: 0.5rem;
    height: 2px;
    flex-shrink: 0;
    background-color: var(--ef-line-strong);
}

@media (forced-colors: active) {
    .ef-otp__slot {
        border-color: ButtonText;
    }

    .ef-otp__slot::before {
        background-color: Highlight;
    }

    .ef-otp__separator {
        background-color: CanvasText;
    }

    .ef-otp.is-readonly:not(.is-invalid) .ef-otp__slot {
        border-color: Canvas;
    }

    .ef-otp.is-disabled .ef-otp__slot.is-filled .ef-otp__input {
        color: GrayText;
    }
}
</style>
