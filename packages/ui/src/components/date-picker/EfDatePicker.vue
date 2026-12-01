<script setup lang="ts">
import { computed, ref } from "vue";
import { clampDate, today as localToday } from "../calendar/date";
import EfCalendar from "../calendar/EfCalendar.vue";
import EfDateField from "./EfDateField.vue";
import type { DatePickerSize, DatePickerVariant, WeekStartsOn } from "./types";

/**
 * 日期选择。对应 endfield-ui 的 DatePicker。
 * @description 一个字段，点开是一块带月历的面板；值是 YYYY-MM-DD 的字符串。
 * 触发器是按钮，不能打字——生日这类离今天很远、使用者又记得住的日期，
 * 直接用原生 <input type="date">。选一段用 DateRangePicker。
 */
const props = withDefaults(defineProps<{
    /** 选中的那一天，YYYY-MM-DD，受控；没选是 null */
    value?: string | null;
    /** 非受控时的初始值 */
    defaultValue?: string | null;
    /** 没选时显示的提示 */
    placeholder?: string;
    /** 表单字段名：选中的值随表单提交 */
    name?: string;
    /** 外框的画法，和输入框相同 */
    variant?: DatePickerVariant;
    /** 32 / 40 / 56px 高 */
    size?: DatePickerSize;
    /** 日期怎么写。默认 2026.10.09 */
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
    todayLabel?: string;
    clearLabel?: string;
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
    placeholder: "选择日期",
    name: undefined,
    variant: "sunken",
    size: "md",
    format: (date: string) => date.replaceAll("-", "."),
    invalid: false,
    disabled: false,
    required: false,
    open: undefined,
    defaultOpen: false,
    panelLabel: "选择日期",
    todayLabel: "今天",
    clearLabel: "清除",
    min: undefined,
    max: undefined,
    isDateDisabled: undefined,
    weekStartsOn: 1,
    locale: "zh-CN",
    today: undefined,
    id: undefined
});

const emit = defineEmits<{
    "update:value": [value: string | null];
    "update:open": [open: boolean];
    change: [value: string | null];
}>();

const innerValue = ref<string | null>(props.defaultValue ?? null);
const currentValue = computed<string | null>(() =>
    props.value !== undefined ? props.value : innerValue.value
);

const innerOpen = ref(props.defaultOpen);
const isOpen = computed<boolean>(() => (props.open !== undefined ? props.open : innerOpen.value));

/** 今天只在第一次渲染时问本地时间：跨过零点时不要让画面自己跳 */
const frozenToday = localToday();
const todayDate = computed<string>(() => props.today ?? frozenToday);

const todayUnavailable = computed<boolean>(() => {
    const date = todayDate.value;
    return clampDate(date, props.min, props.max) !== date || (props.isDateDisabled?.(date) ?? false);
});

const display = computed<string | null>(() =>
    currentValue.value === null ? null : props.format(currentValue.value)
);

function commit(next: string | null): void {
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

/** 选了就关：值在选中的那一刻就变了，不等面板收起来 */
function pick(next: string | null): void {
    commit(next);
    setOpen(false);
}

function onCalendar(value: string | [string, string]): void {
    if (typeof value === "string") {
        pick(value);
    }
}
</script>

<template>
    <EfDateField
        :display="display"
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
                v-if="name !== undefined"
                type="hidden"
                :name="name"
                :value="currentValue ?? ''"
                :disabled="disabled"
            >
        </template>

        <EfCalendar
            :value="currentValue"
            :min="min"
            :max="max"
            :is-date-disabled="isDateDisabled"
            :week-starts-on="weekStartsOn"
            :locale="locale"
            :today="today"
            @update:value="onCalendar"
        />

        <div class="ef-datepicker__footer">
            <button
                type="button"
                class="ef-datepicker__link ef-focus-ring"
                :disabled="todayUnavailable"
                @click="pick(todayDate)"
            >
                {{ todayLabel }}
            </button>
            <button
                v-if="!required"
                type="button"
                class="ef-datepicker__link ef-focus-ring"
                :disabled="currentValue === null"
                @click="pick(null)"
            >
                {{ clearLabel }}
            </button>
        </div>
    </EfDateField>
</template>

<style scoped>
.ef-datepicker__footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding-top: 8px;
    border-top: 1px solid var(--ef-line);
}

.ef-datepicker__link {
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

.ef-datepicker__link:hover:not(:disabled) {
    color: var(--ef-ink-secondary);
}

.ef-datepicker__link:disabled {
    color: var(--ef-ink-disabled);
    cursor: not-allowed;
    text-decoration: none;
}
</style>
