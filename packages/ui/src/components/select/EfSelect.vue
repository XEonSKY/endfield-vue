<script setup lang="ts">
import { computed, nextTick, provide, ref, shallowRef, useAttrs, useId, useSlots, watch } from "vue";
import { onClickOutside } from "@vueuse/core";
import { StatusDanger, TriangleRight } from "../../icons";
import { useFloating } from "../../composables/useFloating";
import EfSelectItem from "./EfSelectItem.vue";
import { SELECT_CONTEXT } from "./types";
import type { SelectOption, SelectPanelVariant, SelectSize, SelectVariant } from "./types";

/**
 * 下拉选择。对应 endfield-ui 的 Select。
 * @description 外观同输入框的触发器 + 一个落在它下方的面板；值一律是字符串。
 * 加 multiple 值变成字符串数组；加 searchable 面板顶部多一个筛选框。
 * 面板可以传 items 自动渲染，也可以写 EfSelectItem / EfSelectGroup / EfSelectSeparator。
 */
defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<{
    /** 选项。用子元素自定义面板时也传进来——触发器靠它显示当前项的文字 */
    items?: SelectOption[];
    /** 选中的值，受控 */
    value?: string | string[] | null;
    /** 非受控时的初始值 */
    defaultValue?: string | string[] | null;
    /** 可以选多项：值是数组，选项行首多一个小方格，选了不关面板 */
    multiple?: boolean;
    /** 面板顶部多一个筛选框，边打边筛 */
    searchable?: boolean;
    /** 没选时显示的文字 */
    placeholder?: string;
    /** 筛选框的提示与可访问名称 */
    searchPlaceholder?: string;
    /** 一个都没筛出来时的说明 */
    emptyText?: string;
    /** 表单字段名：选中的值随表单提交 */
    name?: string;
    /** 触发器外框的画法，和输入框相同 */
    variant?: SelectVariant;
    /** 32 / 40 / 56px 高 */
    size?: SelectSize;
    /** 面板的画法：跟随主题，或固定的深色面板 */
    panelVariant?: SelectPanelVariant;
    /** 错误态：底边线变红，右侧出现菱形图标 */
    invalid?: boolean;
    disabled?: boolean;
    required?: boolean;
    /** 面板是否展开，受控 */
    open?: boolean;
    /** 非受控时的初始展开状态 */
    defaultOpen?: boolean;
    id?: string;
}>(), {
    items: () => [],
    value: undefined,
    defaultValue: undefined,
    multiple: false,
    searchable: false,
    placeholder: "请选择",
    searchPlaceholder: "搜索选项",
    emptyText: "没有匹配的选项",
    name: undefined,
    variant: "sunken",
    size: "md",
    panelVariant: "plain",
    invalid: false,
    disabled: false,
    required: false,
    open: undefined,
    defaultOpen: false,
    id: undefined
});

const emit = defineEmits<{
    "update:value": [value: string | string[] | null];
    "update:open": [open: boolean];
    change: [value: string | string[] | null];
}>();

const attrs = useAttrs();
const slots = useSlots();
const hasSlot = computed(() => Boolean(slots.default));

const rootRef = ref<HTMLElement | null>(null);
const boxRef = ref<HTMLElement | null>(null);
const triggerRef = ref<HTMLButtonElement | null>(null);
const panelRef = ref<HTMLElement | null>(null);
const listboxRef = ref<HTMLElement | null>(null);
const searchRef = ref<HTMLInputElement | null>(null);

const listboxId = `${useId()}-listbox`;
const optionId = (value: string): string => `${listboxId}-opt-${encodeURIComponent(value)}`;

/** 子元素（EfSelectItem）登记进来的选项：键盘导航在自定义面板里也要走得通 */
const registry = shallowRef<{ value: string; isDisabled: () => boolean }[]>([]);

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
const singleValue = computed<string>(() => selectedValues.value[0] ?? "");

const query = ref("");
const normalizedQuery = computed(() => query.value.trim().toLowerCase());

/** 面板里实际列出来的选项：开了筛选就只剩匹配的 */
const filteredItems = computed<SelectOption[]>(() => {
    if (!props.searchable || normalizedQuery.value === "") {
        return props.items;
    }
    const keyword = normalizedQuery.value;
    return props.items.filter((option) => option.label.toLowerCase().includes(keyword));
});

