<script setup lang="ts">
import { computed, nextTick, ref, useAttrs, useId } from "vue";
import { usePreferredReducedMotion } from "@vueuse/core";
import { Close, StatusDanger } from "../../icons";
import type { TagInputLabels, TagInputRejectReason, TagInputSize, TagInputVariant } from "./types";

/**
 * 标签输入。对应 endfield-ui 的 TagInput。
 * @description 自己打出来的一串短词：回车或者打出分隔符就加一个，粘贴一串会拆开。
 * 要从现成的选项里挑，用 EfCombobox 的 multiple。每个标签输入都要有标签：
 * 放进 EfField，或者自己传 aria-label。
 */
defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<{
    /** 受控的值 */
    value?: string[];
    /** 非受控时的初始值 */
    defaultValue?: string[];
    /** 表单字段名：每个标签一个同名的隐藏字段 */
    name?: string;
    /** 最多几个。传了右端会出现一个计数 */
    max?: number;
    /** 这个词能不能加：返回一句话就是不让加，这句话交给 reject */
    validate?: (text: string, current: readonly string[]) => string | null | undefined | false;
    /** 打出这些字符就提交；回车总是提交 */
    separators?: readonly string[];
    /** 离开输入框时把没提交的字也加进去，默认开 */
    commitOnBlur?: boolean;
    /** 外框的画法，和输入框相同 */
    variant?: TagInputVariant;
    /** 32 / 40 / 56px：这是最小高度，标签多了会换行、外框长高 */
    size?: TagInputSize;
    /** 错误态：底边线变红，右侧出现菱形图标 */
    invalid?: boolean;
    disabled?: boolean;
    readonly?: boolean;
    /** 必填：一个标签都没有时表单不通过 */
    required?: boolean;
    /** 框里没有标签时的提示 */
    placeholder?: string;
    /** 小块上删除叉的可访问名称，拿到的是这个标签 */
    removeLabel?: (tag: string) => string;
    /** 读屏听到的那几句话，换哪句传哪句 */
    labels?: Partial<TagInputLabels>;
}>(), {
    value: undefined,
    defaultValue: () => [],
    name: undefined,
    max: undefined,
    validate: undefined,
    separators: () => [",", "，"],
    commitOnBlur: true,
    variant: "sunken",
    size: "md",
    invalid: false,
    disabled: false,
    readonly: false,
    required: false,
    placeholder: undefined,
    removeLabel: (tag: string) => `移除${tag}`,
    labels: undefined
});

const emit = defineEmits<{
    "update:value": [value: string[]];
    change: [value: string[]];
    /** 一个词没加成：已经有了、到了上限、没过 validate */
    reject: [text: string, reason: TagInputRejectReason, message?: string];
}>();

const DEFAULT_LABELS: TagInputLabels = {
    summary: (tags) =>
        tags.length === 0 ? "还没有标签" : `已有 ${tags.length} 个标签：${tags.join("、")}`,
    added: (tag) => `已添加${tag}`,
    removed: (tag) => `已移除${tag}`,
    duplicate: (tag) => `已经有${tag}了`,
    max: (max) => `最多 ${max} 个`
};

const attrs = useAttrs();
const boxRef = ref<HTMLElement | null>(null);
const inputRef = ref<HTMLInputElement | null>(null);
const summaryId = useId();

const labels = computed<TagInputLabels>(() => ({ ...DEFAULT_LABELS, ...props.labels }));

const innerTags = ref<string[]>([...props.defaultValue]);
const currentTags = computed<string[]>(() =>
    props.value !== undefined ? props.value : innerTags.value
);
/** 模板里反复用同一个数组：每次读 computed 都会新建，模板里按位置算的事就对不上 */
const tags = computed<string[]>(() => [...currentTags.value]);

const text = ref("");
const flash = ref<string | null>(null);
/** 刚加进来的那几个淡入；一开始就有的是静止的 */
const added = ref<Set<string>>(new Set());
const message = ref("");

