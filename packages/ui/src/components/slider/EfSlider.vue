<script setup lang="ts">
import { computed, ref, useAttrs } from "vue";
import { useFieldContext, useFieldControl } from "../field/context";
import type { SliderMark, SliderSize, SliderValue } from "./types";

/**
 * 滑块。对应 endfield-ui 的 Slider。
 * @description 在一个范围里拖着选一个数；value 传两个数就是范围滑块。
 * 用 role="slider" 的方块 + Pointer 事件实现，键盘方向键、PageUp / PageDown、
 * Home / End 都能走到。要确切的数时用 EfStepper。
 */
defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<{
    /** 受控值：一个数是单值，两个数是范围 */
    value?: SliderValue;
    /** 非受控时的初始值 */
    defaultValue?: SliderValue;
    /** 下限，默认 0 */
    min?: number;
    /** 上限，默认 100 */
    max?: number;
    /** 一步走多少，默认 1 */
    step?: number;
    /** PageUp / PageDown、Shift + 方向键一次走多少，默认 10 */
    largeStep?: number;
    /** 整个控件占 32 / 40px 高 */
    size?: SliderSize;
    /** 在右侧显示当前值 */
    showValue?: boolean;
    /** 数值怎么写：Intl.NumberFormat 的选项 */
    format?: Intl.NumberFormatOptions;
    /** 轨道下面的刻度。只是标注，不改变步长 */
    marks?: readonly SliderMark[];
    /** 表单字段名：值随表单提交（范围滑块提交两个同名值） */
    name?: string;
    disabled?: boolean;
    /** 范围滑块两个滑块各自的名称，默认"最小值""最大值" */
    thumbLabels?: readonly [string, string];
    /** 两个滑块之间至少隔几步，默认 0 */
    minStepsBetweenValues?: number;
    /** 错误态；放在 EfField 里时跟随它的 error */
    invalid?: boolean;
}>(), {
    value: undefined,
    defaultValue: undefined,
    min: 0,
    max: 100,
    step: 1,
    largeStep: 10,
    size: "md",
    showValue: false,
    format: undefined,
    marks: undefined,
    name: undefined,
    disabled: undefined,
    thumbLabels: () => ["最小值", "最大值"] as const,
    minStepsBetweenValues: 0,
    invalid: undefined
});

const emit = defineEmits<{
    "update:value": [value: SliderValue];
    change: [value: SliderValue];
}>();

const attrs = useAttrs();
const field = useFieldContext();
const controlRef = ref<HTMLElement | null>(null);
const dragging = ref(false);
const activeIndex = ref(0);

const {
    disabled: isDisabled,
    invalid: isInvalid,
    describedBy
} = useFieldControl(() => ({
    disabled: props.disabled,
    invalid: props.invalid,
    "aria-describedby": attrs["aria-describedby"] as string | undefined
}));

const ariaLabel = computed(() => attrs["aria-label"] as string | undefined);
const ariaLabelledBy = computed(() => attrs["aria-labelledby"] as string | undefined);

const isRange = computed(() => Array.isArray(props.value ?? props.defaultValue));

function initialValues(): number[] {
    const source = props.value ?? props.defaultValue;
    if (typeof source === "number") {
        return [source];
    }
    if (Array.isArray(source)) {
        return [source[0], source[1]];
    }
    return [props.min];
}

const inner = ref<number[]>(initialValues());

const current = computed<number[]>(() => {
    const source = props.value;
    if (source === undefined) {
        return inner.value;
    }
    return typeof source === "number" ? [source] : [source[0], source[1]];
});

function decimalsOf(value: number) {
    const text = String(value);
    const dot = text.indexOf(".");
    return dot === -1 ? 0 : text.length - dot - 1;
}

const precision = computed(() => Math.max(
    decimalsOf(props.step),
    decimalsOf(props.min),
    decimalsOf(props.max)
));

function clampValue(raw: number) {
    const clamped = Math.min(Math.max(raw, props.min), props.max);
    const stepped = props.min + Math.round((clamped - props.min) / props.step) * props.step;
    return Number(Math.min(Math.max(stepped, props.min), props.max).toFixed(precision.value));
}

function percent(value: number) {
    if (props.max === props.min) {
        return 0;
    }
    const ratio = ((value - props.min) / (props.max - props.min)) * 100;
    return Math.min(Math.max(ratio, 0), 100);
}

