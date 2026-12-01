<script setup lang="ts">
import { computed, nextTick, ref, useAttrs, useId, watch } from "vue";
import { onClickOutside } from "@vueuse/core";
import { Check, Close, StatusDanger, TriangleRight } from "../../icons";
import { useFloating } from "../../composables/useFloating";
import EfSpinner from "../spinner/EfSpinner.vue";
import type {
    ComboboxItems,
    ComboboxOption,
    ComboboxOptionGroup,
    ComboboxPanelVariant,
    ComboboxSize,
    ComboboxVariant
} from "./types";

/**
 * 组合框。对应 endfield-ui 的 Combobox。
 * @description 一个能打字的下拉：选项多到要找的时候用它；只有几项时用 EfSelect。
 * 值只能是选项里有的。可多选（已选项在框里排成直角小块），也能接远程检索
 * （filter=false + loading + @input-value-change）。标签输入见 EfTagInput。
 */
defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<{
    /** 选项，或者 { label, items } 的分组 */
    items?: ComboboxItems;
    /** 选中的值，受控；可多选时是数组 */
    value?: string | string[] | null;
    /** 非受控时的初始值 */
    defaultValue?: string | string[] | null;
    /** 可以选多项：值是数组，已选项在框里排成小块 */
    multiple?: boolean;
    /** 没选时输入框里的提示 */
    placeholder?: string;
    /** 表单字段名：选中的值随表单提交 */
    name?: string;
    /** 外框的画法，和输入框相同 */
    variant?: ComboboxVariant;
    /** 32 / 40 / 56px 高；多选时是最小高度 */
    size?: ComboboxSize;
    /** 面板的画法：跟随主题，或固定的深色面板 */
    panelVariant?: ComboboxPanelVariant;
    /** 一个都没匹配上时面板里的说明 */
    emptyText?: string;
    /** 正在取选项：面板里出一行"正在查找…" */
    loading?: boolean;
    /** loading 时那一行的文字 */
    loadingText?: string;
    /** 关掉之后不在本地筛选：items 给什么就显示什么（远程检索） */
    filter?: boolean;
    /** 清除钮的可访问名称 */
    clearLabel?: string;
    /** 右侧三角按钮的可访问名称 */
    toggleLabel?: string;
    /** 错误态：底边线变红，右侧出现菱形图标 */
    invalid?: boolean;
    disabled?: boolean;
    required?: boolean;
    /** 面板是否展开，受控 */
    open?: boolean;
    /** 非受控时的初始展开状态 */
    defaultOpen?: boolean;
    id?: string;
    /** 多选小块上删除叉的可访问名称，拿到的是这一项的文字 */
    removeLabel?: (label: string) => string;
}>(), {
    items: () => [],
    value: undefined,
    defaultValue: undefined,
    multiple: false,
    placeholder: undefined,
    name: undefined,
    variant: "sunken",
    size: "md",
    panelVariant: "plain",
    emptyText: "没有匹配的选项",
    loading: false,
    loadingText: "正在查找…",
    filter: true,
    clearLabel: "清除",
    toggleLabel: "展开选项",
    invalid: false,
    disabled: false,
    required: false,
    open: undefined,
    defaultOpen: false,
    id: undefined,
    removeLabel: (label: string) => `移除${label}`
});

const emit = defineEmits<{
    "update:value": [value: string | string[] | null];
    "update:open": [open: boolean];
    "input-value-change": [text: string];
    change: [value: string | string[] | null];
}>();

const attrs = useAttrs();
const rootRef = ref<HTMLElement | null>(null);
const boxRef = ref<HTMLElement | null>(null);
const inputRef = ref<HTMLInputElement | null>(null);
const panelRef = ref<HTMLElement | null>(null);
const listRef = ref<HTMLElement | null>(null);

const baseId = useId();
const listId = `${baseId}-listbox`;
const optionId = (index: number): string => `${baseId}-opt-${index}`;

/** 面板开着时输入框里是检索词；关着时显示选中的那一项 */
const inputText = ref("");

