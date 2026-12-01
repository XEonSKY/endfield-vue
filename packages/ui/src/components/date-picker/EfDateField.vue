<script setup lang="ts">
import { computed, nextTick, ref, useAttrs, watch } from "vue";
import { onClickOutside } from "@vueuse/core";
import { CalendarIcon, StatusDanger } from "../../icons";
import { useFloating } from "../../composables/useFloating";
import type { DatePickerSize, DatePickerVariant } from "./types";

/**
 * 日期选择与日期范围共用的那层壳：输入框的外框 + 一个按钮 + 一块气泡面板。
 * @description 内部组件，不对外导出。面板里放月历和底下那一行由两个控件各自给；
 * 这里只管定位、开关、Esc、点外面关闭与焦点归还。
 */
defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<{
    /** 外框里显示的文字；null 时显示 placeholder */
    display?: string | null;
    /** 触发按钮的可访问名称；不传时用外框里的文字 */
    displayLabel?: string;
    placeholder?: string;
    variant?: DatePickerVariant;
    size?: DatePickerSize;
    invalid?: boolean;
    disabled?: boolean;
    required?: boolean;
    /** 面板是否展开 */
    open: boolean;
    /** 面板的可访问名称 */
    panelLabel?: string;
    id?: string;
}>(), {
    display: null,
    displayLabel: undefined,
    placeholder: "选择日期",
    variant: "sunken",
    size: "md",
    invalid: false,
    disabled: false,
    required: false,
    panelLabel: "选择日期",
    id: undefined
});

const emit = defineEmits<{
    "update:open": [open: boolean];
}>();

const attrs = useAttrs();
const rootRef = ref<HTMLElement | null>(null);
const boxRef = ref<HTMLElement | null>(null);
const triggerRef = ref<HTMLButtonElement | null>(null);
const panelRef = ref<HTMLElement | null>(null);

/** 点外面关的：不把焦点抢回触发按钮，使用者可能正点去别处 */
let suppressRestore = false;

const iconSize = computed<number>(() => (props.size === "lg" ? 20 : props.size === "sm" ? 14 : 16));

const { x, y, strategy, update } = useFloating(boxRef, panelRef, {
    placement: "bottom-start",
    offset: 4
});

const floatingStyle = computed(() => ({
    position: strategy.value,
    left: `${x.value}px`,
    top: `${y.value}px`
}));

const buttonAttrs = computed(() => {
    const { class: _class, style: _style, ...rest } = attrs;
    return {
        ...rest,
        id: props.id ?? (rest.id as string | undefined),
        // 调用方传的 aria-label 优先（上游也是让它整个盖掉可见文字）；
        // 没传时，日期范围用 displayLabel 把两端读成一句话，而不是中间的破折号
        "aria-label": (rest["aria-label"] as string | undefined) ?? props.displayLabel
    };
});

function close(restore: boolean): void {
    suppressRestore = !restore;
    emit("update:open", false);
}

function toggle(): void {
    if (props.disabled) {
        return;
    }
    if (props.open) {
        close(true);
        return;
    }
    emit("update:open", true);
}

onClickOutside(rootRef, () => {
    if (props.open) {
        close(false);
    }
});

watch(
    () => props.open,
    async (open) => {
        if (open) {
            await nextTick();
            void update();
            // 焦点落在月历里能被 Tab 停到的那一天：选中的，没选时是今天
            const day = panelRef.value?.querySelector<HTMLElement>('[data-date][tabindex="0"]');
            (day ?? panelRef.value)?.focus();
            return;
        }
        if (!suppressRestore) {
            triggerRef.value?.focus();
        }
        suppressRestore = false;
    }
);
</script>

<template>
    <div
        ref="rootRef"
        class="ef-datefield"
        :class="attrs.class"
        :style="attrs.style as any"
    >
        <div
            ref="boxRef"
            class="ef-datefield__box"
            :data-variant="variant"
            :data-size="size"
            :data-invalid="invalid ? '' : undefined"
            :data-open="open ? '' : undefined"
            :data-disabled="disabled ? '' : undefined"
        >
            <button
                ref="triggerRef"
                v-bind="buttonAttrs"
                type="button"
                class="ef-datefield__trigger ef-focus-ring"
                :disabled="disabled"
                aria-haspopup="dialog"
                :aria-expanded="open"
                :aria-invalid="invalid || undefined"
                :aria-required="required || undefined"
                @click="toggle"
            >
                <span
                    v-if="display !== null"
                    class="ef-datefield__value"
                >{{ display }}</span>
                <span
                    v-else
                    class="ef-datefield__placeholder"
                >{{ placeholder }}</span>
                <StatusDanger
                    v-if="invalid"
                    class="ef-datefield__invalid"
                    :size="iconSize"
                    aria-hidden="true"
                />
                <CalendarIcon
                    class="ef-datefield__icon"
                    :size="iconSize"
                    aria-hidden="true"
                />
            </button>
            <slot name="fields" />
        </div>

        <Transition
            name="ef-datefield-panel"
            appear
        >
            <div
                v-if="open"
                ref="panelRef"
                class="ef-datefield__panel"
                role="dialog"
                :aria-label="panelLabel"
                :style="floatingStyle"
                :inert="open ? undefined : true"
                :aria-hidden="open ? undefined : 'true'"
                tabindex="-1"
                @keydown.esc.stop.prevent="close(true)"
            >
                <slot />
            </div>
        </Transition>
    </div>