const indicatorStyle = computed(() => {
    const values = current.value.map(percent);
    if (isRange.value) {
        const start = values[0] ?? 0;
        const end = values[1] ?? 100;
        return {
            left: `${start}%`,
            width: `${Math.max(end - start, 0)}%`
        };
    }
    return {
        left: "0%",
        width: `${values[0] ?? 0}%`
    };
});

const formatter = computed(() => new Intl.NumberFormat(undefined, props.format));

const displayValue = computed(() => current.value.map((value) => formatter.value.format(value)).join(" – "));

/** 数值区按最宽的那个值留宽：拖动时轨道不跟着伸缩 */
const valueWidth = computed(() => {
    const format = formatter.value;
    const widest = Math.max(format.format(props.min).length, format.format(props.max).length);
    return `${isRange.value ? widest * 2 + 3 : widest}ch`;
});

function emitValue(next: number[], committed: boolean) {
    const payload: SliderValue = isRange.value
        ? [next[0] ?? props.min, next[1] ?? props.max]
        : next[0] ?? props.min;
    emit("update:value", payload);
    if (committed) {
        emit("change", payload);
    }
}

/**
 * 改一个滑块的值。
 * @param index 0 是单值 / 范围的下限，1 是范围的上限
 * @param raw 指针或键盘给出的原始位置
 * @param committed 是否已经松手（决定发不发 change）
 */
function updateValue(index: number, raw: number, committed: boolean) {
    const next = [...current.value];
    const gap = props.minStepsBetweenValues * props.step;

    if (isRange.value) {
        if (index === 0) {
            const upper = (next[1] ?? props.max) - gap;
            next[0] = clampValue(Math.min(raw, upper));
        } else {
            const lower = (next[0] ?? props.min) + gap;
            next[1] = clampValue(Math.max(raw, lower));
        }
        if ((next[0] ?? 0) > (next[1] ?? 0)) {
            return;
        }
    } else {
        next[0] = clampValue(raw);
    }

    if (next.every((value, position) => value === current.value[position])) {
        return;
    }
    if (props.value === undefined) {
        inner.value = next;
    }
    emitValue(next, committed);
}

function ratioFromClientX(clientX: number) {
    const element = controlRef.value;
    if (!element) {
        return 0;
    }
    const rect = element.getBoundingClientRect();
    return Math.min(Math.max((clientX - rect.left) / rect.width, 0), 1);
}

function valueFromRatio(ratio: number) {
    return props.min + ratio * (props.max - props.min);
}

function nearestIndex(value: number) {
    if (!isRange.value) {
        return 0;
    }
    const first = current.value[0] ?? props.min;
    const second = current.value[1] ?? props.max;
    return Math.abs(first - value) <= Math.abs(second - value) ? 0 : 1;
}