const innerValue = ref<string | string[] | null>(
    props.defaultValue ?? (props.multiple ? [] : null)
);
const currentValue = computed<string | string[] | null>(() =>
    props.value !== undefined ? props.value : innerValue.value
);
const selectedValues = computed<string[]>(() => {
    const value = currentValue.value;
    if (value === null || value === undefined) {
        return [];
    }
    return Array.isArray(value) ? value : [value];
});

const innerOpen = ref(props.defaultOpen);
const isOpen = computed<boolean>(() => (props.open !== undefined ? props.open : innerOpen.value));

const iconSize = computed<number>(() => (props.size === "lg" ? 20 : props.size === "sm" ? 14 : 16));

/** 分组和不分组的不要混着传；第一项带 items 就当分组看 */
const grouped = computed<boolean>(
    () => props.items.length > 0 && "items" in props.items[0]
);

const allOptions = computed<ComboboxOption[]>(() =>
    grouped.value
        ? (props.items as ComboboxOptionGroup[]).flatMap((group) => [...group.items])
        : [...(props.items as ComboboxOption[])]
);

/** 见过的选项：远程检索时这一批里可能没有选中的那一项，值也得找得到文字 */
const seen = new Map<string, ComboboxOption>();
watch(
    allOptions,
    (list) => {
        for (const option of list) {
            seen.set(option.value, option);
        }
    },
    { immediate: true }
);

const selectedOptions = computed<ComboboxOption[]>(() =>
    selectedValues.value.map((value) => seen.get(value) ?? { value, label: value })
);

/** 不分大小写、不分全半角 */
function fold(text: string): string {
    return text.normalize("NFKC").toLocaleLowerCase();
}

const query = computed<string>(() => fold(inputText.value.trim()));

function isMatch(option: ComboboxOption): boolean {
    if (!props.filter || query.value === "") {
        return true;
    }
    if (fold(option.label).includes(query.value)) {
        return true;
    }
    return (option.keywords ?? []).some((keyword) => fold(keyword).includes(query.value));
}

const visibleGroups = computed<ComboboxOptionGroup[]>(() => {
    if (!grouped.value) {
        return [];
    }
    return (props.items as ComboboxOptionGroup[])
        .map((group) => ({ label: group.label, items: [...group.items].filter(isMatch) }))
        .filter((group) => group.items.length > 0);
});

const visibleOptions = computed<ComboboxOption[]>(() =>
    grouped.value
        ? visibleGroups.value.flatMap((group) => group.items)
        : (props.items as ComboboxOption[]).filter(isMatch)
);

const activeIndex = ref<number>(-1);

const activeDescendant = computed<string | undefined>(() =>
    isOpen.value && activeIndex.value >= 0 && activeIndex.value < visibleOptions.value.length
        ? optionId(activeIndex.value)
        : undefined
);

/** 关着时显示选中的那一项；开着时是检索词 */
const displayText = computed<string>(() => {
    if (props.multiple) {
        return isOpen.value ? inputText.value : "";
    }
    return isOpen.value ? inputText.value : (selectedOptions.value[0]?.label ?? "");
});

const showClear = computed<boolean>(
    () => selectedValues.value.length > 0 || (isOpen.value && inputText.value !== "")
);

const { x, y, strategy, update } = useFloating(boxRef, panelRef, {
    placement: "bottom-start",
    offset: 4,
    matchWidth: true
});

const floatingStyle = computed(() => ({
    position: strategy.value,
    left: `${x.value}px`,
    top: `${y.value}px`
}));

/** class / style 给外框，其余属性（aria-label、data-*）给里面的 input */
const inputAttrs = computed(() => {
    const { class: _class, style: _style, ...rest } = attrs;
    return { ...rest, id: props.id ?? (rest.id as string | undefined) };
});

const rootClass = computed(() => attrs.class);
const rootStyle = computed(() => attrs.style as Record<string, string> | undefined);

