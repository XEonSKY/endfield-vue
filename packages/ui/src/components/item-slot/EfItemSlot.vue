<script setup lang="ts">
import { computed, type Component } from "vue";
import { Crosshair, Lock } from "../../icons";
import type { ItemSlotRarity, ItemSlotRatio } from "./types";

defineOptions({ name: "EfItemSlot" });

/**
 * 物品格。对应 endfield-ui 的 ItemSlot。
 * @description 矩阵里的一个格子：图标、数量、稀有度。整格只有一个可点击元素；
 * 宽度跟着所在的网格走。稀有度是底部一段向上消散的渐变 + 左缘同样个数的小菱形，
 * 4 档在渐变上再叠一层细斜纹。选中时四角出现角括号。
 */
const props = withDefaults(defineProps<{
    /** 物品名称。格子里只有图标，名称是给读屏的 */
    name: string;
    /** 完整的读屏文字；缺省由名称、数量、稀有度与各状态拼出来 */
    label?: string;
    /** 右下角的数量 */
    count?: string | number;
    /** 稀有度 1 – 4 */
    rarity?: ItemSlotRarity;
    /** 正方形（默认）或 4:5 */
    ratio?: ItemSlotRatio;
    /** 选中：四角出现角括号 */
    selected?: boolean;
    /** 锁定：左下角一个锁，卡面不变灰 */
    locked?: boolean;
    /** 未获得（图鉴）：内容换成准星占位符 */
    unowned?: boolean;
    /** 新获得：左上角的黄签 */
    isNew?: boolean;
    /** 黄签上的字 */
    newLabel?: string;
    /** 右上角的小圆位：已装备者的名字或头像 */
    badge?: string;
    /** 售罄 / 不可用：整卡压一层遮罩；传文字会写在遮罩上 */
    unavailable?: boolean | string;
    /** 传了就整格渲染成链接 */
    href?: string;
    target?: string;
    rel?: string;
    /** 传了就整格渲染成按钮（没有 href 时） */
    clickable?: boolean;
    disabled?: boolean;
    /** 用这个元素代替 <a>（路由库的链接组件） */
    linkComponent?: string | Component;
}>(), {
    label: undefined,
    count: undefined,
    rarity: undefined,
    ratio: "1/1",
    selected: false,
    locked: false,
    unowned: false,
    isNew: false,
    newLabel: "NEW",
    badge: undefined,
    unavailable: false,
    href: undefined,
    target: undefined,
    rel: undefined,
    clickable: false,
    disabled: false,
    linkComponent: "a"
});

const emit = defineEmits<{
    click: [event: MouseEvent];
}>();

const isLink = computed<boolean>(() => props.href !== undefined);
const isButton = computed<boolean>(() => !isLink.value && props.clickable);
const interactive = computed<boolean>(() => (isLink.value || isButton.value) && !props.disabled);
const hasCount = computed<boolean>(() => (
    props.count !== undefined && props.count !== null && props.count !== ""
));
const isUnavailable = computed<boolean>(() => props.unavailable !== false);
const unavailableText = computed<string | undefined>(() => (
    typeof props.unavailable === "string" ? props.unavailable : undefined
));

const faceTag = computed<string | Component>(() => {
    if (isLink.value) {
        return props.linkComponent;
    }
    return isButton.value ? "button" : "div";
});

const faceAttrs = computed<Record<string, unknown>>(() => {
    if (isLink.value) {
        // 禁用的链接去掉 href，保留 link 角色，让读屏仍能读出"不可用"
        return {
            href: props.disabled ? undefined : props.href,
            role: props.disabled ? "link" : undefined,
            "aria-disabled": props.disabled || undefined,
            "aria-current": props.selected ? "true" : undefined,
            target: props.target,
            rel: props.rel
        };
    }
    if (isButton.value) {
        return {
            type: "button",
            disabled: props.disabled,
            "aria-pressed": props.selected
        };
    }
    return {};
});

const rootClass = computed(() => [
    `ef-item-slot--${props.ratio.replace("/", "-")}`,
    {
        "is-selected": props.selected,
        "ef-corner-brackets": props.selected
    }
]);

const faceClass = computed(() => ({
    "is-interactive": interactive.value,
    "is-disabled": props.disabled
}));

