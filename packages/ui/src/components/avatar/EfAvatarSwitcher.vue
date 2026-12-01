<script setup lang="ts">
import { computed, nextTick, onMounted, provide, reactive, ref, shallowRef, useId, watch } from "vue";
import { ChevronDown, ChevronLeft, ChevronRight } from "../../icons";
import { AVATAR_SWITCHER_KEY, type AvatarSize, type AvatarSwitcherItemRegistration } from "./types";

/**
 * 头像切换。对应 endfield-ui 的 AvatarSwitcher。
 * @description 一列圆形头像里选一个，两端各一个圆形翻页钮，语义是单选组——
 * Tab 只停在选中的那一项，方向键换人；翻页钮不占 Tab 顺序。
 * 头像放不下时给容器一个高度（横排时是宽度）上限，头像在两个翻页钮之间滚动。
 */
const props = withDefaults(defineProps<{
    /** 受控的选中值 */
    value?: string;
    /** 非受控时的初始值 */
    defaultValue?: string;
    /** 竖排（默认）或横排 */
    orientation?: "vertical" | "horizontal";
    /** 头像尺寸，默认 lg（56px） */
    size?: AvatarSize;
    /** 翻到头之后绕回另一头；默认到头时禁用 */
    loop?: boolean;
    /** 表单字段名：选中的值随表单提交 */
    name?: string;
    /** 上一个按钮的可访问名称 */
    previousLabel?: string;
    /** 下一个按钮的可访问名称 */
    nextLabel?: string;
}>(), {
    value: undefined,
    defaultValue: undefined,
    orientation: "vertical",
    size: "lg",
    loop: false,
    name: undefined,
    previousLabel: "上一个",
    nextLabel: "下一个"
});

const emit = defineEmits<{
    "update:value": [value: string];
}>();

/** 非受控时的内部值 */
const inner = ref<string | null>(props.defaultValue ?? null);
const current = computed<string | null>(() => props.value ?? inner.value);

const items = shallowRef<AvatarSwitcherItemRegistration[]>([]);
const scroller = ref<HTMLElement | null>(null);

const generatedName = useId();
const groupName = computed<string>(() => props.name ?? `ef-avatar-switcher-${generatedName}`);

/** 只把启用中的项算进翻页序列，禁用项跳过 */
const values = computed<string[]>(() =>
    items.value.filter((item) => !item.isDisabled()).map((item) => item.value)
);

const index = computed<number>(() =>
    current.value === null ? -1 : values.value.indexOf(current.value)
);

const canPrevious = computed<boolean>(() => props.loop || index.value > 0);
const canNext = computed<boolean>(() => props.loop || index.value < values.value.length - 1);

/**
 * 写入选中值。
 * @description 受控模式下只发事件；非受控时同时更新内部值。
 * @param next 新的选中值
 */
function select(next: string) {
    if (props.value === undefined) {
        inner.value = next;
    }
    emit("update:value", next);
}

/**
 * 注册一个头像项。
 * @param registration 项的值与禁用状态读取器
 * @returns 注销函数，项卸载时调用
 */
function register(registration: AvatarSwitcherItemRegistration): () => void {
    items.value = [...items.value, registration];
    return () => {
        items.value = items.value.filter((item) => item !== registration);
    };
}

/**
 * 向前或向后翻一项。
 * @description 没有选中项时，向后从第一项开始、向前从最后一项开始；
 * loop 打开后越过端点会绕回。
 * @param delta 1 向后、-1 向前
 */
function step(delta: 1 | -1) {
    const list = values.value;
    if (list.length === 0) {
        return;
    }
    const last = list.length - 1;
    let next: number;
    if (index.value === -1) {
        next = delta === 1 ? 0 : last;
    } else if (props.loop) {
        next = (index.value + delta + list.length) % list.length;
    } else {
        next = Math.min(last, Math.max(0, index.value + delta));
    }
    const target = list[next];
    if (target !== undefined) {
        select(target);
    }
}

/**
 * 把选中项滚进视野。
 * @description 只动自己的滚动容器，不带着整页一起滚；留 12px 给选中环和焦点环。
 */
async function scrollCurrent() {
    await nextTick();
    const element = scroller.value;
    const item = element?.querySelector<HTMLElement>("[data-current]");
    if (!element || !item) {
        return;
    }
    const vertical = props.orientation === "vertical";
    const start = vertical ? item.offsetTop : item.offsetLeft;
    const length = vertical ? item.offsetHeight : item.offsetWidth;
    const view = vertical ? element.clientHeight : element.clientWidth;
    const scrolled = vertical ? element.scrollTop : element.scrollLeft;
    const margin = 12;
    let target = scrolled;
    if (start - margin < scrolled) {
        target = start - margin;
    } else if (start + length + margin > scrolled + view) {
        target = start + length + margin - view;
    }
    if (target !== scrolled) {
        if (vertical) {
            element.scrollTop = target;
        } else {
            element.scrollLeft = target;
        }
    }
}

