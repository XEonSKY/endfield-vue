<script setup lang="ts">
import { computed, getCurrentInstance, inject } from "vue";
import EfSparkline from "../sparkline/EfSparkline.vue";
import {
    DATA_ROW_LAYOUT,
    type DataRowLayout,
    type DataRowTone
} from "./context";

defineOptions({ name: "EfDataRow" });

/**
 * 数据行带里的一行。对应 endfield-ui 的 DataRow。
 * @description 行是局部暗色主题：名称、走势、当前值、参考值由同一组子网格列对齐。
 * 当前值按 tone 着色，正负号由使用方连同数值一起传，不只靠颜色。
 */
const props = withDefaults(defineProps<{
    /** 这一行的名称 */
    name?: string;
    /** name 的别名，方便直接写 label */
    label?: string;
    /** 左缘的类目色条，传 CSS 颜色值，通常用令牌变量 */
    categoryColor?: string;
    /** 收藏：实心黄圆；未收藏是空心圆环 */
    favorite?: boolean;
    /** 收藏按钮的可访问名称 */
    favoriteLabel?: string;
    /** 走势：一串数值，画成行内的小型面积图 */
    series?: readonly number[];
    /** 当前值 */
    value?: string;
    /** 当前值的含义：neutral | info 产出 | accent 消耗 | danger 异常 */
    tone?: DataRowTone;
    /** 参考值（理论值、上限） */
    reference?: string;
}>(), {
    name: undefined,
    label: undefined,
    categoryColor: undefined,
    favorite: undefined,
    favoriteLabel: "收藏",
    series: undefined,
    value: undefined,
    tone: "neutral",
    reference: undefined
});

const emit = defineEmits<{
    "update:favorite": [favorite: boolean];
    "favorite-change": [favorite: boolean];
}>();

const layout = inject(DATA_ROW_LAYOUT, computed<DataRowLayout>(() => ({ trend: false, reference: false })));
const instance = getCurrentInstance();

/** 只有绑了收藏监听器才做切换按钮，只传 favorite 是静态标记 */
const canToggle = computed(() => Boolean(
    instance?.vnode.props?.["onUpdate:favorite"] || instance?.vnode.props?.onFavoriteChange
));
const hasFavorite = computed(() => props.favorite !== undefined || canToggle.value);
const displayName = computed(() => props.name ?? props.label ?? "");

const toneClass = computed(() => `ef-data-row__value--${props.tone}`);

function toggleFavorite() {
    if (!canToggle.value) {
        return;
    }
    const next = !props.favorite;
    emit("update:favorite", next);
    emit("favorite-change", next);
}

const rootStyle = computed(() => (props.categoryColor
    ? { "--data-row-category": props.categoryColor }
    : undefined));
</script>

<template>
    <div
        class="ef-data-row"
        role="row"
        data-theme="dark"
        :data-tone="tone"
        :data-favorite="favorite ? '' : undefined"
        :style="rootStyle"
    >
        <span
            v-if="categoryColor"
            class="ef-data-row__category"
            aria-hidden="true"
        />

        <div
            class="ef-data-row__name"
            role="rowheader"
        >
            <button
                v-if="hasFavorite && canToggle"
                type="button"
                class="ef-data-row__favorite ef-focus-ring"
                :aria-label="favoriteLabel"
                :aria-pressed="Boolean(favorite)"
                @click="toggleFavorite"
            >
                <span
                    class="ef-data-row__dot"
                    :class="{ 'is-on': favorite }"
                />
            </button>
            <span
                v-else-if="hasFavorite"
                class="ef-data-row__dot"
                :class="{ 'is-on': favorite }"
                aria-hidden="true"
            />
            <span class="ef-data-row__name-text">
                <slot name="name">{{ displayName }}</slot>
                <span
                    v-if="favorite && !canToggle"
                    class="ef-data-row__sr"
                >（已收藏）</span>
            </span>
        </div>

        <div
            v-if="layout.trend"
            class="ef-data-row__trend"
            role="cell"
        >
            <EfSparkline
                v-if="series && series.length > 1"
                :data="series"
                :tone="tone === 'danger' ? 'danger' : 'info'"
                class="ef-data-row__sparkline"
            />
        </div>

        <div
            class="ef-data-row__value"
            :class="toneClass"
            role="cell"
        >
            <slot name="value">
                {{ value }}
            </slot>
        </div>

        <div
            v-if="layout.reference"
            class="ef-data-row__reference"
            role="cell"
        >
            <slot name="reference">
                {{ reference }}
            </slot>
        </div>
    </div>
</template>

<style scoped>
.ef-data-row {
    position: relative;
    display: grid;
    grid-column: 1 / -1;
    grid-template-columns: subgrid;
    align-items: center;
    column-gap: 1rem;
    min-height: 2.75rem;
    padding-right: 0.75rem;
    padding-left: 1rem;
    color: var(--ef-ink);
    background-color: var(--ef-surface);
    border: 1px solid var(--ef-line);
}

.ef-data-row__category {
    position: absolute;
    top: 0;
    bottom: 0;
    left: 0;
    width: 0.25rem;
    background-color: var(--data-row-category, transparent);
}

.ef-data-row__name {
    display: flex;
    min-width: 0;
    align-items: center;
    gap: 0.625rem;
}

.ef-data-row__name-text {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.ef-data-row__dot {
    display: block;
    width: 1rem;
    height: 1rem;
    flex-shrink: 0;
    border: 2px solid var(--ef-ink-tertiary);
    border-radius: 999px;
    transition:
        background-color var(--duration-fast) var(--ease-standard),
        border-color var(--duration-fast) var(--ease-standard);
}

.ef-data-row__dot.is-on {
    background-color: var(--ef-action);
    border-color: transparent;
}

.ef-data-row__favorite {
    position: relative;
    display: inline-flex;
    padding: 0;
    cursor: pointer;
    background: transparent;
    border: 0;
    border-radius: 999px;
    transition: transform calc(var(--duration-instant) * 2) var(--ease-standard);
}

.ef-data-row__favorite:active {
    transform: scale(0.9);
}

@media (hover: hover) {
    .ef-data-row__favorite:hover .ef-data-row__dot:not(.is-on) {
        border-color: var(--ef-ink);
    }
}

/* 16px 的圆用伪元素把点击区补到 36px */
.ef-data-row__favorite::after {
    position: absolute;
    inset: -0.625rem;
    content: "";
}

.ef-data-row__favorite.ef-focus-ring:focus-visible {
    outline-offset: 4px;
}

.ef-data-row__trend {
    display: none;
    height: 2rem;
}

.ef-data-row__sparkline {
    height: 100%;
}

.ef-data-row__value {
    font-family: var(--font-tech);
    font-weight: 700;
    text-align: right;
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
}

.ef-data-row__value--neutral {
    color: var(--ef-ink);
}

.ef-data-row__value--info {
    color: var(--ef-info);
}

.ef-data-row__value--accent {
    color: var(--ef-accent-ink);
}

.ef-data-row__value--danger {
    color: var(--ef-danger);
}

.ef-data-row__reference {
    display: none;
    color: var(--ef-ink-secondary);
    font-family: var(--font-tech);
    text-align: right;
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
}

@container (min-width: 24rem) {
    .ef-data-row__reference {
        display: block;
    }
}

@container (min-width: 32rem) {
    .ef-data-row__trend {
        display: block;
    }
}

/* 高对比模式下实心的圆是底色画的，会不见：改用系统的"选中"色 */
@media (forced-colors: active) {
    .ef-data-row__dot.is-on {
        background-color: Highlight;
    }
}

/* 读屏专用 */
.ef-data-row__sr {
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