/** 键盘导航的依据：自定义面板看登记表，否则看筛过的 items */
const navOptions = computed<SelectOption[]>(() => {
    if (hasSlot.value) {
        return registry.value.map((entry) => ({
            value: entry.value,
            label: entry.value,
            disabled: entry.isDisabled()
        }));
    }
    return filteredItems.value;
});

const activeValue = ref<string | null>(null);
const activeDescendant = computed<string | undefined>(() =>
    activeValue.value !== null ? optionId(activeValue.value) : undefined
);

const innerOpen = ref(props.defaultOpen);
const isOpen = computed<boolean>(() => (props.open !== undefined ? props.open : innerOpen.value));

const iconSize = computed<number>(() => (props.size === "lg" ? 20 : props.size === "sm" ? 14 : 16));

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

/** 给触发按钮的属性：class / style 留给外框，其余（aria-label、data-*）都给按钮 */
const triggerAttrs = computed(() => {
    const { class: _class, style: _style, ...rest } = attrs;
    return { ...rest, id: props.id ?? (rest.id as string | undefined) };
});

function isSelected(value: string): boolean {
    return selectedValues.value.includes(value);
}

function isDisabledValue(value: string): boolean {
    if (hasSlot.value) {
        return registry.value.find((entry) => entry.value === value)?.isDisabled() ?? true;
    }
    return props.items.find((option) => option.value === value)?.disabled ?? true;
}

/** 选项的文字：触发器里要用。自定义面板里登记过的值没有文字，就显示值本身 */
function labelOf(value: string): string {
    return props.items.find((option) => option.value === value)?.label ?? value;
}

const selectedOptions = computed<SelectOption[]>(() =>
    selectedValues.value.map((value) => ({
        value,
        label: labelOf(value),
        disabled: isDisabledValue(value)
    }))
);

const joinedLabel = computed<string>(() =>
    selectedOptions.value.map((option) => option.label).join("、")
);

function register(entry: { value: string; isDisabled: () => boolean }): void {
    registry.value = [...registry.value, entry];
}

function unregister(value: string): void {
    registry.value = registry.value.filter((entry) => entry.value !== value);
}

function commit(next: string | string[] | null): void {
    innerValue.value = next;
    emit("update:value", next);
    emit("change", next);
}

function setOpen(next: boolean, restoreFocus = false): void {
    if (isOpen.value === next) {
        return;
    }
    innerOpen.value = next;
    emit("update:open", next);
    if (!next) {
        query.value = "";
        if (restoreFocus) {
            void nextTick(() => triggerRef.value?.focus());
        }
    }
}

function toggle(): void {
    if (props.disabled) {
        return;
    }
    setOpen(!isOpen.value);
}

function hover(value: string): void {
    if (props.disabled || isDisabledValue(value)) {
        return;
    }
    activeValue.value = value;
}

function select(value: string): void {
    if (props.disabled || isDisabledValue(value)) {
        return;
    }
    if (props.multiple) {
        const next = isSelected(value)
            ? selectedValues.value.filter((item) => item !== value)
            : [...selectedValues.value, value];
        commit(next);
        activeValue.value = value;
        return;
    }
    commit(value);
    setOpen(false, true);
}

function prepareActive(): void {
    const options = navOptions.value;
    const current = options.find(
        (option) => !option.disabled && selectedValues.value.includes(option.value)
    );
    const first = options.find((option) => !option.disabled);
    activeValue.value = current?.value ?? first?.value ?? null;
}

function scrollActive(): void {
    const list = listboxRef.value;
    if (!list || activeValue.value === null) {
        return;
    }
    const target = Array.from(list.querySelectorAll<HTMLElement>("[data-select-value]")).find(
        (element) => element.dataset.selectValue === activeValue.value
    );
    target?.scrollIntoView({ block: "nearest" });
}

function moveActive(delta: number): void {
    const options = navOptions.value;
    if (options.length === 0) {
        return;
    }
    let index = options.findIndex((option) => option.value === activeValue.value);
    for (let step = 0; step < options.length; step += 1) {
        index = (index + delta + options.length) % options.length;
        const option = options[index];
        if (!option.disabled) {
            activeValue.value = option.value;
            return;
        }
    }
}

function activeEdge(last: boolean): void {
    const options = navOptions.value.filter((option) => !option.disabled);
    const option = last ? options[options.length - 1] : options[0];
    if (option) {
        activeValue.value = option.value;
    }
}

/** 按字母跳到以它开头的项：和原生下拉一样，半秒之内连打的算一个词 */
let typed = "";
let typedTimer: ReturnType<typeof setTimeout> | undefined;