provide(AVATAR_SWITCHER_KEY, reactive({
    get name(): string {
        return groupName.value;
    },
    get value(): string | null {
        return current.value;
    },
    get size(): AvatarSize {
        return props.size;
    },
    register,
    select
}));

onMounted(() => {
    void scrollCurrent();
});

watch(
    [() => current.value, () => props.orientation],
    () => {
        void scrollCurrent();
    },
    { flush: "post" }
);
</script>

<template>
    <div
        class="ef-avatar-switcher"
        :class="`ef-avatar-switcher--${orientation}`"
        role="radiogroup"
        :aria-orientation="orientation"
        :data-orientation="orientation"
    >
        <!-- 翻页钮不占 Tab 顺序：键盘在单选组里用方向键就够了 -->
        <button
            type="button"
            class="ef-avatar-switcher__nav ef-focus-ring"
            :aria-label="previousLabel"
            :disabled="!canPrevious"
            tabindex="-1"
            @click="step(-1)"
        >
            <ChevronDown
                v-if="orientation === 'vertical'"
                class="is-flipped"
                :size="16"
                aria-hidden="true"
            />
            <ChevronLeft
                v-else
                :size="16"
                aria-hidden="true"
            />
        </button>

        <div
            ref="scroller"
            class="ef-avatar-switcher__scroller"
        >
            <slot />
        </div>

        <button
            type="button"
            class="ef-avatar-switcher__nav ef-focus-ring"
            :aria-label="nextLabel"
            :disabled="!canNext"
            tabindex="-1"
            @click="step(1)"
        >
            <ChevronDown
                v-if="orientation === 'vertical'"
                :size="16"
                aria-hidden="true"
            />
            <ChevronRight
                v-else
                :size="16"
                aria-hidden="true"
            />
        </button>
    </div>
</template>

<style scoped>
.ef-avatar-switcher {
    /* 比容器宽的时候缩到容器宽度：头像在翻页钮之间滚动，不撑破页面 */
    display: inline-flex;
    max-width: 100%;
    align-items: center;
    gap: 0.25rem;
}

.ef-avatar-switcher--vertical {
    flex-direction: column;
}

.ef-avatar-switcher--horizontal {
    flex-direction: row;
}

/* 圆形翻页钮：有意不随主题翻转，浮在图像的浅色块上 */
.ef-avatar-switcher__nav {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    width: 2rem;
    height: 2rem;
    padding: 0;
    color: var(--color-neutral-900);
    cursor: pointer;
    background-color: var(--color-neutral-50);
    border: 0;
    border-radius: 999px;
    box-shadow: var(--shadow-sm);
    transition:
        background-color var(--duration-fast) var(--ease-standard),
        transform calc(var(--duration-fast) / 2) var(--ease-standard);
}

.ef-avatar-switcher__nav:active:not(:disabled) {
    transform: scale(0.98);
}

.ef-avatar-switcher__nav:hover:not(:disabled) {
    background-color: var(--color-neutral-200);
}

.ef-avatar-switcher__nav:active:not(:disabled) {
    background-color: var(--color-neutral-300);
}

.ef-avatar-switcher__nav:disabled {
    color: var(--color-neutral-400);
    cursor: not-allowed;
}

.ef-avatar-switcher__nav :deep(svg) {
    width: 1rem;
    height: 1rem;
}

.ef-avatar-switcher__nav :deep(.is-flipped) {
    transform: rotate(180deg);
}

/* 滚动区：内边距给选中环和焦点环留位置，否则会被滚动容器裁掉 */
.ef-avatar-switcher__scroller {
    position: relative;
    display: flex;
    flex: 1;
    gap: 1rem;
    min-width: 0;
    min-height: 0;
    padding: 0.75rem;
    scrollbar-width: none;
}

.ef-avatar-switcher__scroller::-webkit-scrollbar {
    display: none;
}

.ef-avatar-switcher--vertical .ef-avatar-switcher__scroller {
    flex-direction: column;
    overflow-x: hidden;
    overflow-y: auto;
}

.ef-avatar-switcher--horizontal .ef-avatar-switcher__scroller {
    flex-direction: row;
    overflow-x: auto;
    overflow-y: hidden;
}

/* 高对比模式下补一圈线，保住圆形边界 */
@media (forced-colors: active) {
    .ef-avatar-switcher__nav {
        border: 1px solid ButtonText;
    }
}
</style>