function commit(next: string | string[] | null): void {
    innerValue.value = next;
    emit("update:value", next);
    emit("change", next);
}

function focusInput(): void {
    void nextTick(() => inputRef.value?.focus());
}

function setOpen(next: boolean, focus = false): void {
    if (isOpen.value === next) {
        return;
    }
    innerOpen.value = next;
    emit("update:open", next);
    if (next) {
        prepareActive();
        void nextTick(() => {
            void update();
            scrollActive();
            if (focus) {
                inputRef.value?.focus();
            }
        });
        return;
    }
    inputText.value = "";
    activeIndex.value = -1;
    if (focus) {
        focusInput();
    }
}

/** 打开时焦点落在已选项上；没选过就是第一个能选的 */
function prepareActive(): void {
    const options = visibleOptions.value;
    const selected = options.findIndex(
        (option) => !option.disabled && selectedValues.value.includes(option.value)
    );
    const first = options.findIndex((option) => !option.disabled);
    activeIndex.value = selected >= 0 ? selected : first;
}

function scrollActive(): void {
    const list = listRef.value;
    if (!list || activeIndex.value < 0) {
        return;
    }
    const target = list.querySelector<HTMLElement>(`[data-option-index="${activeIndex.value}"]`);
    target?.scrollIntoView({ block: "nearest" });
}

function moveActive(delta: number): void {
    const options = visibleOptions.value;
    if (options.length === 0) {
        return;
    }
    let index = activeIndex.value;
    for (let step = 0; step < options.length; step += 1) {
        index = (index + delta + options.length) % options.length;
        const option = options[index];
        if (!option.disabled) {
            activeIndex.value = index;
            return;
        }
    }
}

function selectOption(option: ComboboxOption): void {
    if (props.disabled || option.disabled) {
        return;
    }
    if (!props.multiple) {
        commit(option.value);
        inputText.value = "";
        setOpen(false, true);
        return;
    }
    const typed = inputText.value.trim() !== "";
    const next = selectedValues.value.includes(option.value)
        ? selectedValues.value.filter((value) => value !== option.value)
        : [...selectedValues.value, option.value];
    commit(next);
    // 打了字搜出来再选：这一次搜索结束了，面板关上；直接点选时面板留着，可以连着选
    if (typed) {
        inputText.value = "";
        setOpen(false, true);
    } else {
        focusInput();
    }
}

function removeValue(value: string): void {
    commit(selectedValues.value.filter((item) => item !== value));
    focusInput();
}

function clear(): void {
    if (props.disabled) {
        return;
    }
    commit(props.multiple ? [] : null);
    inputText.value = "";
    setOpen(false);
    focusInput();
}

function openPanel(): void {
    if (isOpen.value || props.disabled) {
        return;
    }
    setOpen(true);
}

function toggle(): void {
    if (props.disabled) {
        return;
    }
    setOpen(!isOpen.value, true);
}

function onInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    if (!isOpen.value) {
        setOpen(true);
    }
    inputText.value = value;
    emit("input-value-change", value);
    prepareActive();
}

function onInputClick(): void {
    openPanel();
}

function onKeydown(event: KeyboardEvent): void {
    if (props.disabled) {
        return;
    }
    switch (event.key) {
        case "ArrowDown":
            event.preventDefault();
            if (!isOpen.value) {
                setOpen(true);
            } else {
                moveActive(1);
            }
            return;
        case "ArrowUp":
            event.preventDefault();
            if (!isOpen.value) {
                setOpen(true);
            } else {
                moveActive(-1);
            }
            return;
        case "Enter": {
            if (!isOpen.value || activeIndex.value < 0) {
                return;
            }
            const option = visibleOptions.value[activeIndex.value];
            if (option && !option.disabled) {
                event.preventDefault();
                selectOption(option);
            }
            return;
        }
        case "Escape":
            if (isOpen.value) {
                event.preventDefault();
                setOpen(false, true);
            } else if (inputText.value !== "") {
                event.preventDefault();
                inputText.value = "";
            }
            return;
        case "Backspace":
            if (inputText.value === "" && props.multiple && selectedValues.value.length > 0) {
                event.preventDefault();
                const last = selectedValues.value[selectedValues.value.length - 1];
                if (last !== undefined) {
                    removeValue(last);
                }
            }
            return;
        case "Tab":
            if (isOpen.value) {
                setOpen(false);
            }
            return;
        default:
            return;
    }
}

