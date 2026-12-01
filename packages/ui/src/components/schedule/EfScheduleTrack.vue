<script setup lang="ts">
import { inject } from "vue";
import { SCHEDULE_CONTEXT } from "./context";

defineOptions({ name: "EfScheduleTrack" });

/**
 * 一条轨。对应 endfield-ui 的 ScheduleTrack。
 * @description 一个类目的条目排在一行里，时间重叠的自动错到下一行（网格的 dense 排列）。
 * 竖轨冻结在左边：底不透明，滚过去的条目才不会从它下面透出来。
 * 颜色用 style="--ef-track-color: …; --ef-track-ink: …" 换。
 */
withDefaults(defineProps<{
    /** 类目的名称：竖轨上的字，也是这条轨的可访问名称 */
    label: string;
}>(), {
    label: ""
});

const context = inject(SCHEDULE_CONTEXT);
if (!context) {
    throw new Error("EfScheduleTrack 要放在 EfSchedule 里面");
}
</script>

<template>
    <section
        class="ef-schedule-track"
        :aria-label="label"
    >
        <div
            class="ef-schedule-track__rail"
            aria-hidden="true"
        >
            <span
                v-if="$slots.icon"
                class="ef-schedule-track__icon"
            >
                <slot name="icon" />
            </span>
            <span class="ef-schedule-track__label">{{ label }}</span>
        </div>
        <ul class="ef-schedule-track__items">
            <slot />
        </ul>
    </section>
</template>

<style scoped>
.ef-schedule-track {
    --ef-track-color: var(--ef-surface-inverse);
    --ef-track-ink: var(--ef-ink-inverse);
    display: flex;
}

/* 竖轨：和右边的条目之间留一条表面色的缝 */
.ef-schedule-track__rail {
    position: sticky;
    left: 0;
    z-index: 3;
    display: flex;
    flex-shrink: 0;
    flex-direction: column;
    gap: 0;
    align-items: center;
    width: 3rem;
    min-height: 3rem;
    /* 两字标签 + 图标正好放进 48px 的行高，再留一点余量避免半个字被裁掉 */
    padding: 0.125rem 0;
    color: var(--ef-track-ink);
    background-color: var(--ef-track-color);
    border-right: 4px solid var(--ef-schedule-surface);
}

.ef-schedule-track__icon {
    display: flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    width: 0.875rem;
    height: 0.875rem;
}

.ef-schedule-track__icon :deep(svg) {
    width: 0.875rem;
    height: 0.875rem;
}

.ef-schedule-track__label {
    font-size: var(--text-xs);
    font-weight: 500;
    line-height: 1;
    letter-spacing: var(--tracking-label);
    writing-mode: vertical-rl;
}

.ef-schedule-track__items {
    display: grid;
    flex: 1;
    grid-template-columns: repeat(var(--ef-schedule-days), minmax(var(--ef-schedule-day), 1fr));
    grid-auto-flow: row dense;
    grid-auto-rows: 3rem;
    row-gap: 0.25rem;
    min-width: 0;
    min-height: 3rem;
    padding: 0;
    margin: 0;
    list-style: none;
}
</style>
