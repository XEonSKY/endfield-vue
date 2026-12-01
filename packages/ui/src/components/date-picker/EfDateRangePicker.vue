<script setup lang="ts">
import { computed, ref } from "vue";
import EfCalendar from "../calendar/EfCalendar.vue";
import EfDateField from "./EfDateField.vue";
import type { DatePickerSize, DatePickerVariant, DateRange, WeekStartsOn } from "./types";

/**
 * 日期范围。对应 endfield-ui 的 DateRangePicker。
 * @description 一个字段，点开是一块带月历的面板，点两下选出起止两天。
 * 值是 [起, 止]，两头都包含；结束日选完面板才关。
 */
const props = withDefaults(defineProps<{
    /** 选中的那一段，[起, 止]，受控；没选是 null */
    value?: DateRange | null;
    /** 非受控时的初始值 */
    defaultValue?: DateRange | null;
    /** 没选时显示的提示 */
    placeholder?: string;
    /** 起始日的表单字段名 */
    startName?: string;
    /** 结束日的表单字段名 */
    endName?: string;
    /** 外框的画法，和输入框相同 */
    variant?: DatePickerVariant;
    /** 32 / 40 / 56px 高 */
    size?: DatePickerSize;
    /** 每个日期怎么写。默认 2026.10.09 */
    format?: (date: string) => string;
    /** 错误态：底边线变红，右侧出现菱形图标 */
    invalid?: boolean;
    disabled?: boolean;
    /** 必填：面板里没有"清除" */
    required?: boolean;
    /** 面板是否展开，受控 */
    open?: boolean;
    /** 非受控时的初始展开状态 */
    defaultOpen?: boolean;
    /** 面板的可访问名称 */
    panelLabel?: string;
    /** 面板底下那句提示 */
    hint?: string;
    clearLabel?: string;
    /** 读屏在两端那两天的名称后面听到的词 */
    startLabel?: string;
    endLabel?: string;
    /** 能选的最早一天 */
    min?: string;
    /** 能选的最晚一天 */
    max?: string;
    /** 返回真的日子不可选 */
    isDateDisabled?: (date: string) => boolean;
    /** 一周从哪天开始：1 是星期一，0 是星期日 */
    weekStartsOn?: WeekStartsOn;
    /** 月份标题、星期、读屏名称按它走 */
    locale?: string;
    /** 哪一天算"今天" */
    today?: string;
    id?: string;
}>(), {
    value: undefined,
    defaultValue: null,
    placeholder: "选择起止日期",
    startName: undefined,
    endName: undefined,
    variant: "sunken",
    size: "md",
    format: (date: string) => date.replaceAll("-", "."),
    invalid: false,
    disabled: false,
    required: false,
    open: undefined,
    defaultOpen: false,
    panelLabel: "选择起止日期",
    hint: "先选起始日，再选结束日",
    clearLabel: "清除",
    startLabel: "起始日",
    endLabel: "结束日",
    min: undefined,
    max: undefined,
    isDateDisabled: undefined,
    weekStartsOn: 1,
    locale: "zh-CN",
    today: undefined,
    id: undefined
});

const emit = defineEmits<{
    "update:value": [value: DateRange | null];
    "update:open": [open: boolean];
    change: [value: DateRange | null];
}>();

const innerValue = ref<DateRange | null>(props.defaultValue ?? null);
const currentValue = computed<DateRange | null>(() =>
    props.value !== undefined ? props.value : innerValue.value
);

const innerOpen = ref(props.defaultOpen);
const isOpen = computed<boolean>(() => (props.open !== undefined ? props.open : innerOpen.value));

const display = computed<string | null>(() => {
    const range = currentValue.value;
    if (range === null) {
        return null;
    }
    if (range[0] === range[1]) {
        return props.format(range[0]);
    }
    return `${props.format(range[0])} – ${props.format(range[1])}`;
});

/** 读屏听到的是一句完整的话，不是中间那个破折号 */
const displayLabel = computed<string | undefined>(() => {
    const range = currentValue.value;
    if (range === null || range[0] === range[1]) {
        return undefined;
    }
    return `${props.format(range[0])} 至 ${props.format(range[1])}`;
});

function commit(next: DateRange | null): void {
    innerValue.value = next;
    emit("update:value", next);
    emit("change", next);
}

function setOpen(next: boolean): void {
    if (isOpen.value === next) {
        return;
    }
    innerOpen.value = next;
    emit("update:open", next);
}

function pick(next: DateRange | null): void {
    commit(next);
    setOpen(false);
}

function onCalendar(value: string | DateRange): void {
    if (Array.isArray(value)) {
        pick([value[0], value[1]]);
    }
}
</script>

<template>
    <EfDateField
        :display="display"
        :display-label="displayLabel"
        :placeholder="placeholder"
        :variant="variant"
        :size="size"
        :invalid="invalid"
        :disabled="disabled"
        :required="required"
        :open="isOpen"
        :panel-label="panelLabel"
        :id="id"
        @update:open="setOpen"
    >
        <template #fields>
            <input
                v-if="startName !== undefined"
                type="hidden"
                :name="startName"
                :value="currentValue?.[0] ?? ''"
                :disabled="disabled"
            >
            <input
                v-if="endName !== undefined"
                type="hidden"
                :name="endName"
                :value="currentValue?.[1] ?? ''"
                :disabled="disabled"
            >
        </template>

        <EfCalendar
            range
            :value="currentValue"
            :min="min"
            :max="max"
            :is-date-disabled="isDateDisabled"
            :week-starts-on="weekStartsOn"
            :locale="locale"
            :today="today"
            :start-label="startLabel"
            :end-label="endLabel"
            @update:value="onCalendar"
        />

        <div class="ef-daterange__footer">
            <p class="ef-daterange__hint">
                {{ hint }}
            </p>
            <button
                v-if="!required"
                type="button"
                class="ef-daterange__link ef-focus-ring"
                :disabled="currentValue === null"
                @click="pick(null)"
            >
                {{ clearLabel }}
            </button>
        </div>
    </EfDateField>
</template>

<style scoped>
.ef-daterange__footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding-top: 8px;
    border-top: 1px solid var(--ef-line);
}

.ef-daterange__hint {
    margin: 0;
    padding: 0 8px;
    font-size: var(--text-xs);
    color: var(--ef-ink-secondary);
}

.ef-daterange__link {
    flex-shrink: 0;
    padding: 4px 8px;
    font-size: var(--text-sm);
    font-weight: 500;
    color: var(--ef-ink);
    text-decoration: underline;
    text-underline-offset: 4px;
    cursor: pointer;
    background: transparent;
    border: 0;
    transition: color var(--duration-fast) var(--ease-standard);
}

.ef-daterange__link:hover:not(:disabled) {
    color: var(--ef-ink-secondary);
}

.ef-daterange__link:disabled {
    color: var(--ef-ink-disabled);
    cursor: not-allowed;
    text-decoration: none;
}
</style>