/** 分组渲染时按值找回它在平铺列表里的位置，aria 与高亮才对得上 */
function indexOfOption(value: string): number {
    return visibleOptions.value.findIndex((option) => option.value === value);
}

onClickOutside(rootRef, () => {
    if (isOpen.value) {
        setOpen(false);
    }
});

watch(isOpen, async (openState) => {
    if (!openState) {
        return;
    }
    prepareActive();
    await nextTick();
    void update();
    scrollActive();
});

watch(visibleOptions, () => {
    if (isOpen.value) {
        prepareActive();
    }
});
</script>

<template>
    <div
        ref="rootRef"
        class="ef-combobox"
        :class="rootClass"
        :style="rootStyle"
    >
        <div
            ref="boxRef"
            class="ef-combobox__box"
            :data-variant="variant"
            :data-size="size"
            :data-invalid="invalid ? '' : undefined"
            :data-open="isOpen ? '' : undefined"
            :data-disabled="disabled ? '' : undefined"
            :data-multiple="multiple ? '' : undefined"
        >
            <span
                v-if="multiple && selectedOptions.length > 0"
                class="ef-combobox__chips"
            >
                <span
                    v-for="option in selectedOptions"
                    :key="option.value"
                    class="ef-combobox__chip"
                    :data-disabled="disabled ? '' : undefined"
                >
                    <span class="ef-combobox__chip-label">{{ option.label }}</span>
                    <button
                        type="button"
                        class="ef-combobox__chip-remove"
                        tabindex="-1"
                        :aria-label="removeLabel(option.label)"
                        :disabled="disabled"
                        @mousedown.stop.prevent
                        @click.stop="removeValue(option.value)"
                    >
                        <Close :size="12" />
                    </button>
                </span>
            </span>

            <input
                ref="inputRef"
                v-bind="inputAttrs"
                class="ef-combobox__input"
                type="text"
                role="combobox"
                autocomplete="off"
                :value="displayText"
                :placeholder="multiple && selectedOptions.length > 0 ? undefined : placeholder"
                :disabled="disabled"
                :aria-expanded="isOpen"
                :aria-controls="listId"
                aria-autocomplete="list"
                :aria-activedescendant="activeDescendant"
                :aria-invalid="invalid || undefined"
                :aria-required="required || undefined"
                @input="onInput"
                @click="onInputClick"
                @keydown="onKeydown"
            >

            <StatusDanger
                v-if="invalid"
                class="ef-combobox__invalid"
                :size="iconSize"
                aria-hidden="true"
            />
            <button
                v-if="showClear"
                type="button"
                class="ef-combobox__icon-btn"
                :aria-label="clearLabel"
                :disabled="disabled"
                tabindex="-1"
                @mousedown.prevent
                @click="clear"
            >
                <Close :size="iconSize - 2" />
            </button>
            <button
                type="button"
                class="ef-combobox__icon-btn ef-combobox__toggle"
                :aria-label="toggleLabel"
                :disabled="disabled"
                tabindex="-1"
                :data-open="isOpen ? '' : undefined"
                @mousedown.prevent
                @click="toggle"
            >
                <TriangleRight :size="iconSize - 4" />
            </button>
        </div>

        <input
            v-if="name && !multiple"
            type="hidden"
            :name="name"
            :value="selectedValues[0] ?? ''"
            :disabled="disabled"
        >
        <template v-else-if="name && multiple">
            <input
                v-for="selectedValue in selectedValues"
                :key="selectedValue"
                type="hidden"
                :name="name"
                :value="selectedValue"
                :disabled="disabled"
            >
        </template>

        <Transition
            name="ef-combobox-panel"
            appear
        >
            <div
                v-if="isOpen"
                ref="panelRef"
                class="ef-combobox__panel"
                :data-variant="panelVariant"
                :data-theme="panelVariant === 'strong' ? 'dark' : undefined"
                :style="floatingStyle"
                :inert="isOpen ? undefined : true"
                :aria-hidden="isOpen ? undefined : 'true'"
                @mousedown.prevent
            >
                <div
                    class="ef-combobox__status"
                    aria-live="polite"
                >
                    <template v-if="loading">
                        <EfSpinner
                            size="sm"
                            :label="null"
                        />
                        <span>{{ loadingText }}</span>
                    </template>
                    <template v-else-if="visibleOptions.length === 0">
                        {{ emptyText }}
                    </template>
                </div>

                <div
                    :id="listId"
                    ref="listRef"
                    class="ef-combobox__list"
                    role="listbox"
                    :aria-multiselectable="multiple || undefined"
                    :aria-busy="loading || undefined"
                >
                    <template v-if="grouped">
                        <div
                            v-for="group in visibleGroups"
                            :key="group.label"
                            class="ef-combobox__group"
                            role="group"
                            :aria-label="group.label"
                        >
                            <div class="ef-combobox__group-label">
                                {{ group.label }}
                            </div>
                            <div
                                v-for="option in group.items"
                                :key="option.value"
                                class="ef-combobox__option"
                                role="option"
                                :id="optionId(indexOfOption(option.value))"
                                :aria-selected="selectedValues.includes(option.value)"
                                :aria-disabled="option.disabled || undefined"
                                :data-option-index="indexOfOption(option.value)"
                                :data-panel-variant="panelVariant"
                                :data-active="indexOfOption(option.value) === activeIndex ? '' : undefined"
                                :data-disabled="option.disabled ? '' : undefined"
                                @mousedown.prevent
                                @click="selectOption(option)"
                                @pointerenter="option.disabled ? undefined : (activeIndex = indexOfOption(option.value))"
                            >
                                <span
                                    v-if="multiple"
                                    class="ef-combobox__check"
                                    aria-hidden="true"
                                >
                                    <Check
                                        v-if="selectedValues.includes(option.value)"
                                        :size="10"
                                        stroke-width="4"
                                    />
                                </span>
                                <span class="ef-combobox__option-label">{{ option.label }}</span>
                            </div>
                        </div>
                    </template>
                    <template v-else>
                        <div
                            v-for="option in visibleOptions"
                            :key="option.value"
                            class="ef-combobox__option"
                            role="option"
                            :id="optionId(indexOfOption(option.value))"
                            :aria-selected="selectedValues.includes(option.value)"
                            :aria-disabled="option.disabled || undefined"
                            :data-option-index="indexOfOption(option.value)"
                            :data-panel-variant="panelVariant"
                            :data-active="indexOfOption(option.value) === activeIndex ? '' : undefined"
                            :data-disabled="option.disabled ? '' : undefined"
                            @mousedown.prevent
                            @click="selectOption(option)"
                            @pointerenter="option.disabled ? undefined : (activeIndex = indexOfOption(option.value))"
                        >
                            <span
                                v-if="multiple"
                                class="ef-combobox__check"
                                aria-hidden="true"
                            >
                                <Check
                                    v-if="selectedValues.includes(option.value)"
                                    :size="12"
                                />
                            </span>
                            <span class="ef-combobox__option-label">{{ option.label }}</span>
                        </div>
                    </template>
                </div>
            </div>
        </Transition>
    </div>