</template>

<style scoped>
.ef-datefield {
    position: relative;
    display: flex;
    width: 100%;
    min-width: 0;
    color: var(--ef-ink);
}

.ef-datefield__box {
    position: relative;
    display: flex;
    width: 100%;
    min-width: 0;
    align-items: center;
    transition: border-color var(--duration-fast) var(--ease-standard);
}

.ef-datefield__box[data-size="sm"] {
    height: 2rem;
    font-size: var(--text-sm);
}

.ef-datefield__box[data-size="md"] {
    height: 2.5rem;
    font-size: var(--text-base);
}

.ef-datefield__box[data-size="lg"] {
    height: 3.5rem;
    font-size: var(--text-lg);
}

.ef-datefield__box[data-variant="sunken"] {
    border-bottom: 2px solid var(--ef-line-strong);
    background-color: var(--ef-surface-sunken);
}

.ef-datefield__box[data-variant="outline"] {
    border: 1px solid var(--ef-line-strong);
    background-color: var(--ef-surface);
}

.ef-datefield__box::before {
    position: absolute;
    pointer-events: none;
    content: "";
}

.ef-datefield__box[data-variant="sunken"]::before {
    right: 0;
    bottom: -2px;
    left: 0;
    height: 2px;
    background-color: var(--ef-ink);
    transform: scaleX(0);
    transform-origin: left;
    transition: transform var(--duration-fast) var(--ease-standard);
}

.ef-datefield__box[data-variant="sunken"]:focus-within::before,
.ef-datefield__box[data-variant="sunken"][data-open]::before {
    transform: scaleX(1);
    transition-duration: var(--duration-base);
    transition-timing-function: var(--ease-exit);
}

.ef-datefield__box[data-variant="outline"]::before {
    inset: -1px;
    border: 1px solid var(--ef-ink);
    clip-path: inset(0 100% 0 0);
    transition: clip-path var(--duration-fast) var(--ease-standard);
}

.ef-datefield__box[data-variant="outline"]:focus-within::before,
.ef-datefield__box[data-variant="outline"][data-open]::before {
    clip-path: inset(0);
    transition-duration: var(--duration-base);
    transition-timing-function: var(--ease-exit);
}

.ef-datefield__box[data-variant="sunken"]:hover:not(:focus-within):not([data-open]):not([data-disabled]):not([data-invalid]) {
    border-bottom-color: var(--ef-ink-secondary);
}

.ef-datefield__box[data-variant="outline"]:hover:not(:focus-within):not([data-open]):not([data-disabled]):not([data-invalid]) {
    border-color: var(--ef-ink-secondary);
}

.ef-datefield__box[data-invalid] {
    border-color: var(--ef-danger);
}

.ef-datefield__box[data-disabled] {
    color: var(--ef-ink-disabled);
    cursor: not-allowed;
    border-color: var(--ef-line);
}

.ef-datefield__trigger {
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

.ef-datefield__trigger:focus-visible {
    outline: 2px solid var(--ef-focus);
    outline-offset: -2px;
}

.ef-datefield__trigger:disabled {
    cursor: not-allowed;
}

.ef-datefield__value,
.ef-datefield__placeholder {
    min-width: 0;
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.ef-datefield__value {
    font-family: var(--font-tech);
    font-variant-numeric: tabular-nums;
}

.ef-datefield__placeholder {
    color: var(--ef-ink-tertiary);
}

.ef-datefield__invalid {
    flex-shrink: 0;
    color: var(--ef-danger);
}

.ef-datefield__icon {
    flex-shrink: 0;
    color: var(--ef-ink-secondary);
}

.ef-datefield__box[data-disabled] .ef-datefield__icon,
.ef-datefield__box[data-disabled] .ef-datefield__invalid {
    color: var(--ef-ink-disabled);
}

/* 面板是气泡卡片的那一块：直角、1px 线、顶部半宽的强调条 */
.ef-datefield__panel {
    position: absolute;
    z-index: var(--z-overlay);
    display: flex;
    flex-direction: column;
    gap: 8px;
    /* 矮视口 / 贴近屏幕边缘时跟着 useFloating 写下的可用尺寸收 */
    max-width: var(--available-width, calc(100vw - 16px));
    max-height: var(--available-height, calc(100vh - 16px));
    padding: 8px;
    overflow-y: auto;
    color: var(--ef-ink);
    background-color: var(--ef-surface-raised);
    border: 1px solid var(--ef-line);
    box-shadow: var(--shadow-sm);
    outline: none;
}

.ef-datefield__panel::before {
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

/* 面板进出：从触发器下方 4px 处淡入，收起时原路退回去 */
.ef-datefield-panel-enter-active,
.ef-datefield-panel-leave-active {
    transition:
        opacity var(--duration-fast) var(--ease-standard),
        translate var(--duration-fast) var(--ease-standard);
}

.ef-datefield-panel-enter-from,
.ef-datefield-panel-leave-to {
    opacity: 0;
    translate: 0 calc(var(--motion-shift) * -1);
}

/* 收起过程中不再接指针：它已经不算打开着的面板了 */
.ef-datefield-panel-leave-active {
    pointer-events: none;
}

/* 高对比模式：面板靠边线成形，阴影不画 */
@media (forced-colors: active) {
    .ef-datefield__panel {
        border-color: CanvasText;
        box-shadow: none;
    }
}
</style>