let flashTimer: ReturnType<typeof setTimeout> | undefined;
let addedTimer: ReturnType<typeof setTimeout> | undefined;
let pendingFocus: number | "input" | null = null;

const editable = computed<boolean>(() => !props.disabled && !props.readonly);
const full = computed<boolean>(() => props.max !== undefined && tags.value.length >= props.max);

/** 减少动态效果时不挂过渡类：删掉的标签当场移除 */
const reduced = usePreferredReducedMotion();
const motion = computed<boolean>(() => reduced.value !== "reduce");

/**
 * 退场起点：把小块当前的宽度记到 CSS 变量上。
 * @description 宽度得先量出来才能过渡到 0（auto 不能过渡）；变量只用在 leave-from 上，
 * 不用内联 width，leave-to 才能干净地收到 0。
 * @param el 正在离开的小块
 */
function onTagBeforeLeave(el: Element): void {
    const node = el as HTMLElement;
    node.style.setProperty("--ef-tag-leave-width", `${node.offsetWidth}px`);
}

/**
 * 退场开始：把它从"还算数的小块"里摘出去。
 * @description 元素已经不在 tags 里了，但 DOM 要留到动画结束；这里直接改属性，
 * 让方向键、焦点和读屏都看不到它（Vue 不会再 patch 这个旧节点）。
 * @param el 正在离开的小块
 */
function onTagLeave(el: Element): void {
    const node = el as HTMLElement;
    node.removeAttribute("data-tag");
    node.setAttribute("aria-hidden", "true");
    node.setAttribute("inert", "");
}

/**
 * 退场被打断（同一个标签又被加回来）：撤掉量出来的宽度，元素继续留在页面上。
 * @param el 被打断的小块
 */
function onTagLeaveCancelled(el: Element): void {
    (el as HTMLElement).style.removeProperty("--ef-tag-leave-width");
}

/** 分隔符一起编成一个正则：半角逗号、全角逗号、换行都算一次提交 */
const splitter = computed<RegExp>(() => {
    const escaped = [...props.separators, "\n", "\r"].map((separator) =>
        separator.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    );
    return new RegExp(escaped.join("|"));
});

const inputAttrs = computed(() => {
    const { class: _class, style: _style, ...rest } = attrs;
    return { ...rest, id: (rest.id as string | undefined) };
});

const describedBy = computed<string | undefined>(() => {
    const external = attrs["aria-describedby"];
    return [summaryId, typeof external === "string" ? external : undefined]
        .filter(Boolean)
        .join(" ") || undefined;
});

function markAdded(tag: string): void {
    added.value.add(tag);
    clearTimeout(addedTimer);
    addedTimer = setTimeout(() => {
        added.value.delete(tag);
    }, 300);
}

function markFlash(tag: string): void {
    flash.value = tag;
    clearTimeout(flashTimer);
    flashTimer = setTimeout(() => {
        flash.value = null;
    }, 400);
}

function commitTags(next: string[]): void {
    innerTags.value = next;
    emit("update:value", next);
    emit("change", next);
}

/**
 * 把几个词加进去。
 * @description 返回该留在框里的字：只提交了一个词、它又没加成时留着，方便改；
 * 一次提交好几个（粘贴）时不留。
 * @param pieces 待加入的词
 * @returns 该留在输入框里的字，没有就是空串
 */
function commit(pieces: readonly string[]): string {
    const words = pieces.map((piece) => piece.trim()).filter(Boolean);
    let next = [...tags.value];
    let said = "";
    let kept = "";
    for (const word of words) {
        let reason: TagInputRejectReason | null = null;
        let problem: string | undefined;
        if (next.includes(word)) {
            reason = "duplicate";
            said = labels.value.duplicate(word);
            markFlash(word);
        } else if (props.max !== undefined && next.length >= props.max) {
            reason = "max";
            said = labels.value.max(props.max);
        } else {
            const verdict = props.validate?.(word, next);
            if (verdict) {
                reason = "invalid";
                problem = typeof verdict === "string" ? verdict : undefined;
                said = problem ?? "";
            }
        }

        if (reason === null) {
            next = [...next, word];
            said = labels.value.added(word);
            markAdded(word);
        } else {
            emit("reject", word, reason, problem);
            if (words.length === 1) {
                kept = word;
            }
        }
    }
    if (next.length !== tags.value.length) {
        commitTags(next);
    }
    if (said) {
        message.value = said;
    }
    return kept;
}

