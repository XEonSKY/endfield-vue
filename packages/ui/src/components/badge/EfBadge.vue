<script setup lang="ts">
import { computed, useSlots } from "vue";

/**
 * 通知角标。对应 endfield-ui 的 Badge。
 * @description 提醒与数量归橙色，不用来表示危险。数字角标显示计数并在超过 max 时
 * 收敛为 "max+"；点状角标是一个橙色菱形，用于"有新内容"这类无数量提醒。
 * 提供 label 后角标本身对读屏隐藏，由完整说明（如"12 条未读"）代替。
 */
const props = withDefaults(defineProps<{
    /** 数量；显示为橙色数字块 */
    count?: number;
    /** 超过后显示为 max+，默认 99 */
    max?: number;
    /** count 为 0 时是否仍然显示 */
    showZero?: boolean;
    /** 不带数字的提醒：一个橙色菱形 */
    dot?: boolean;
    /** 给读屏的完整说明，如"12 条未读" */
    label?: string;
    /** 角标相对宿主元素的位置 */
    position?: "top-right" | "top-left" | "bottom-right" | "bottom-left";
}>(), {
    count: undefined,
    max: 99,
    showZero: false,
    dot: false,
    label: undefined,
    position: "top-right"
});

const slots = useSlots();

/** 是否真的渲染角标：点状永远显示；数字要大于 0 或显式 showZero */
const visible = computed<boolean>(() => {
    if (props.dot) {
        return true;
    }
    if (props.count === undefined) {
        return false;
    }
    return props.count > 0 || props.showZero;
});

/** 显示的数字：超过上限时收敛成 "max+" */
const displayCount = computed<string>(() => {
    if (props.count === undefined) {
        return "";
    }
    return props.count > props.max ? `${props.max}+` : String(props.count);
});

/** 有默认内容时角标压在它右上角，否则单独成为一个徽标 */
const attached = computed<boolean>(() => Boolean(slots.default));

const classes = computed(() => [
    { "is-attached": attached.value && visible.value },
    `ef-badge--${props.position}`
]);
</script>

<template>
    <span
        class="ef-badge"
        :class="classes"
        :data-attached="attached && visible ? '' : undefined"
    >
        <slot />
        <Transition name="ef-badge">
            <span
                v-if="visible"
                class="ef-badge__indicator"
            >
                <span
                    v-if="dot"
                    class="ef-badge__dot"
                    data-badge="dot"
                    aria-hidden="true"
                />
                <span
                    v-else
                    class="ef-badge__count"
                    data-badge="count"
                    :aria-hidden="label ? 'true' : undefined"
                >{{ displayCount }}</span>
                <span
                    v-if="label"
                    class="ef-badge__label"
                >{{ label }}</span>
            </span>
        </Transition>
    </span>
</template>

<style scoped>
.ef-badge {
    position: relative;
    display: inline-flex;
    align-items: center;
}

.ef-badge__indicator {
    display: inline-flex;
    align-items: center;
}

/*
 * 角标出现：淡入并轻微放大，只动 opacity 与 scale，不碰定位用的 transform。
 * 只做进场不做退场——退场时 is-attached 会先撤掉，若继续播放会先掉回文档流里。
 */
.ef-badge-enter-active {
    transition:
        opacity var(--duration-fast) var(--ease-standard),
        scale var(--duration-fast) var(--ease-standard);
}

.ef-badge-enter-from {
    opacity: 0;
    scale: 0.8;
}

/* 压在宿主元素上：向外偏移半个自身，避免挡住内容中心 */
.ef-badge.is-attached .ef-badge__indicator {
    position: absolute;
    z-index: var(--z-float);
    pointer-events: none;
}

.ef-badge.is-attached.ef-badge--top-right .ef-badge__indicator {
    top: 0;
    right: 0;
    transform: translate(50%, -50%);
}

.ef-badge.is-attached.ef-badge--top-left .ef-badge__indicator {
    top: 0;
    left: 0;
    transform: translate(-50%, -50%);
}

.ef-badge.is-attached.ef-badge--bottom-right .ef-badge__indicator {
    right: 0;
    bottom: 0;
    transform: translate(50%, 50%);
}

.ef-badge.is-attached.ef-badge--bottom-left .ef-badge__indicator {
    bottom: 0;
    left: 0;
    transform: translate(-50%, 50%);
}

/* 数字块：等宽数字，橙色底，墨字 */
.ef-badge__count {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 1.125rem;
    height: 1.125rem;
    padding: 0 0.25rem;
    font-family: var(--font-tech);
    font-size: var(--text-xs);
    font-weight: 700;
    line-height: 1;
    font-variant-numeric: tabular-nums;
    color: var(--color-neutral-900);
    background-color: var(--color-notice);
}

/* 点状：一个橙色菱形 */
.ef-badge__dot {
    display: block;
    width: 0.5rem;
    height: 0.5rem;
    background-color: var(--color-notice);
    transform: rotate(45deg);
}

/* 读屏专用说明 */
.ef-badge__label {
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