function typeahead(event: KeyboardEvent): void {
    if (event.key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey) {
        return;
    }
    typed += event.key.toLowerCase();
    clearTimeout(typedTimer);
    typedTimer = setTimeout(() => {
        typed = "";
    }, 500);
    const options = navOptions.value;
    const from = Math.max(
        options.findIndex((option) => option.value === activeValue.value),
        0
    );
    for (let step = 0; step < options.length; step += 1) {
        const option = options[(from + step) % options.length];
        if (!option.disabled && option.label.toLowerCase().startsWith(typed)) {
            activeValue.value = option.value;
            return;
        }
    }
}

function onTriggerKeydown(event: KeyboardEvent): void {
    if (props.disabled) {
        return;
    }
    if (
        event.key === "ArrowDown" ||
        event.key === "ArrowUp" ||
        event.key === "Enter" ||
        event.key === " "
    ) {
        event.preventDefault();
        if (!isOpen.value) {
            setOpen(true);
        }
        return;
    }
    if (event.key === "Escape" && isOpen.value) {
        event.preventDefault();
        setOpen(false, true);
    }
}

function onPanelKeydown(event: KeyboardEvent): void {
    switch (event.key) {
        case "Escape":
            event.preventDefault();
            setOpen(false, true);
            return;
        case "Tab":
            setOpen(false);
            return;
        case "ArrowDown":
            event.preventDefault();
            moveActive(1);
            return;
        case "ArrowUp":
            event.preventDefault();
            moveActive(-1);
            return;
        case "Home":
        case "End": {
            // 筛选框里的 Home / End 是移动光标，不是跳到第一项 / 最后一项
            if (event.target !== listboxRef.value) {
                return;
            }
            event.preventDefault();
            activeEdge(event.key === "End");
            return;
        }
        case "Enter":
            event.preventDefault();
            if (activeValue.value !== null) {
                select(activeValue.value);
            }
            return;
        default:
            if (!props.searchable) {
                typeahead(event);
            }
    }
}

function onSearchInput(event: Event): void {
    query.value = (event.target as HTMLInputElement).value;
    if (!isOpen.value) {
        setOpen(true);
    }
    prepareActive();
}

provide(SELECT_CONTEXT, {
    multiple: computed(() => props.multiple),
    panelVariant: computed(() => props.panelVariant),
    activeValue,
    optionId,
    isSelected,
    select,
    hover,
    register,
    unregister
});

onClickOutside(rootRef, () => {
    if (isOpen.value) {
        setOpen(false);
    }
});

watch(isOpen, async (open) => {
    if (!open) {
        activeValue.value = null;
        return;
    }
    prepareActive();
    await nextTick();
    void update();
    if (props.searchable) {
        searchRef.value?.focus();
    } else {
        listboxRef.value?.focus();
    }
    scrollActive();
});

watch(activeValue, () => {
    void nextTick(scrollActive);
});

watch(normalizedQuery, () => {
    if (isOpen.value) {
        prepareActive();
    }
});
</script>