/** 框里的字变了：里面有分隔符就拆开提交。不看按的是哪个键——输入法、粘贴走的都是这里 */
function take(next: string): void {
    if (!splitter.value.test(next)) {
        text.value = next;
        return;
    }
    text.value = commit(next.split(splitter.value));
}

function onInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    // 输入法还在组字：拼音里的逗号、候选词都还不算数，等它组完
    if ((event as InputEvent).isComposing) {
        text.value = target.value;
        return;
    }
    take(target.value);
}

function onCompositionEnd(event: CompositionEvent): void {
    take((event.target as HTMLInputElement).value);
}

function onPaste(event: ClipboardEvent): void {
    if (!editable.value) {
        return;
    }
    const pasted = event.clipboardData?.getData("text") ?? "";
    // 单行输入框会把换行吃掉：带换行或分隔符的自己拆
    if (!splitter.value.test(pasted)) {
        return;
    }
    event.preventDefault();
    const input = event.currentTarget as HTMLInputElement;
    const before = text.value.slice(0, input.selectionStart ?? text.value.length);
    const after = text.value.slice(input.selectionEnd ?? text.value.length);
    text.value = commit(`${before}${pasted}${after}`.split(splitter.value));
}

function onBlur(): void {
    if (props.commitOnBlur && editable.value && text.value.trim() !== "") {
        text.value = commit([text.value]);
    }
}

function onKeydown(event: KeyboardEvent): void {
    if (event.defaultPrevented || !editable.value) {
        return;
    }
    // 输入法正在组字时的回车是在选字，不是提交
    if (event.isComposing || event.keyCode === 229) {
        return;
    }
    const input = event.currentTarget as HTMLInputElement;

    if (event.key === "Enter") {
        // 框里空着的回车留给表单：该提交就提交
        if (text.value.trim() === "") {
            return;
        }
        event.preventDefault();
        text.value = commit([text.value]);
        return;
    }

    const atStart = input.selectionStart === 0 && input.selectionEnd === 0;
    if (event.key === "Backspace" && text.value === "" && tags.value.length > 0) {
        event.preventDefault();
        remove(tags.value.length - 1, "input");
    } else if (event.key === "ArrowLeft" && atStart && tags.value.length > 0) {
        event.preventDefault();
        focusChip(tags.value.length - 1);
    }
}

function chipButtons(): HTMLButtonElement[] {
    const root = boxRef.value;
    if (!root) {
        return [];
    }
    return Array.from(root.querySelectorAll<HTMLButtonElement>("[data-tag] button"));
}

function focusChip(index: number): void {
    const buttons = chipButtons();
    const button = buttons[Math.min(index, buttons.length - 1)];
    if (button) {
        button.focus();
    } else {
        inputRef.value?.focus();
    }
}

function applyFocus(): void {
    const target = pendingFocus;
    if (target === null) {
        return;
    }
    pendingFocus = null;
    if (target === "input") {
        inputRef.value?.focus();
    } else {
        focusChip(target);
    }
}

function remove(index: number, focus: number | "input"): void {
    const tag = tags.value[index];
    if (tag === undefined) {
        return;
    }
    pendingFocus = focus;
    commitTags(tags.value.filter((_, position) => position !== index));
    message.value = labels.value.removed(tag);
    void nextTick(applyFocus);
}

/** 键盘触发的删除（回车、空格）焦点留在这一排小块；鼠标点的回到输入框 */
function onRemoveClick(event: MouseEvent, index: number): void {
    remove(index, event.detail === 0 && tags.value.length > 1 ? index : "input");
}

