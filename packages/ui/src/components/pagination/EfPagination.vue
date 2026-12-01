<script setup lang="ts">
import { computed, ref } from "vue";
import { ChevronLeft, ChevronRight } from "../../icons";

/**
 * 分页条。对应 endfield-ui 的 Pagination。
 * @description 浅灰斜纹条，两端是方钮，中间是补零的 01 / 12。
 * 不列一长串数字按钮；要跳页就打开 jump，在页码处直接输入。
 */
const props = withDefaults(defineProps<{
    /** 受控的当前页，从 1 起 */
    page?: number;
    /** 非受控时的初始页，默认 1 */
    defaultPage?: number;
    /** 总页数 */
    pageCount: number;
    /** 页码处换成输入框：回车或失焦跳页，Esc 还原 */
    jump?: boolean;
    /** 条高 48 或 56px */
    size?: "md" | "lg";
    /** 上一页按钮的可访问名称 */
    prevLabel?: string;
    /** 下一页按钮的可访问名称 */
    nextLabel?: string;
    /** 跳页输入框的可访问名称 */
    jumpLabel?: string;
    /** 读屏听到的当前位置 */
    pageLabel?: (page: number, total: number) => string;
    /** 导航地标的名称 */
    label?: string;
}>(), {
    page: undefined,
    defaultPage: 1,
    jump: false,
    size: "md",
    prevLabel: "上一页",
    nextLabel: "下一页",
    jumpLabel: "跳到第几页",
    pageLabel: undefined,
    label: "分页"
});

const emit = defineEmits<{
    "update:page": [page: number];
    change: [page: number];
}>();

const total = computed<number>(() => Math.max(1, Math.floor(props.pageCount)));
const inner = ref<number>(props.defaultPage);

const current = computed<number>(() => {
    const value = props.page ?? inner.value;
    return Math.min(Math.max(value, 1), total.value);
});

/* 至少两位，补零；总页数上百时跟着加宽 */
const digits = computed<number>(() => Math.max(2, String(total.value).length));

/**
 * 把页码补到固定位数。
 * @param value 页码
 * @returns 补零后的字符串
 */
function pad(value: number) {
    return String(value).padStart(digits.value, "0");
}

const defaultPageLabel = (page: number, count: number) => `第 ${page} 页，共 ${count} 页`;
const labelText = computed<string>(() => (props.pageLabel ?? defaultPageLabel)(current.value, total.value));

/**
 * 翻到某一页；越界的值夹回范围内。
 * @param next 目标页码
 */
function go(next: number) {
    const target = Math.min(Math.max(next, 1), total.value);
    if (target === current.value) {
        return;
    }
    if (props.page === undefined) {
        inner.value = target;
    }
    emit("update:page", target);
    emit("change", target);
}

/** 输入到一半的页码：不为 null 时输入框显示它 */
const draft = ref<string | null>(null);
const inputValue = computed<string>(() => draft.value ?? pad(current.value));

/**
 * 提交输入框里的页码；输入不是数字时只还原显示。
 */
function commitDraft() {
    if (draft.value === null) {
        return;
    }
    const typed = Number.parseInt(draft.value, 10);
    draft.value = null;
    if (Number.isFinite(typed)) {
        go(typed);
    }
}

/**
 * 只收数字，长度比页码多一位，允许先输入再夹回范围。
 * @param event 输入事件
 */
function onInput(event: Event) {
    const target = event.target as HTMLInputElement;
    draft.value = target.value.replace(/\D/g, "").slice(0, digits.value + 1);
}

/**
 * 回车提交，Esc 还原。
 * @param event 键盘事件
 */
function onKeydown(event: KeyboardEvent) {
    if (event.key === "Enter") {
        event.preventDefault();
        commitDraft();
    } else if (event.key === "Escape") {
        draft.value = null;
    }
}
</script>