</template>

<style scoped>
.ef-combobox {
    position: relative;
    display: flex;
    width: 100%;
    min-width: 0;
    color: var(--ef-ink);
}

.ef-combobox__box {
    position: relative;
    display: flex;
    width: 100%;
    min-width: 0;
    flex-wrap: wrap;
    align-items: center;
    transition: border-color var(--duration-fast) var(--ease-standard);
}

.ef-combobox__box[data-size="sm"] {
    height: 2rem;
    font-size: var(--text-sm);
}

.ef-combobox__box[data-size="md"] {
    height: 2.5rem;
    font-size: var(--text-base);
}

.ef-combobox__box[data-size="lg"] {
    height: 3.5rem;
    font-size: var(--text-lg);
}

/* 多选会换行：三档高度变成最小高度 */
.ef-combobox__box[data-multiple] {
    height: auto;
}

.ef-combobox__box[data-multiple][data-size="sm"] {
    min-height: 2rem;
}

.ef-combobox__box[data-multiple][data-size="md"] {
    min-height: 2.5rem;
}

.ef-combobox__box[data-multiple][data-size="lg"] {
    min-height: 3.5rem;
}

.ef-combobox__box[data-variant="sunken"] {
    border-bottom: 2px solid var(--ef-line-strong);
    background-color: var(--ef-surface-sunken);
}