function onChipKeydown(event: KeyboardEvent, index: number): void {
    switch (event.key) {
        case "ArrowLeft":
            event.preventDefault();
            if (index > 0) {
                focusChip(index - 1);
            }
            break;
        case "ArrowRight":
            event.preventDefault();
            if (index < tags.value.length - 1) {
                focusChip(index + 1);
            } else {
                inputRef.value?.focus();
            }
            break;
        case "Backspace":
        case "Delete":
            event.preventDefault();
            // 删掉之后这个位置上是原来的下一个；它是最后一个时落到前一个上
            remove(index, tags.value.length === 1 ? "input" : index);
            break;
        default:
            break;
    }
}

/** 点框里空着的地方也是点输入框 */
function onBoxMousedown(event: MouseEvent): void {
    const target = event.target as Element | null;
    if (target?.closest("button, input")) {
        return;
    }
    event.preventDefault();
    inputRef.value?.focus();
}
</script>

<template>
    <div
        ref="boxRef"
        class="ef-tag-input"
        :class="attrs.class"
        :style="attrs.style as any"
        :data-variant="variant"
        :data-size="size"
        :data-invalid="invalid ? '' : undefined"
        :data-disabled="disabled ? '' : undefined"
        @mousedown="onBoxMousedown"
    >
        <div class="ef-tag-input__row">
            <!--
                删除的小块先留到退场走完：宽度收到 0 并淡出，后面的小块滑过来补位。
                无 tag 的 TransitionGroup 不包一层，小块和输入框仍排在同一个 flex 行里。
            -->
            <TransitionGroup
                name="ef-tag"
                :css="motion"
                @before-leave="onTagBeforeLeave"
                @leave="onTagLeave"
                @leave-cancelled="onTagLeaveCancelled"
            >
                <span
                    v-for="(tag, index) in tags"
                    :key="tag"
                    class="ef-tag-input__tag"
                    :class="{ 'is-added': added.has(tag) }"
                    :data-tag="editable ? '' : undefined"
                    :data-flash="flash === tag ? '' : undefined"
                >
                    <span class="ef-tag-input__tag-label">{{ tag }}</span>
                    <button
                        v-if="editable"
                        type="button"
                        class="ef-tag-input__remove"
                        tabindex="-1"
                        :aria-label="removeLabel(tag)"
                        @mousedown.stop.prevent
                        @click="onRemoveClick($event, index)"
                        @keydown="onChipKeydown($event, index)"
                    >
                        <Close :size="12" />
                    </button>
                </span>
            </TransitionGroup>

            <input
                ref="inputRef"
                v-bind="inputAttrs"
                class="ef-tag-input__input"
                type="text"
                autocomplete="off"
                :value="text"
                :disabled="disabled"
                :readonly="readonly"
                :placeholder="tags.length === 0 ? placeholder : undefined"
                :required="required && tags.length === 0"
                :aria-required="required || undefined"
                :aria-invalid="invalid || undefined"
                :aria-describedby="describedBy"
                @input="onInput"
                @keydown="onKeydown"
                @paste="onPaste"
                @compositionend="onCompositionEnd"
                @blur="onBlur"
            >
        </div>

        <span
            v-if="invalid || max !== undefined"
            class="ef-tag-input__trailing"
        >
            <StatusDanger
                v-if="invalid"
                class="ef-tag-input__invalid"
                :size="size === 'lg' ? 20 : size === 'sm' ? 14 : 16"
                aria-hidden="true"
            />
            <span
                v-if="max !== undefined"
                class="ef-tag-input__count"
                :class="{ 'is-full': full }"
                aria-hidden="true"
            >{{ tags.length }} / {{ max }}</span>
        </span>

        <span
            :id="summaryId"
            class="ef-tag-input__sr"
        >{{ labels.summary(tags) }}</span>
        <span
            class="ef-tag-input__sr"
            aria-live="polite"
        >{{ message }}</span>

        <template v-if="name !== undefined">
            <input
                v-for="tag in tags"
                :key="tag"
                type="hidden"
                :name="name"
                :value="tag"
                :disabled="disabled"
            >
        </template>
    </div>