<template>
    <div
        ref="rootRef"
        class="ef-select"
        :class="attrs.class"
        :style="attrs.style as any"
    >
        <div
            ref="boxRef"
            class="ef-select__box"
            :data-variant="variant"
            :data-size="size"
            :data-invalid="invalid ? '' : undefined"
            :data-open="isOpen ? '' : undefined"
            :data-disabled="disabled ? '' : undefined"
        >
            <button
                ref="triggerRef"
                v-bind="triggerAttrs"
                type="button"
                class="ef-select__trigger ef-focus-ring"
                :disabled="disabled"
                role="combobox"
                aria-haspopup="listbox"
                :aria-expanded="isOpen"
                :aria-controls="listboxId"
                :aria-invalid="invalid || undefined"
                :aria-required="required || undefined"
                @click="toggle"
                @keydown="onTriggerKeydown"
            >
                <span
                    class="ef-select__value"
                    :class="{ 'is-placeholder': selectedOptions.length === 0 }"
                >
                    <slot
                        name="value"
                        :selected="selectedOptions"
                    >
                        <template v-if="multiple && selectedOptions.length > 0">
                            <span class="ef-select__value-text">{{ joinedLabel }}</span>
                            <span
                                v-if="selectedOptions.length > 1"
                                class="ef-select__count"
                            >{{ selectedOptions.length }} 项</span>
                        </template>
                        <span
                            v-else-if="selectedOptions.length > 0"
                            class="ef-select__value-text"
                        >{{ selectedOptions[0]?.label }}</span>
                        <span
                            v-else
                            class="ef-select__value-text"
                        >{{ placeholder }}</span>
                    </slot>
                </span>
                <StatusDanger
                    v-if="invalid"
                    class="ef-select__invalid"
                    :size="iconSize"
                    aria-hidden="true"
                />
                <TriangleRight
                    class="ef-select__arrow"
                    :size="iconSize - 4"
                    aria-hidden="true"
                />
            </button>
        </div>

        <input
            v-if="name && !multiple"
            type="hidden"
            :name="name"
            :value="singleValue"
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
            name="ef-select-panel"
            appear
        >
            <div
                v-if="isOpen"
                ref="panelRef"
                class="ef-select__panel"
                :data-variant="panelVariant"
                :data-theme="panelVariant === 'strong' ? 'dark' : undefined"
                :style="floatingStyle"
                :inert="isOpen ? undefined : true"
                :aria-hidden="isOpen ? undefined : 'true'"
                @keydown="onPanelKeydown"
            >
                <div
                    v-if="searchable"
                    class="ef-select__search"
                >
                    <input
                        ref="searchRef"
                        class="ef-select__search-input"
                        type="text"
                        autocomplete="off"
                        :value="query"
                        :placeholder="searchPlaceholder"
                        :aria-label="searchPlaceholder"
                        @input="onSearchInput"
                    >
                </div>
                <div
                    :id="listboxId"
                    ref="listboxRef"
                    class="ef-select__list"
                    role="listbox"
                    :aria-multiselectable="multiple || undefined"
                    :aria-activedescendant="activeDescendant"
                    tabindex="-1"
                    @mousedown.prevent
                >
                    <slot v-if="hasSlot" />
                    <template v-else>
                        <EfSelectItem
                            v-for="option in filteredItems"
                            :key="option.value"
                            :value="option.value"
                            :disabled="option.disabled"
                        >
                            {{ option.label }}
                        </EfSelectItem>
                        <div
                            v-if="filteredItems.length === 0"
                            class="ef-select__empty"
                        >
                            {{ emptyText }}
                        </div>
                    </template>
                </div>
            </div>
        </Transition>
    </div>
</template>

<style scoped>
.ef-select {
    position: relative;
    display: flex;
    width: 100%;
    min-width: 0;
    color: var(--ef-ink);
}

.ef-select__box {
    position: relative;
    display: flex;
    width: 100%;
    min-width: 0;
    align-items: center;
    transition: border-color var(--duration-fast) var(--ease-standard);
}

.ef-select__box[data-size="sm"] {
    height: 2rem;
    font-size: var(--text-sm);
}

.ef-select__box[data-size="md"] {
    height: 2.5rem;
    font-size: var(--text-base);
}

.ef-select__box[data-size="lg"] {
    height: 3.5rem;
    font-size: var(--text-lg);
}

.ef-select__box[data-variant="sunken"] {
    border-bottom: 2px solid var(--ef-line-strong);
    background-color: var(--ef-surface-sunken);
}

.ef-select__box[data-variant="outline"] {
    border: 1px solid var(--ef-line-strong);
    background-color: var(--ef-surface);
}

/* 聚焦 / 展开的墨线，和输入框同一套写法 */
.ef-select__box::before {
    position: absolute;
    pointer-events: none;
    content: "";
}

.ef-select__box[data-variant="sunken"]::before {
    right: 0;
    bottom: -2px;
    left: 0;
    height: 2px;
    background-color: var(--ef-ink);
    transform: scaleX(0);
    transform-origin: left;
    transition: transform var(--duration-fast) var(--ease-standard);
}

.ef-select__box[data-variant="sunken"]:focus-within::before,
.ef-select__box[data-variant="sunken"][data-open]::before {
    transform: scaleX(1);
    transition-duration: var(--duration-base);
    transition-timing-function: var(--ease-exit);
}

.ef-select__box[data-variant="outline"]::before {
    inset: -1px;
    border: 1px solid var(--ef-ink);
    clip-path: inset(0 100% 0 0);
    transition: clip-path var(--duration-fast) var(--ease-standard);
}

.ef-select__box[data-variant="outline"]:focus-within::before,
.ef-select__box[data-variant="outline"][data-open]::before {
    clip-path: inset(0);
    transition-duration: var(--duration-base);
    transition-timing-function: var(--ease-exit);
}