.ef-combobox__box[data-variant="outline"] {
    border: 1px solid var(--ef-line-strong);
    background-color: var(--ef-surface);
}

.ef-combobox__box::before {
    position: absolute;
    pointer-events: none;
    content: "";
}

.ef-combobox__box[data-variant="sunken"]::before {
    right: 0;
    bottom: -2px;
    left: 0;
    height: 2px;
    background-color: var(--ef-ink);
    transform: scaleX(0);
    transform-origin: left;
    transition: transform var(--duration-fast) var(--ease-standard);
}

.ef-combobox__box[data-variant="sunken"]:focus-within::before,
.ef-combobox__box[data-variant="sunken"][data-open]::before {
    transform: scaleX(1);
    transition-duration: var(--duration-base);
    transition-timing-function: var(--ease-exit);
}

.ef-combobox__box[data-variant="outline"]::before {
    inset: -1px;
    border: 1px solid var(--ef-ink);
    clip-path: inset(0 100% 0 0);
    transition: clip-path var(--duration-fast) var(--ease-standard);
}

.ef-combobox__box[data-variant="outline"]:focus-within::before,
.ef-combobox__box[data-variant="outline"][data-open]::before {
    clip-path: inset(0);
    transition-duration: var(--duration-base);
    transition-timing-function: var(--ease-exit);
}

.ef-combobox__box[data-variant="sunken"]:hover:not(:focus-within):not([data-open]):not([data-disabled]):not([data-invalid]) {
    border-bottom-color: var(--ef-ink-secondary);
}

.ef-combobox__box[data-variant="outline"]:hover:not(:focus-within):not([data-open]):not([data-disabled]):not([data-invalid]) {
    border-color: var(--ef-ink-secondary);
}

.ef-combobox__box[data-invalid] {
    border-color: var(--ef-danger);
}

.ef-combobox__box[data-disabled] {
    color: var(--ef-ink-disabled);
    cursor: not-allowed;
    border-color: var(--ef-line);
}

/* 已选项排成直角小块：它是已经定下来的值，不是会自己变的状态 */
.ef-combobox__chips {
    display: flex;
    min-width: 0;
    max-width: 100%;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px;
    padding: 4px 0 4px 8px;
}

.ef-combobox__chip {
    display: flex;
    min-width: 0;
    max-width: 100%;
    align-items: center;
    height: 1.5rem;
    padding-left: 8px;
    font-size: var(--text-sm);
    color: var(--ef-ink);
    cursor: default;
    background-color: var(--ef-surface-muted);
}

.ef-combobox__box[data-size="sm"] .ef-combobox__chip {
    height: 1.25rem;
    font-size: var(--text-xs);
}

.ef-combobox__box[data-size="lg"] .ef-combobox__chip {
    height: 2rem;
    font-size: var(--text-base);
}

.ef-combobox__chip[data-disabled] {
    color: var(--ef-ink-disabled);
}

