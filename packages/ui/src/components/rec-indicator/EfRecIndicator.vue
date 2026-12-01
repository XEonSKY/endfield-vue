<script setup lang="ts">
/**
 * 录制指示。对应 endfield-ui 的 RecIndicator。
 * @description 一个红点 + 方括号里的字，只在确有"进行中"语义时使用。
 * 红色在这套语言里属于危险与紧急，不要拿它做氛围装饰。
 */
defineOptions({ name: "EfRecIndicator" });

withDefaults(defineProps<{
    /** 方括号里的字，默认 REC；直播、实时数据可写 LIVE */
    label?: string;
    /** 红点硬切明灭；关掉后常亮 */
    blink?: boolean;
}>(), {
    label: "REC",
    blink: true
});
</script>

<template>
    <span class="ef-rec">
        <span
            class="ef-rec__dot"
            :class="{ 'is-blink': blink }"
            aria-hidden="true"
        />
        <span
            class="ef-rec__bracket"
            aria-hidden="true"
        >[</span>
        <span class="ef-rec__label">{{ label }}</span>
        <span
            class="ef-rec__bracket"
            aria-hidden="true"
        >]</span>
    </span>
</template>

<style scoped>
.ef-rec {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    color: var(--ef-ink);
    font-family: var(--font-tech);
    font-size: var(--text-xs);
    font-weight: 500;
    line-height: 1;
    white-space: nowrap;
    text-transform: uppercase;
}

/* 有意不随主题翻转：角色色里的"危险"红，作实心点用 */
.ef-rec__dot {
    width: 0.5rem;
    height: 0.5rem;
    margin-right: 0.125rem;
    flex-shrink: 0;
    background-color: var(--color-alert);
    border-radius: 50%;
}

.ef-rec__dot.is-blink {
    animation: ef-blink 1s step-end infinite;
}

.ef-rec__bracket {
    color: var(--ef-ink-tertiary);
}

@media (prefers-reduced-motion: reduce) {
    .ef-rec__dot.is-blink {
        animation: none;
    }
}

/* 高对比模式下角色红可能被系统替换：改用页面的字色，保证点仍在 */
@media (forced-colors: active) {
    .ef-rec__dot {
        background-color: CanvasText;
    }
}
</style>
