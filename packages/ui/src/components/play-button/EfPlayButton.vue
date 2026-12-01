<script setup lang="ts">
import { computed } from "vue";
import { TriangleRight } from "../../icons";
import type { PlayMarkSize } from "./types";

defineOptions({ name: "EfPlayButton" });

/**
 * 播放钮。对应 endfield-ui 的 PlayButton。
 * @description 和播放记号同一个画法的原生按钮，给"点了就在原地播放"的封面用。
 * 悬停时三角向右让 2px，和 text 按钮的斜箭头挪一下是同一种做法。
 */
const props = withDefaults(defineProps<{
    /** 可访问名称，默认"播放"；一页有好几个时写明播的是什么 */
    ariaLabel?: string;
    /** 24 / 32 / 40px，三角占一半 */
    size?: PlayMarkSize;
    disabled?: boolean;
    /** 原生按钮类型 */
    type?: "button" | "submit" | "reset";
}>(), {
    ariaLabel: "播放",
    size: "md",
    disabled: false,
    type: "button"
});

const emit = defineEmits<{
    click: [event: MouseEvent];
}>();

const iconSize = computed<number>(() => (
    props.size === "sm" ? 12 : props.size === "lg" ? 20 : 16
));

/**
 * 点击转发。
 * @description 原生的 disabled 已经拦住点击；这里再挡一次，防止调用方
 * 用 aria-disabled 的写法时事件仍然冒出去。
 * @param event 鼠标事件
 */
function onClick(event: MouseEvent) {
    if (props.disabled) {
        event.preventDefault();
        return;
    }
    emit("click", event);
}
</script>

<template>
    <button
        :type="type"
        class="ef-play-button ef-focus-ring"
        :class="`ef-play-button--${size}`"
        :data-size="size"
        :aria-label="ariaLabel"
        :disabled="disabled"
        @click="onClick"
    >
        <TriangleRight
            class="ef-play-button__icon"
            :size="iconSize"
        />
    </button>
</template>

<style scoped>
.ef-play-button {
    position: relative;
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    padding: 0;
    color: var(--ef-on-action);
    cursor: pointer;
    background-color: var(--ef-action);
    border: 0;
    border-radius: var(--radius-xs);
    transition:
        background-color var(--duration-fast) var(--ease-standard),
        transform calc(var(--duration-instant) * 2) var(--ease-standard);
}

.ef-play-button--sm {
    width: 1.5rem;
    height: 1.5rem;
}

.ef-play-button--md {
    width: 2rem;
    height: 2rem;
}

.ef-play-button--lg {
    width: 2.5rem;
    height: 2.5rem;
}

/* 24px 小于触屏的最小点击区，用伪元素向外补到 40px */
.ef-play-button--sm::after {
    position: absolute;
    inset: -0.5rem;
    content: "";
}

/* 行动色没有单独的悬停令牌：往深墨色调 8%，和按下的 action-pressed 同向变深 */
@media (hover: hover) {
    .ef-play-button:hover:not(:disabled) {
        background-color: color-mix(in srgb, var(--ef-action) 92%, var(--color-neutral-900));
    }
}

.ef-play-button:active:not(:disabled) {
    background-color: var(--ef-action-pressed);
    transform: scale(0.96);
}

.ef-play-button:disabled {
    color: var(--ef-on-disabled);
    cursor: not-allowed;
    background-color: var(--ef-disabled);
}

/* 悬停时三角向右挪 2px：200ms 跟得上指针，慢一档就拖泥带水 */
.ef-play-button__icon {
    transition: translate var(--duration-fast) var(--ease-standard);
}

.ef-play-button:hover:not(:disabled) .ef-play-button__icon,
.ef-play-button:active:not(:disabled) .ef-play-button__icon {
    translate: 2px 0;
}

/* 高对比模式下底色被系统换掉，补一圈线保住按钮边界 */
@media (forced-colors: active) {
    .ef-play-button {
        border: 1px solid ButtonText;
    }

    .ef-play-button:disabled {
        border-color: GrayText;
    }
}
</style>