.ef-select__box[data-variant="sunken"]:hover:not(:focus-within):not([data-open]):not([data-disabled]):not([data-invalid]) {
    border-bottom-color: var(--ef-ink-secondary);
}

.ef-select__box[data-variant="outline"]:hover:not(:focus-within):not([data-open]):not([data-disabled]):not([data-invalid]) {
    border-color: var(--ef-ink-secondary);
}

.ef-select__box[data-invalid] {
    border-color: var(--ef-danger);
}

.ef-select__box[data-disabled] {
    color: var(--ef-ink-disabled);
    cursor: not-allowed;
    border-color: var(--ef-line);
}

.ef-select__trigger {
    display: flex;
    flex: 1;
    min-width: 0;
    align-items: center;
    gap: 8px;
    height: 100%;
    padding: 0 12px;
    font: inherit;
    color: inherit;
    text-align: left;
    cursor: pointer;
    background: transparent;
    border: 0;
}

/* 焦点环画在按钮里面：外框才是"控件"的形状 */
.ef-select__trigger:focus-visible {
    outline: 2px solid var(--ef-focus);
    outline-offset: -2px;
}

.ef-select__trigger:disabled {
    cursor: not-allowed;
}

.ef-select__value {
    display: flex;
    min-width: 0;
    flex: 1;
    align-items: center;
    gap: 8px;
}

.ef-select__value.is-placeholder {
    color: var(--ef-ink-tertiary);
}

.ef-select__value-text {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

/* 名字放不下会被截断，计数不会：至少知道一共选了几项 */
.ef-select__count {
    flex-shrink: 0;
    font-family: var(--font-tech);
    font-size: var(--text-xs);
    color: var(--ef-ink-secondary);
    font-variant-numeric: tabular-nums;
}

.ef-select__invalid {
    flex-shrink: 0;
    color: var(--ef-danger);
}

.ef-select__box[data-disabled] .ef-select__invalid {
    color: var(--ef-ink-disabled);
}

.ef-select__arrow {
    flex-shrink: 0;
    color: var(--ef-ink-secondary);
    transform: rotate(90deg);
    transition: transform var(--duration-fast) var(--ease-standard);
}

.ef-select__box[data-open] .ef-select__arrow {
    transform: rotate(-90deg);
}

.ef-select__box[data-disabled] .ef-select__arrow {
    color: var(--ef-ink-disabled);
}

/* 面板：直角、1px 线、环境阴影；顶部一条半宽的行动色细条 */
.ef-select__panel {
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

.ef-select__panel::before {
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

.ef-select__list {
    /* 矮视口 / 贴近屏幕底部时跟着 useFloating 写下的可用高度收 */
    max-height: min(20rem, var(--available-height, 20rem));
    overflow-y: auto;
    overscroll-behavior: contain;
    outline: none;
}

.ef-select__search {
    padding: 4px 8px 8px;
}

.ef-select__search-input {
    width: 100%;
    height: 2rem;
    padding: 0 8px;
    font: inherit;
    font-size: var(--text-sm);
    color: var(--ef-ink);
    background-color: var(--ef-surface-sunken);
    border: 0;
    border-bottom: 1px solid var(--ef-line-strong);
    outline: none;
    transition: border-color var(--duration-fast) var(--ease-standard);
}

.ef-select__search-input:focus {
    border-bottom-color: var(--ef-ink);
}

.ef-select__search-input::placeholder {
    color: var(--ef-ink-tertiary);
}

.ef-select__empty {
    padding: 8px 12px;
    font-size: var(--text-sm);
    color: var(--ef-ink-secondary);
}

/* 面板进出：从触发器下方 4px 处淡入，收起时原路退回去 */
.ef-select-panel-enter-active,
.ef-select-panel-leave-active {
    transition:
        opacity var(--duration-fast) var(--ease-standard),
        translate var(--duration-fast) var(--ease-standard);
}

.ef-select-panel-enter-from,
.ef-select-panel-leave-to {
    opacity: 0;
    translate: 0 calc(var(--motion-shift) * -1);
}

/* 收起过程中不再接指针：它已经不算打开着的面板了 */
.ef-select-panel-leave-active {
    pointer-events: none;
}

/* 高对比模式：面板靠边线成形，阴影不画 */
@media (forced-colors: active) {
    .ef-select__panel {
        border-color: CanvasText;
        box-shadow: none;
    }
}
</style>