// 图标、数量、角标都是给眼睛看的；读屏拿到的是这一句完整的话
const spoken = computed<string>(() => {
    if (props.label !== undefined) {
        return props.label;
    }
    return [
        props.name,
        hasCount.value ? `数量 ${props.count}` : "",
        props.rarity ? `稀有度 ${props.rarity}` : "",
        props.isNew ? "新获得" : "",
        props.unowned ? "未获得" : "",
        props.locked ? "已锁定" : "",
        isUnavailable.value
            ? (typeof props.unavailable === "string" ? props.unavailable : "不可用")
            : ""
    ].filter(Boolean).join("，");
});

/**
 * 点击转发。
 * @description 禁用时拦下默认行为；只有链接或按钮模式才抛事件。
 * @param event 鼠标事件
 */
function onClick(event: MouseEvent) {
    if (props.disabled) {
        event.preventDefault();
        return;
    }
    if (isLink.value || isButton.value) {
        emit("click", event);
    }
}
</script>

<template>
    <div
        class="ef-item-slot"
        :class="rootClass"
        :data-selected="selected ? '' : undefined"
        :data-rarity="rarity"
    >
        <component
            :is="faceTag"
            v-bind="faceAttrs"
            class="ef-item-slot__face ef-focus-ring"
            :class="faceClass"
            data-slot-control=""
            @click="onClick"
        >
            <span
                v-if="rarity"
                class="ef-item-slot__rarity"
                :data-rarity="rarity"
                aria-hidden="true"
            />
            <span
                v-if="rarity === 4"
                class="ef-item-slot__rarity-hatch ef-hatch ef-hatch-fine"
                aria-hidden="true"
            />

            <span
                class="ef-item-slot__content"
                aria-hidden="true"
            >
                <Crosshair
                    v-if="unowned"
                    class="ef-item-slot__unowned"
                    aria-hidden="true"
                />
                <slot v-else />
            </span>

            <span
                v-if="rarity"
                class="ef-item-slot__pips"
                aria-hidden="true"
            >
                <i
                    v-for="pip in rarity"
                    :key="pip"
                />
            </span>

            <span
                v-if="isNew"
                class="ef-item-slot__new"
                aria-hidden="true"
            >{{ newLabel }}</span>

            <span
                v-if="badge !== undefined || $slots.badge"
                class="ef-item-slot__badge"
                aria-hidden="true"
            >
                <slot name="badge">
                    {{ badge }}
                </slot>
            </span>

            <Lock
                v-if="locked"
                class="ef-item-slot__lock"
                :size="14"
                aria-hidden="true"
            />

            <span
                v-if="hasCount"
                class="ef-item-slot__count"
                aria-hidden="true"
            >{{ count }}</span>

            <span
                v-if="isUnavailable"
                class="ef-item-slot__unavailable"
                aria-hidden="true"
            >
                <span v-if="unavailableText !== undefined">{{ unavailableText }}</span>
            </span>

            <span class="ef-item-slot__spoken">{{ spoken }}</span>
        </component>
    </div>
</template>

<style scoped>
.ef-item-slot {
    position: relative;
    min-width: 0;
}

.ef-item-slot--1-1 {
    aspect-ratio: 1 / 1;
}

.ef-item-slot--4-5 {
    aspect-ratio: 4 / 5;
}

/* 卡面自己裁切：渐变、遮罩、角标都不许越界。焦点环画在它外面，不受影响 */
.ef-item-slot__face {
    position: absolute;
    inset: 0;
    display: block;
    padding: 0;
    overflow: clip;
    color: var(--ef-ink);
    text-align: left;
    background-color: var(--ef-surface-raised);
    border: 1px solid var(--ef-line);
}

.ef-item-slot__face.is-interactive {
    cursor: pointer;
    transition:
        border-color var(--duration-fast) var(--ease-standard),
        transform calc(var(--duration-instant) * 2) var(--ease-standard);
}

.ef-item-slot__face.is-interactive:hover {
    border-color: var(--ef-line-strong);
}

/* 按下时卡面缩 0.98：角括号画在外层，不跟着抖 */
.ef-item-slot__face.is-interactive:active {
    transform: scale(0.98);
}

.ef-item-slot__face.is-disabled {
    cursor: not-allowed;
}

/* 选中时让到角括号之外，两圈不重叠 */
.is-selected .ef-item-slot__face:focus-visible {
    outline-offset: 6px;
}

/* 稀有度：底部一段向上消散的渐变。色阶固定，只作填充 */
.ef-item-slot__rarity {
    position: absolute;
    right: 0;
    bottom: 0;
    left: 0;
    height: 40%;
    pointer-events: none;
}

