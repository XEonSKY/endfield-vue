<script setup lang="ts">
import { computed, ref } from "vue";
import { ChevronLeft, ChevronRight } from "../../icons";

/**
 * 胶囊导航器。对应 endfield-ui 的 Navigator。
 * @description 在少量条目间前后切换，并显示当前条目的名称；
 * 方向键也能翻，用 aria-label 说明翻的是什么（"勘探区"）。
 */
const props = withDefaults(defineProps<{
    /** 各条目的名称，按顺序 */
    items: string[];
    /** 受控的当前条目，从 0 起 */
    index?: number;
    /** 非受控时的初始条目，默认 0 */
    defaultIndex?: number;
    /** 首尾相接：到最后一项再往后回到第一项；默认到头时按钮禁用 */
    loop?: boolean;
    /** 40 或 56px 高 */
    size?: "sm" | "md";
    /** 上一项按钮的可访问名称 */
    prevLabel?: string;
    /** 下一项按钮的可访问名称 */
    nextLabel?: string;
    /** 读屏听到的当前位置 */
    positionLabel?: (position: number, count: number) => string;
    /** 分组的名称 */
    label?: string;
}>(), {
    index: undefined,
    defaultIndex: 0,
    loop: false,
    size: "md",
    prevLabel: "上一项",
    nextLabel: "下一项",
    positionLabel: undefined,
    label: undefined
});

const emit = defineEmits<{
    "update:index": [index: number];
    change: [index: number];
}>();

const count = computed<number>(() => props.items.length);
const inner = ref<number>(props.defaultIndex);

const current = computed<number>(() => {
    const value = props.index ?? inner.value;
    return Math.min(Math.max(value, 0), Math.max(count.value - 1, 0));
});

const single = computed<boolean>(() => count.value <= 1);

const defaultPositionLabel = (position: number, total: number) => `第 ${position} 项，共 ${total} 项`;
const positionText = computed<string>(() => (props.positionLabel ?? defaultPositionLabel)(current.value + 1, count.value));

/**
 * 换到某一项。loop 时首尾相接，否则到头就停。
 * @param next 目标位置
 */
function go(next: number) {
    if (count.value === 0) {
        return;
    }
    const target = props.loop
        ? ((next % count.value) + count.value) % count.value
        : Math.min(Math.max(next, 0), count.value - 1);
    if (target === current.value) {
        return;
    }
    if (props.index === undefined) {
        inner.value = target;
    }
    emit("update:index", target);
    emit("change", target);
}

/**
 * 方向键翻项：左右箭头各退进一项。
 * @param event 键盘事件
 */
function onKeydown(event: KeyboardEvent) {
    if (single.value) {
        return;
    }
    if (event.key === "ArrowLeft") {
        event.preventDefault();
        go(current.value - 1);
    } else if (event.key === "ArrowRight") {
        event.preventDefault();
        go(current.value + 1);
    }
}
</script>

<template>
    <div
        class="ef-navigator"
        :class="`ef-navigator--${size}`"
        role="group"
        :aria-label="label"
        :data-size="size"
        @keydown="onKeydown"
    >
        <button
            type="button"
            class="ef-navigator__step ef-focus-ring"
            :aria-label="prevLabel"
            :disabled="single || (!loop && current === 0)"
            @click="go(current - 1)"
        >
            <ChevronLeft />
        </button>

        <div
            class="ef-navigator__readout"
            aria-live="polite"
            aria-atomic="true"
        >
            <span class="ef-navigator__count">
                <span aria-hidden="true">{{ `${count === 0 ? 0 : current + 1}/${count}` }}</span>
                <span class="ef-navigator__sr">{{ positionText }}</span>
            </span>
            <!-- 所有名称叠在同一格里，按最宽的定宽：翻动时两端的按钮不跑位 -->
            <span class="ef-navigator__names">
                <span
                    v-for="(item, position) in items"
                    :key="position"
                    class="ef-navigator__name"
                    :class="{ 'is-current': position === current }"
                    :data-current="position === current ? '' : undefined"
                >{{ item }}</span>
            </span>
        </div>

        <button
            type="button"
            class="ef-navigator__step ef-focus-ring"
            :aria-label="nextLabel"
            :disabled="single || (!loop && current === count - 1)"
            @click="go(current + 1)"
        >
            <ChevronRight />
        </button>
    </div>