.ef-combobox__chip-label {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.ef-combobox__chip-remove {
    display: flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    width: 1.5rem;
    height: 100%;
    aspect-ratio: 1;
    color: var(--ef-ink-secondary);
    cursor: pointer;
    background: transparent;
    border: 0;
    transition:
        color var(--duration-fast) var(--ease-standard),
        background-color var(--duration-fast) var(--ease-standard);
}

.ef-combobox__chip-remove:hover:not(:disabled) {
    color: var(--ef-ink);
    background-color: var(--ef-line);
}

.ef-combobox__chip-remove:disabled {
    color: var(--ef-ink-disabled);
    cursor: not-allowed;
}

.ef-combobox__input {
    min-width: 3rem;
    flex: 1;
    height: 100%;
    padding: 0 4px 0 12px;
    font: inherit;
    color: inherit;
    background: transparent;
    border: 0;
    outline: none;
}

.ef-combobox__box[data-multiple] .ef-combobox__input {
    height: 1.5rem;
    padding-left: 4px;
}

.ef-combobox__box[data-size="sm"][data-multiple] .ef-combobox__input {
    height: 1.25rem;
}

.ef-combobox__box[data-size="lg"][data-multiple] .ef-combobox__input {
    height: 2rem;
}

.ef-combobox__input::placeholder {
    color: var(--ef-ink-tertiary);
}

.ef-combobox__input:disabled {
    cursor: not-allowed;
}

.ef-combobox__input:disabled::placeholder {
    color: var(--ef-ink-disabled);
}

.ef-combobox__invalid {
    flex-shrink: 0;
    margin: 0 4px;
    color: var(--ef-danger);
}

.ef-combobox__box[data-disabled] .ef-combobox__invalid {
    color: var(--ef-ink-disabled);
}

.ef-combobox__icon-btn {
    display: flex;
    flex-shrink: 0;
    align-self: stretch;
    align-items: center;
    justify-content: center;
    width: 1.75rem;
    color: var(--ef-ink-secondary);
    cursor: pointer;
    background: transparent;
    border: 0;
    transition: color var(--duration-fast) var(--ease-standard);
}

.ef-combobox__icon-btn:hover:not(:disabled) {
    color: var(--ef-ink);
}

.ef-combobox__icon-btn:disabled {
    color: var(--ef-ink-disabled);
    cursor: not-allowed;
}

.ef-combobox__toggle {
    width: 2rem;
    padding-right: 4px;
}

.ef-combobox__toggle svg {
    transform: rotate(90deg);
    transition: transform var(--duration-fast) var(--ease-standard);
}

.ef-combobox__toggle[data-open] svg {
    transform: rotate(-90deg);
}

.ef-combobox__box[data-disabled] .ef-combobox__toggle svg {
    color: var(--ef-ink-disabled);
}

/* 面板：和下拉选择、下拉菜单同一份画法 */
.ef-combobox__panel {
    position: absolute;
    z-index: var(--z-overlay);
    min-width: 10rem;
    padding: 4px 0;
    color: var(--ef-ink);
    background-color: var(--ef-surface-raised);
    border: 1px solid var(--ef-line);
    box-shadow: var(--shadow-sm);
    outline: none;
}

.ef-combobox__panel::before {
    position: absolute;
    top: -1px;
    left: -1px;
    z-index: 1;
    width: 50%;
    height: 7px;
    pointer-events: none;
    content: "";
    background-color: var(--ef-action);
    clip-path: polygon(0 0, 100% 0, 100% 3px, 36px 3px, 32px 100%, 28px 3px, 0 3px);
}

.ef-combobox__status {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 12px;
    font-size: var(--text-sm);
    color: var(--ef-ink-secondary);
}

.ef-combobox__status:empty {
    display: none;
}

.ef-combobox__list {
    /* 矮视口 / 贴近屏幕底部时跟着 useFloating 写下的可用高度收 */
    max-height: min(20rem, var(--available-height, 20rem));
    overflow-y: auto;
    overscroll-behavior: contain;
    outline: none;
}

.ef-combobox__group-label {
    padding: 8px 12px 4px;
    font-size: var(--text-xs);
    color: var(--ef-ink-tertiary);
}

/* 选项：移到了哪一项只靠底色表示，焦点一直留在输入框里 */
.ef-combobox__option {
    position: relative;
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: 2.25rem;
    padding: 6px 12px;
    font-size: var(--text-sm);
    color: var(--ef-ink);
    cursor: default;
    user-select: none;
    transition:
        background-color var(--duration-fast) var(--ease-standard),
        color var(--duration-fast) var(--ease-standard);
}

.ef-combobox__option[data-active]:not([aria-selected="true"]) {
    background-color: color-mix(in srgb, var(--ef-ink) 5%, transparent);
}

.ef-combobox__option[aria-selected="true"][data-panel-variant="plain"] {
    font-weight: 500;
    background-color: var(--ef-surface-muted);
}

.ef-combobox__option[aria-selected="true"][data-panel-variant="plain"]::before {
    position: absolute;
    inset-block: 0;
    left: 0;
    width: 3px;
    content: "";
    background-color: var(--ef-ink);
}

.ef-combobox__option[aria-selected="true"][data-panel-variant="strong"] {
    font-weight: 500;
    color: var(--ef-on-action);
    background-color: var(--ef-action);
}

/* 当前项本来就有底色：被移到时再深一档，否则看不出来 */
.ef-combobox__option[data-active][aria-selected="true"] {
    background-color: var(--ef-line);
}

.ef-combobox__option[data-active][aria-selected="true"][data-panel-variant="strong"] {
    background-color: var(--ef-action-pressed);
}

.ef-combobox__option[data-disabled] {
    color: var(--ef-ink-disabled);
    cursor: not-allowed;
}

.ef-combobox__option-label {
    min-width: 0;
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

/* 多选的小方格：16px，画法同复选框——未选是凹陷底 + 2px 描边，已选是反转块 + 对勾 */
.ef-combobox__check {
    display: flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    width: 16px;
    height: 16px;
    color: var(--ef-accent-ink-inverse);
    background-color: var(--ef-surface-sunken);
    border: 2px solid var(--ef-line-strong);
    transition:
        background-color var(--duration-fast) var(--ease-standard),
        border-color var(--duration-fast) var(--ease-standard),
        color var(--duration-fast) var(--ease-standard);
}

/* 对勾出现时从中间弹出来一点，和复选框同一套响应 */
.ef-combobox__check svg {
    animation: ef-combobox-check-in var(--duration-fast) var(--ease-standard);
}

.ef-combobox__option[aria-selected="true"] .ef-combobox__check {
    background-color: var(--ef-surface-inverse);
    border-color: var(--ef-surface-inverse);
}

/* 禁用的那一格：底退回凹陷底，描边和对勾都是灰字色 */
.ef-combobox__option[data-disabled] .ef-combobox__check {
    color: var(--ef-ink-disabled);
    background-color: var(--ef-surface-sunken);
    border-color: var(--ef-ink-disabled);
}

@keyframes ef-combobox-check-in {
    from {
        opacity: 0;
        scale: 0.6;
    }
}

/* 面板进出：从触发器下方 4px 处淡入，收起时原路退回去 */
.ef-combobox-panel-enter-active,
.ef-combobox-panel-leave-active {
    transition:
        opacity var(--duration-fast) var(--ease-standard),
        translate var(--duration-fast) var(--ease-standard);
}

.ef-combobox-panel-enter-from,
.ef-combobox-panel-leave-to {
    opacity: 0;
    translate: 0 calc(var(--motion-shift) * -1);
}

/* 收起过程中不再接指针：它已经不算打开着的面板了 */
.ef-combobox-panel-leave-active {
    pointer-events: none;
}

/* 高对比模式：面板靠边线成形，阴影不画 */
@media (forced-colors: active) {
    .ef-combobox__panel {
        border-color: CanvasText;
        box-shadow: none;
    }
}
</style>