</template>

<style scoped>
.ef-tag-input {
    position: relative;
    display: flex;
    width: 100%;
    min-width: 0;
    align-items: flex-end;
    color: var(--ef-ink);
    transition: border-color var(--duration-fast) var(--ease-standard);
}

.ef-tag-input[data-size="sm"] {
    min-height: 2rem;
    font-size: var(--text-sm);
}

.ef-tag-input[data-size="md"] {
    min-height: 2.5rem;
    font-size: var(--text-base);
}

.ef-tag-input[data-size="lg"] {
    min-height: 3.5rem;
    font-size: var(--text-lg);
}

.ef-tag-input[data-variant="sunken"] {
    border-bottom: 2px solid var(--ef-line-strong);
    background-color: var(--ef-surface-sunken);
}

.ef-tag-input[data-variant="outline"] {
    border: 1px solid var(--ef-line-strong);
    background-color: var(--ef-surface);
}

/* 聚焦的墨线，和输入框同一套 */
.ef-tag-input::before {
    position: absolute;
    pointer-events: none;
    content: "";
}

.ef-tag-input[data-variant="sunken"]::before {
    right: 0;
    bottom: -2px;
    left: 0;
    height: 2px;
    background-color: var(--ef-ink);
    transform: scaleX(0);
    transform-origin: left;
    transition: transform var(--duration-fast) var(--ease-standard);
}

.ef-tag-input[data-variant="sunken"]:focus-within::before {
    transform: scaleX(1);
    transition-duration: var(--duration-base);
    transition-timing-function: var(--ease-exit);
}

.ef-tag-input[data-variant="outline"]::before {
    inset: -1px;
    border: 1px solid var(--ef-ink);
    clip-path: inset(0 100% 0 0);
    transition: clip-path var(--duration-fast) var(--ease-standard);
}

.ef-tag-input[data-variant="outline"]:focus-within::before {
    clip-path: inset(0);
    transition-duration: var(--duration-base);
    transition-timing-function: var(--ease-exit);
}

.ef-tag-input[data-variant="sunken"]:hover:not(:focus-within):not([data-disabled]):not([data-invalid]) {
    border-bottom-color: var(--ef-ink-secondary);
}

.ef-tag-input[data-variant="outline"]:hover:not(:focus-within):not([data-disabled]):not([data-invalid]) {
    border-color: var(--ef-ink-secondary);
}

.ef-tag-input[data-invalid] {
    border-color: var(--ef-danger);
}

.ef-tag-input[data-disabled] {
    color: var(--ef-ink-disabled);
    cursor: not-allowed;
    border-color: var(--ef-line);
}

.ef-tag-input__row {
    display: flex;
    min-width: 0;
    flex: 1;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px;
    padding: 4px 0 4px 8px;
}

/* 小块：直角，它是已经定下来的值 */
.ef-tag-input__tag {
    display: flex;
    min-width: 0;
    max-width: 100%;
    align-items: center;
    height: 1.5rem;
    padding-left: 8px;
    color: var(--ef-ink);
    cursor: default;
    background-color: var(--ef-surface-muted);
    transition: color var(--duration-fast) var(--ease-standard),
        background-color var(--duration-fast) var(--ease-standard);
}

.ef-tag-input[data-size="sm"] .ef-tag-input__tag {
    height: 1.25rem;
    font-size: var(--text-xs);
}

.ef-tag-input[data-size="lg"] .ef-tag-input__tag {
    height: 2rem;
    font-size: var(--text-base);
}

/* 重复时闪一下：填充反转。不用黄色——这不是"选中" */
.ef-tag-input__tag[data-flash] {
    color: var(--ef-ink-inverse);
    background-color: var(--ef-surface-inverse);
}

