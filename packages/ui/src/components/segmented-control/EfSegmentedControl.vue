<script setup lang="ts">
import { computed, nextTick, onMounted, provide, reactive, ref, useAttrs, useId, watch } from "vue";
import { useResizeObserver } from "@vueuse/core";
import { useFieldContext, useFieldControl } from "../field/context";
import { SEGMENTED_CONTEXT, type SegmentedContext, type SegmentedControlSize, type SegmentedControlVariant } from "./types";

/**
 * 分段选择。对应 endfield-ui 的 SegmentedControl。
 * @description 两到五个值里选一个，选项并排摆在一条轨道里；语义是原生单选组，
 * 方向键换值、Tab 只停一次。选中的墨块由轨道上单独的一层画，换段时滑过去。
 * 里面只放 EfSegment；标签用 EfField 包住，或者自己传 aria-label。
 */
defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<{
    /** 受控的当前值 */
    value?: string;
    /** 非受控时的初始值 */
    defaultValue?: string;
    /** 表单字段名：选中的值会随表单提交，缺省自动生成 */
    name?: string;
    /** 32 / 40 / 56px 高 */
    size?: SegmentedControlSize;
    /** sunken 凹陷轨道（默认），或 outline 四边描边 */
    variant?: SegmentedControlVariant;
    disabled?: boolean;
    required?: boolean;
    /** 错误态；放在 EfField 里时跟随它的 error */
    invalid?: boolean;
}>(), {
    value: undefined,
    defaultValue: undefined,
    name: undefined,
    size: "md",
    variant: "sunken",
    disabled: undefined,
    required: undefined,
    invalid: undefined
});

const emit = defineEmits<{
    "update:value": [value: string];
    change: [value: string];
}>();

const attrs = useAttrs();
const field = useFieldContext();
const autoName = useId();
const trackRef = ref<HTMLElement | null>(null);

const {
    disabled: isDisabled,
    required: isRequired,
    invalid: isInvalid,
    describedBy
} = useFieldControl(() => ({
    disabled: props.disabled,
    required: props.required,
    invalid: props.invalid,
    "aria-describedby": attrs["aria-describedby"] as string | undefined
}));

const inner = ref(props.defaultValue);
const current = computed<string | undefined>(() => props.value ?? inner.value);
const groupName = computed(() => props.name ?? autoName);

/**
 * 轨道的可访问名称：调用方显式给的优先；
 * 字段是 fieldset 时名称由 legend 给，否则指向字段的标签。
 */
const labelledBy = computed<string | undefined>(() => (attrs["aria-labelledby"] as string | undefined)
    ?? (field && !field.group ? field.labelId : undefined));

function select(value: string) {
    inner.value = value;
    emit("update:value", value);
    emit("change", value);
}

const context: SegmentedContext = {
    name: groupName.value,
    value: current,
    select,
    size: computed(() => props.size),
    disabled: isDisabled,
    required: isRequired,
    invalid: isInvalid
};

provide(SEGMENTED_CONTEXT, context);

/** 选中块的量测结果：位置与宽度由轨道上的那一层来画 */
const indicator = reactive({
    ready: false,
    left: 0,
    width: 0
});

const indicatorStyle = computed(() => ({
    width: `${indicator.width}px`,
    transform: `translateX(${indicator.left}px)`
}));

/**
 * 量出选中段的位置。
 * @description 量不到（未挂载、没有选中）时退回"各段自己画底色"，
 * 不会有哪一帧没有选中态。
 */
function measure() {
    const track = trackRef.value;
    if (!track) {
        indicator.ready = false;
        return;
    }
    const selected = track.querySelector<HTMLElement>("[data-selected]");
    if (!selected) {
        indicator.ready = false;
        return;
    }
    // offsetLeft 含轨道的边框，而绝对定位的 left 从内边距起算，扣掉才对齐
    indicator.left = selected.offsetLeft - track.clientLeft;
    indicator.width = selected.offsetWidth;
    indicator.ready = true;
}

watch(current, () => {
    nextTick(measure);
});

watch(() => [props.size, props.variant], () => {
    nextTick(measure);
});

onMounted(() => {
    nextTick(measure);
});

useResizeObserver(trackRef, () => {
    measure();
});
</script>