<template>
    <nav
        class="ef-pagination ef-hatch"
        :class="`ef-pagination--${size}`"
        :aria-label="label"
        :data-size="size"
    >
        <button
            type="button"
            class="ef-pagination__step ef-focus-ring"
            :aria-label="prevLabel"
            :disabled="current <= 1"
            @click="go(current - 1)"
        >
            <ChevronLeft />
        </button>

        <div class="ef-pagination__readout">
            <span
                class="ef-pagination__sr"
                aria-live="polite"
            >{{ labelText }}</span>

            <input
                v-if="jump"
                type="text"
                inputmode="numeric"
                autocomplete="off"
                class="ef-pagination__input ef-focus-ring"
                :aria-label="jumpLabel"
                :value="inputValue"
                :style="{ width: `calc(${digits}ch + 0.75rem)` }"
                @input="onInput"
                @keydown="onKeydown"
                @blur="commitDraft"
                @focus="($event.target as HTMLInputElement).select()"
            >
            <span
                v-else
                class="ef-pagination__page"
                aria-hidden="true"
            >{{ pad(current) }}</span>

            <span
                class="ef-pagination__total"
                aria-hidden="true"
            >{{ `/ ${pad(total)}` }}</span>
        </div>

        <button
            type="button"
            class="ef-pagination__step ef-focus-ring"
            :aria-label="nextLabel"
            :disabled="current >= total"
            @click="go(current + 1)"
        >
            <ChevronRight />
        </button>
    </nav>
</template>

<style scoped>
.ef-pagination {
    /* 条自己是一个尺寸容器：页码的字号跟着条的宽度走 */
    container-type: inline-size;
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    padding: 0 0.25rem;
    color: var(--ef-ink);
    background-color: var(--ef-surface-muted);
    gap: 0.5rem;
}

.ef-pagination--md {
    height: 3rem;
}

.ef-pagination--lg {
    height: 3.5rem;
}

/* 高对比模式下条底和斜纹都不画，看不出这是一整条：补一圈线，画在内边距里不占地方 */
@media (forced-colors: active) {
    .ef-pagination {
        outline: 1px solid ButtonText;
        outline-offset: -1px;
    }
}

.ef-pagination__step {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    color: var(--ef-ink-secondary);
    cursor: pointer;
    background-color: var(--ef-surface-raised);
    border: 0;
    border-radius: var(--radius-sm);
    box-shadow: var(--shadow-sm);
    transition: background-color var(--duration-fast) var(--ease-standard),
        color var(--duration-fast) var(--ease-standard),
        transform var(--duration-instant) var(--ease-standard);
}

.ef-pagination--md .ef-pagination__step {
    width: 2.5rem;
    height: 2.5rem;
}

.ef-pagination--lg .ef-pagination__step {
    width: 3rem;
    height: 3rem;
}

.ef-pagination__step :deep(svg) {
    width: 1.25rem;
    height: 1.25rem;
}

.ef-pagination--lg .ef-pagination__step :deep(svg) {
    width: 1.5rem;
    height: 1.5rem;
}

.ef-pagination__step:hover:not(:disabled) {
    color: var(--ef-on-action);
    background-color: var(--ef-action);
}

.ef-pagination__step:active:not(:disabled) {
    background-color: var(--ef-action-pressed);
    transform: scale(0.96);
}

.ef-pagination__step:disabled {
    color: var(--ef-ink-disabled);
    cursor: not-allowed;
    background-color: var(--ef-surface-sunken);
    box-shadow: none;
}

.ef-pagination__step:focus-visible {
    outline: 2px solid var(--ef-focus);
    outline-offset: 2px;
}

@media (forced-colors: active) {
    .ef-pagination__step {
        border: 1px solid ButtonText;
    }

    .ef-pagination__step:disabled {
        border-color: GrayText;
    }
}

.ef-pagination__readout {
    display: flex;
    min-width: 0;
    align-items: center;
    color: var(--ef-ink);
    font-family: var(--font-display);
    font-size: var(--text-base);
    line-height: 1;
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
    gap: 0.5rem;
}

/* 很窄的容器里页码小一档，三位数的页码才放得下；够宽时回到大号 */
@container (min-width: 18rem) {
    .ef-pagination__readout {
        font-size: var(--text-lg);
    }
}

.ef-pagination__page {
    font-weight: 700;
}

.ef-pagination__total {
    color: var(--ef-ink-secondary);
    font-weight: 500;
}

.ef-pagination__input {
    height: 2rem;
    color: var(--ef-ink);
    font-family: inherit;
    font-weight: 700;
    text-align: center;
    background-color: var(--ef-surface-raised);
    border: 0;
    border-bottom: 2px solid var(--ef-line-strong);
    border-radius: 0;
    outline: none;
    transition: border-color var(--duration-fast) var(--ease-standard);
}

.ef-pagination__input:hover:not(:focus) {
    border-bottom-color: var(--ef-ink-secondary);
}

.ef-pagination__input:focus {
    border-bottom-color: var(--ef-ink);
}

.ef-pagination__input:focus-visible {
    outline: 2px solid var(--ef-focus);
    outline-offset: 2px;
}

/* 读屏专用文字 */
.ef-pagination__sr {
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
</style>