function onPointerDown(event: PointerEvent) {
    if (isDisabled.value || event.button > 0) {
        return;
    }
    const value = valueFromRatio(ratioFromClientX(event.clientX));
    activeIndex.value = nearestIndex(value);
    dragging.value = true;
    try {
        (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    } catch {
        // 指针已经释放（例如触屏取消了手势）时忽略
    }
    updateValue(activeIndex.value, value, false);
    // 拖动的是 div，浏览器不会自动给焦点；补上，松手后可以直接按方向键
    const thumbs = controlRef.value?.querySelectorAll<HTMLElement>(".ef-slider__thumb");
    thumbs?.[activeIndex.value]?.focus();
    event.preventDefault();
}

function onPointerMove(event: PointerEvent) {
    if (!dragging.value) {
        return;
    }
    updateValue(activeIndex.value, valueFromRatio(ratioFromClientX(event.clientX)), false);
}

function endDrag(event: PointerEvent) {
    if (!dragging.value) {
        return;
    }
    dragging.value = false;
    try {
        (event.currentTarget as HTMLElement).releasePointerCapture(event.pointerId);
    } catch {
        // 已经自动释放，不必处理
    }
    emitValue([...current.value], true);
}

function onThumbKeydown(index: number, event: KeyboardEvent) {
    if (isDisabled.value) {
        return;
    }
    const base = current.value[index] ?? props.min;
    const stepSize = event.shiftKey ? props.largeStep : props.step;

    switch (event.key) {
        case "ArrowLeft":
        case "ArrowDown":
            event.preventDefault();
            updateValue(index, base - stepSize, true);
            break;
        case "ArrowRight":
        case "ArrowUp":
            event.preventDefault();
            updateValue(index, base + stepSize, true);
            break;
        case "PageDown":
            event.preventDefault();
            updateValue(index, base - props.largeStep, true);
            break;
        case "PageUp":
            event.preventDefault();
            updateValue(index, base + props.largeStep, true);
            break;
        case "Home":
            event.preventDefault();
            updateValue(index, props.min, true);
            break;
        case "End":
            event.preventDefault();
            updateValue(index, props.max, true);
            break;
        default:
            break;
    }
}

/**
 * 刻度的横坐标。
 * @description 轨道两端各缩进半个滑块（6px）：刻度按同样的算法落位，
 * 才对得上滑块的中心（与上游的 markLeft 一致）。
 */
function markLeft(value: number): string {
    const ratio = Math.min(Math.max(percent(value) / 100, 0), 1);
    return `calc(6px + (100% - 12px) * ${ratio})`;
}

function markClass(mark: SliderMark) {
    return {
        "is-start": mark.value <= props.min,
        "is-end": mark.value >= props.max
    };
}

</script>

<template>
    <div
        class="ef-slider"
        :class="[$attrs.class, { 'is-disabled': isDisabled, 'is-dragging': dragging }]"
        :style="$attrs.style as any"
        :data-size="size"
        :data-invalid="isInvalid ? '' : undefined"
        :role="isRange ? 'group' : undefined"
        :aria-label="isRange ? ariaLabel : undefined"
        :aria-labelledby="isRange ? (ariaLabelledBy ?? (ariaLabel ? undefined : field?.labelId)) : undefined"
    >
        <div class="ef-slider__main">
            <div
                ref="controlRef"
                class="ef-slider__control"
                @pointerdown="onPointerDown"
                @pointermove="onPointerMove"
                @pointerup="endDrag"
                @pointercancel="endDrag"
            >
                <div class="ef-slider__track">
                    <span
                        class="ef-slider__indicator"
                        :style="indicatorStyle"
                        aria-hidden="true"
                    />
                    <div
                        v-for="(value, index) in current"
                        :key="index"
                        class="ef-slider__thumb ef-focus-ring"
                        :class="{ 'is-active': dragging && index === activeIndex }"
                        :style="{ left: `${percent(value)}%` }"
                        role="slider"
                        :tabindex="isDisabled ? -1 : 0"
                        aria-orientation="horizontal"
                        :aria-valuemin="min"
                        :aria-valuemax="max"
                        :aria-valuenow="value"
                        :aria-valuetext="formatter.format(value)"
                        :aria-label="isRange ? thumbLabels[index] : ariaLabel"
                        :aria-labelledby="isRange ? undefined : (ariaLabelledBy ?? (ariaLabel ? undefined : field?.labelId))"
                        :aria-describedby="describedBy"
                        :aria-invalid="isInvalid || undefined"
                        :aria-disabled="isDisabled || undefined"
                        @keydown="onThumbKeydown(index, $event)"
                    />
                </div>
            </div>

            <div
                v-if="marks && marks.length > 0"
                class="ef-slider__marks"
                aria-hidden="true"
            >
                <span
                    v-for="mark in marks"
                    :key="mark.value"
                    class="ef-slider__mark"
                    :class="markClass(mark)"
                    :style="{ left: markLeft(mark.value) }"
                >
                    <span
                        v-if="mark.label !== undefined"
                        class="ef-slider__mark-label"
                    >{{ mark.label }}</span>
                </span>
            </div>
        </div>

        <span
            v-if="showValue"
            class="ef-slider__value"
            :style="{ minWidth: valueWidth }"
        >{{ displayValue }}</span>

        <template v-if="name">
            <input
                v-for="(value, index) in current"
                :key="`hidden-${index}`"
                type="hidden"
                :name="name"
                :value="String(value)"
            >
        </template>
    </div>
</template>

<style scoped>
.ef-slider {
    display: flex;
    width: 100%;
    align-items: flex-start;
    gap: 0.75rem;
    color: var(--ef-ink);
}

.ef-slider__main {
    min-width: 0;
    flex: 1;
}

.ef-slider__control {
    display: flex;
    align-items: center;
    padding: 0 6px;
    touch-action: none;
    user-select: none;
    cursor: pointer;
}

.ef-slider[data-size="sm"] .ef-slider__control {
    height: 2rem;
}

.ef-slider[data-size="md"] .ef-slider__control {
    height: 2.5rem;
}

.ef-slider.is-disabled .ef-slider__control {
    cursor: not-allowed;
}

.ef-slider__track {
    position: relative;
    width: 100%;
    height: 4px;
    background-color: var(--ef-line);
}

.ef-slider__indicator {
    position: absolute;
    top: 0;
    bottom: 0;
    background-color: var(--ef-ink);
    transition:
        left var(--duration-fast) var(--ease-standard),
        width var(--duration-fast) var(--ease-standard);
}

.ef-slider__thumb {
    position: absolute;
    top: 50%;
    width: 12px;
    height: 20px;
    background-color: var(--ef-surface-inverse);
    box-shadow: 0 0 0 2px var(--ef-surface);
    transform: translate(-50%, -50%);
    cursor: grab;
    transition:
        left var(--duration-fast) var(--ease-standard),
        scale var(--duration-instant) var(--ease-standard);
}

/* 按住时滑块收一点：中心不走，位置仍由 left 决定 */
.ef-slider__thumb:active {
    scale: 0.9;
}

/* 触屏的点击区补到 40 × 40px */
.ef-slider__thumb::before {
    content: "";
    position: absolute;
    inset: -10px -14px;
}

/* 按住时正中亮一条强调色细线 */
.ef-slider__thumb::after {
    content: "";
    position: absolute;
    top: 4px;
    bottom: 4px;
    left: 50%;
    width: 2px;
    background-color: var(--ef-accent-ink-inverse);
    transform: translateX(-50%);
    opacity: 0;
    transition: opacity var(--duration-fast) var(--ease-standard);
}

.ef-slider__thumb.is-active::after {
    opacity: 1;
}

/* 拖动中位置必须贴着指针，不能有过渡 */
.ef-slider.is-dragging .ef-slider__indicator,
.ef-slider.is-dragging .ef-slider__thumb {
    transition: none;
}

.ef-slider.is-dragging .ef-slider__thumb {
    cursor: grabbing;
}

.ef-slider.is-disabled .ef-slider__indicator {
    background-color: var(--ef-ink-disabled);
}

.ef-slider.is-disabled .ef-slider__thumb {
    background-color: var(--ef-ink-disabled);
    cursor: not-allowed;
}

.ef-slider__marks {
    position: relative;
    height: 1.5rem;
    font-size: var(--text-xs);
}

.ef-slider__mark {
    position: absolute;
    top: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
    color: var(--ef-ink-secondary);
    white-space: nowrap;
    transform: translateX(-50%);
}

.ef-slider__mark::before {
    content: "";
    width: 1px;
    height: 0.375rem;
    background-color: var(--ef-line-strong);
}

/* 两端的标注朝里排，不伸到控件外面去；短线仍然对着滑块的中心 */
.ef-slider__mark.is-start {
    align-items: flex-start;
    transform: translateX(0);
}

.ef-slider__mark.is-end {
    align-items: flex-end;
    transform: translateX(-100%);
}

.ef-slider__mark-label {
    line-height: 1.2;
}

.ef-slider__value {
    display: flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: flex-end;
    font-family: var(--font-tech);
    font-size: var(--text-sm);
    font-weight: 700;
    font-variant-numeric: tabular-nums;
}

.ef-slider[data-size="sm"] .ef-slider__value {
    height: 2rem;
}

.ef-slider[data-size="md"] .ef-slider__value {
    height: 2.5rem;
}

.ef-slider.is-disabled .ef-slider__value {
    color: var(--ef-ink-disabled);
}

/* 菱形方案：滑块是一个 14px 的菱形，按住时中间亮一个小方块 */
[data-choice="diamond"] .ef-slider__thumb {
    width: 14px;
    height: 14px;
    transform: translate(-50%, -50%) rotate(45deg);
}

[data-choice="diamond"] .ef-slider__thumb::after {
    inset: 4px;
    top: 4px;
    bottom: 4px;
    left: 4px;
    width: auto;
    transform: none;
}

@media (forced-colors: active) {
    .ef-slider__track {
        outline: 1px solid ButtonText;
        outline-offset: -1px;
    }

    .ef-slider__indicator {
        background-color: Highlight;
    }

    .ef-slider__thumb {
        background-color: ButtonText;
    }

    .ef-slider.is-disabled .ef-slider__track {
        outline-color: GrayText;
    }

    .ef-slider.is-disabled .ef-slider__indicator,
    .ef-slider.is-disabled .ef-slider__thumb {
        background-color: GrayText;
    }

    .ef-slider__mark::before {
        background-color: ButtonText;
    }
}
</style>