</template>

<style scoped>
.ef-navigator {
    display: inline-flex;
    max-width: 100%;
    align-items: center;
    color: var(--ef-ink);
    background-color: var(--ef-surface-muted);
    border-radius: 9999px;
}

.ef-navigator--sm {
    height: 2.5rem;
    padding: 0.25rem;
    font-size: var(--text-sm);
    gap: 0.25rem;
}

.ef-navigator--md {
    height: 3.5rem;
    padding: 0.5rem;
    font-size: var(--text-base);
    gap: 0.5rem;
}

/* 圆钮有意不随主题翻转：白底 + 环境阴影，和轮播、大图层的翻页钮同一套（上游 floating） */
.ef-navigator__step {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    color: var(--color-neutral-900);
    cursor: pointer;
    background-color: var(--color-neutral-50);
    border: 0;
    border-radius: 9999px;
    box-shadow: var(--shadow-sm);
    transition: background-color var(--duration-fast) var(--ease-standard),
        color var(--duration-fast) var(--ease-standard),
        transform var(--duration-instant) var(--ease-standard);
}

.ef-navigator--sm .ef-navigator__step {
    width: 2rem;
    height: 2rem;
}

.ef-navigator--md .ef-navigator__step {
    width: 2.5rem;
    height: 2.5rem;
}

.ef-navigator__step :deep(svg) {
    width: 1rem;
    height: 1rem;
}

.ef-navigator--md .ef-navigator__step :deep(svg) {
    width: 1.25rem;
    height: 1.25rem;
}

.ef-navigator__step:hover:not(:disabled) {
    background-color: var(--color-neutral-200);
}

.ef-navigator__step:active:not(:disabled) {
    background-color: var(--color-neutral-300);
    transform: scale(0.96);
}

.ef-navigator__step:disabled {
    color: var(--color-neutral-400);
    cursor: not-allowed;
    background-color: var(--color-neutral-50);
    box-shadow: var(--shadow-sm);
}

.ef-navigator__step:focus-visible {
    outline: 2px solid var(--ef-focus);
    outline-offset: 2px;
}

.ef-navigator__readout {
    display: flex;
    min-width: 0;
    flex: 1;
    align-items: baseline;
    justify-content: center;
    padding: 0 0.5rem;
    gap: 0.5rem;
}

.ef-navigator__count {
    flex-shrink: 0;
    color: var(--ef-accent-ink);
    font-family: var(--font-tech);
    font-size: var(--text-xs);
    font-weight: 700;
    font-variant-numeric: tabular-nums;
}

.ef-navigator__names {
    display: grid;
    min-width: 0;
}

/* 各名称叠在同一格里，靠透明度和位移换位：翻动时不会把两端的按钮挤走 */
.ef-navigator__name {
    grid-column: 1;
    grid-row: 1;
    overflow: hidden;
    text-align: center;
    text-overflow: ellipsis;
    white-space: nowrap;
    visibility: hidden;
    opacity: 0;
    translate: 0 var(--motion-shift);
    transition: opacity var(--duration-fast) var(--ease-standard),
        translate var(--duration-base) var(--ease-exit),
        visibility var(--duration-fast) var(--ease-standard);
}

.ef-navigator__name.is-current {
    visibility: visible;
    opacity: 1;
    translate: none;
}

/* 读屏专用文字 */
.ef-navigator__sr {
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

/* 高对比模式下胶囊底与白钮的环境阴影都没了：外壳补线，圆钮用按钮系统色重画 */
@media (forced-colors: active) {
    .ef-navigator {
        border: 1px solid CanvasText;
    }

    .ef-navigator__step {
        color: ButtonText;
        background-color: ButtonFace;
        border: 1px solid ButtonText;
        forced-color-adjust: none;
    }

    .ef-navigator__step:disabled {
        color: GrayText;
        border-color: GrayText;
    }

    .ef-navigator__count {
        color: CanvasText;
    }
}
</style>