<template>
    <div
        v-bind="$attrs"
        ref="trackRef"
        class="ef-segmented"
        role="radiogroup"
        :aria-labelledby="labelledBy"
        :data-variant="variant"
        :data-size="size"
        :data-indicator="indicator.ready ? '' : undefined"
        :data-disabled="isDisabled ? '' : undefined"
        :data-invalid="isInvalid ? '' : undefined"
        :aria-describedby="describedBy"
        :aria-invalid="isInvalid || undefined"
        :aria-required="isRequired || undefined"
        :aria-disabled="isDisabled || undefined"
    >
        <span
            v-if="indicator.ready"
            class="ef-segmented__indicator"
            :style="indicatorStyle"
            aria-hidden="true"
        />
        <slot />
    </div>
</template>

<style scoped>
.ef-segmented {
    position: relative;
    display: inline-grid;
    max-width: 100%;
    grid-auto-columns: 1fr;
    grid-auto-flow: column;
    padding: 2px;
    color: var(--ef-ink);
    transition:
        border-color var(--duration-fast) var(--ease-standard),
        background-color var(--duration-fast) var(--ease-standard);
}

.ef-segmented[data-size="sm"] {
    height: 2rem;
    font-size: var(--text-sm);
}

.ef-segmented[data-size="md"] {
    height: 2.5rem;
    font-size: var(--text-base);
}

.ef-segmented[data-size="lg"] {
    height: 3.5rem;
    font-size: var(--text-lg);
}

.ef-segmented[data-variant="sunken"] {
    background-color: var(--ef-surface-sunken);
    border-bottom: 2px solid var(--ef-line-strong);
}

.ef-segmented[data-variant="outline"] {
    background-color: var(--ef-surface);
    border: 1px solid var(--ef-line-strong);
}

/* 聚焦的墨线，和输入框一样从左往右擦出 */
.ef-segmented::before {
    content: "";
    position: absolute;
    pointer-events: none;
}

.ef-segmented[data-variant="sunken"]::before {
    right: 0;
    bottom: -2px;
    left: 0;
    height: 2px;
    background-color: var(--ef-ink);
    transform: scaleX(0);
    transform-origin: left;
    transition: transform var(--duration-fast) var(--ease-standard);
}

.ef-segmented[data-variant="sunken"]:focus-within::before {
    transform: scaleX(1);
    transition-duration: var(--duration-base);
    transition-timing-function: var(--ease-exit);
}

.ef-segmented[data-variant="outline"]::before {
    inset: -1px;
    border: 1px solid var(--ef-ink);
    clip-path: inset(0 100% 0 0);
    transition: clip-path var(--duration-fast) var(--ease-standard);
}

.ef-segmented[data-variant="outline"]:focus-within::before {
    clip-path: inset(0);
    transition-duration: var(--duration-base);
    transition-timing-function: var(--ease-exit);
}

.ef-segmented[data-variant="sunken"]:hover:not(:focus-within):not([data-disabled]):not([data-invalid]) {
    border-bottom-color: var(--ef-ink-secondary);
}

.ef-segmented[data-variant="outline"]:hover:not(:focus-within):not([data-disabled]):not([data-invalid]) {
    border-color: var(--ef-ink-secondary);
}

.ef-segmented[data-invalid] {
    border-color: var(--ef-danger);
}

.ef-segmented[data-disabled] {
    border-color: var(--ef-line);
}

/* 错误态已经是红线，再压一条墨线会把红盖掉；禁用也不是"可以填" */
.ef-segmented[data-invalid]::before,
.ef-segmented[data-disabled]::before {
    display: none;
}

/* 选中块：位置与宽度都量出来，换段时滑过去 */
.ef-segmented__indicator {
    position: absolute;
    top: 2px;
    bottom: 2px;
    left: 0;
    background-color: var(--ef-surface-inverse);
    pointer-events: none;
    transition:
        transform var(--duration-fast) var(--ease-standard),
        width var(--duration-fast) var(--ease-standard),
        background-color var(--duration-fast) var(--ease-standard);
}

.ef-segmented:has(.ef-segment[data-selected][data-disabled]) .ef-segmented__indicator {
    background-color: var(--ef-disabled);
}

@media (forced-colors: active) {
    .ef-segmented__indicator {
        background-color: Highlight;
    }

    .ef-segmented:has(.ef-segment[data-selected][data-disabled]) .ef-segmented__indicator {
        background-color: GrayText;
    }

    .ef-segmented[data-disabled] {
        border-color: GrayText;
    }
}
</style>