.ef-tag-input__tag.is-added {
    animation: ef-tag-add var(--duration-fast) var(--ease-standard);
}

/*
 * 退场：宽度从量出来的宽度收到 0，同时淡出、把左右 gap 一起吃掉，
 * 退场结束后 Vue 才移除元素；剩下的标签和小块由 move 过渡滑到新位置。
 */
.ef-tag-input__tag.ef-tag-leave-active {
    overflow: hidden;
    pointer-events: none;
    transition:
        width var(--duration-fast) var(--ease-standard),
        padding var(--duration-fast) var(--ease-standard),
        margin var(--duration-fast) var(--ease-standard),
        opacity var(--duration-fast) var(--ease-standard);
}

.ef-tag-input__tag.ef-tag-leave-from {
    width: var(--ef-tag-leave-width);
    opacity: 1;
}

.ef-tag-input__tag.ef-tag-leave-to {
    width: 0;
    padding-right: 0;
    padding-left: 0;
    margin-right: -4px;
    margin-left: -4px;
    opacity: 0;
}

.ef-tag-input__tag.ef-tag-move {
    transition: transform var(--duration-fast) var(--ease-standard);
}

.ef-tag-input[data-disabled] .ef-tag-input__tag {
    color: var(--ef-ink-disabled);
}

.ef-tag-input__tag-label {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.ef-tag-input__remove {
    display: flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    width: 1.5rem;
    height: 100%;
    color: var(--ef-ink-secondary);
    cursor: pointer;
    background: transparent;
    border: 0;
    transition:
        color var(--duration-fast) var(--ease-standard),
        background-color var(--duration-fast) var(--ease-standard);
}

.ef-tag-input__remove:hover {
    color: var(--ef-ink);
    background-color: var(--ef-line);
}

.ef-tag-input__remove:focus-visible {
    outline: 2px solid var(--ef-focus);
    outline-offset: -2px;
}

.ef-tag-input__tag[data-flash] .ef-tag-input__remove {
    color: var(--ef-ink-inverse);
}

.ef-tag-input[data-disabled] .ef-tag-input__remove {
    color: var(--ef-ink-disabled);
}

/* 和小块排在一起的输入框：和小块一样高，这一行才不会比小块高出一截 */
.ef-tag-input__input {
    min-width: 3rem;
    flex: 1;
    height: 1.5rem;
    padding: 0 4px;
    font: inherit;
    color: inherit;
    background: transparent;
    border: 0;
    outline: none;
}

.ef-tag-input[data-size="sm"] .ef-tag-input__input {
    height: 1.25rem;
}

.ef-tag-input[data-size="lg"] .ef-tag-input__input {
    height: 2rem;
}

.ef-tag-input__input::placeholder {
    color: var(--ef-ink-tertiary);
}

.ef-tag-input__input:disabled {
    cursor: not-allowed;
}

.ef-tag-input__input:disabled::placeholder {
    color: var(--ef-ink-disabled);
}

.ef-tag-input__trailing {
    display: flex;
    flex-shrink: 0;
    align-items: center;
    gap: 8px;
    padding: 0 12px 0 4px;
    padding-bottom: 10px;
}

.ef-tag-input[data-size="sm"] .ef-tag-input__trailing {
    padding-bottom: 6px;
}

.ef-tag-input[data-size="lg"] .ef-tag-input__trailing {
    padding-bottom: 14px;
}

.ef-tag-input__invalid {
    flex-shrink: 0;
    color: var(--ef-danger);
}

.ef-tag-input__count {
    font-family: var(--font-tech);
    font-size: var(--text-xs);
    color: var(--ef-ink-secondary);
    font-variant-numeric: tabular-nums;
}

.ef-tag-input__count.is-full {
    color: var(--ef-ink);
}

.ef-tag-input[data-disabled] .ef-tag-input__count {
    color: var(--ef-ink-disabled);
}

.ef-tag-input__sr {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
}

@keyframes ef-tag-add {
    from {
        opacity: 0;
    }
}
</style>