.ef-item-slot__rarity[data-rarity="1"] {
    background-image: linear-gradient(
        to top,
        color-mix(in srgb, var(--color-rarity-1) 55%, transparent),
        transparent
    );
}

.ef-item-slot__rarity[data-rarity="2"] {
    background-image: linear-gradient(
        to top,
        color-mix(in srgb, var(--color-rarity-2) 55%, transparent),
        transparent
    );
}

.ef-item-slot__rarity[data-rarity="3"] {
    background-image: linear-gradient(
        to top,
        color-mix(in srgb, var(--color-rarity-3) 55%, transparent),
        transparent
    );
}

.ef-item-slot__rarity[data-rarity="4"] {
    background-image: linear-gradient(
        to top,
        color-mix(in srgb, var(--color-rarity-4) 55%, transparent),
        transparent
    );
}

/* 最高一档在渐变上叠细斜纹，同样向上消散 */
.ef-item-slot__rarity-hatch {
    position: absolute;
    right: 0;
    bottom: 0;
    left: 0;
    height: 40%;
    pointer-events: none;
    opacity: 0.3;
    -webkit-mask-image: linear-gradient(to top, black, transparent);
    mask-image: linear-gradient(to top, black, transparent);
}

.ef-item-slot__content {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0.75rem;
}

.ef-item-slot__content :deep(> *) {
    max-width: 100%;
    max-height: 100%;
    object-fit: contain;
}

.ef-item-slot__unowned {
    width: 50%;
    max-width: 2rem;
    max-height: 2rem;
    color: var(--ef-ink-tertiary);
}

/* 左缘的菱形个数 = 稀有度 */
.ef-item-slot__pips {
    position: absolute;
    top: 50%;
    left: 0.375rem;
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    pointer-events: none;
    transform: translateY(-50%);
}

.ef-item-slot__pips i {
    display: block;
    width: 0.25rem;
    height: 0.25rem;
    background-color: var(--ef-ink-secondary);
    rotate: 45deg;
}

/* 新获得：左上角的黄签，右下角沿 45° 切掉 cut-sm（6px） */
.ef-item-slot__new {
    position: absolute;
    top: 0;
    left: 0;
    display: flex;
    align-items: center;
    height: 1rem;
    padding: 0 0.625rem 0 0.25rem;
    color: var(--ef-on-action);
    font-family: var(--font-tech);
    font-size: var(--text-micro);
    font-weight: 700;
    text-transform: uppercase;
    background-color: var(--ef-action);
    clip-path: polygon(
        0 0,
        100% 0,
        100% calc(100% - var(--cut-sm)),
        calc(100% - var(--cut-sm)) 100%,
        0 100%
    );
}

.ef-item-slot__badge {
    position: absolute;
    top: 0.25rem;
    right: 0.25rem;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 1.25rem;
    height: 1.25rem;
    overflow: hidden;
    color: var(--ef-ink-inverse);
    font-size: var(--text-micro);
    font-weight: 700;
    background-color: var(--ef-surface-inverse);
    border-radius: 50%;
}

.ef-item-slot__lock {
    position: absolute;
    bottom: 0.25rem;
    left: 0.25rem;
    color: var(--ef-ink);
}

.ef-item-slot__count {
    position: absolute;
    right: 0.375rem;
    bottom: 0.25rem;
    font-family: var(--font-tech);
    font-size: var(--text-sm);
    font-weight: 700;
    line-height: 1;
    font-variant-numeric: tabular-nums;
}

/* 遮罩在两个主题下都是黑的，上面的字固定用白 */
.ef-item-slot__unavailable {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--color-neutral-0);
    font-size: var(--text-xs);
    font-weight: 500;
    background-color: var(--ef-scrim);
}

/* 字下面垫一小块近黑，不管底下的图标是什么都读得清 */
.ef-item-slot__unavailable > span {
    padding: 0.125rem 0.375rem;
    background-color: color-mix(in srgb, var(--color-neutral-950) 80%, transparent);
}

/* 选中的那一刻括号从角上伸出来；取消时直接消失 */
.is-selected::after {
    animation: ef-bracket-in var(--duration-base) var(--ease-exit);
}

/* 读屏专用文字 */
.ef-item-slot__spoken {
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

/* 高对比模式下背景画的角括号不显示，换成一圈系统色的描边 */
@media (forced-colors: active) {
    .is-selected .ef-item-slot__face {
        border: 2px solid Highlight;
    }

    .ef-item-slot__pips i {
        background-color: CanvasText;
    }
}
</style>
