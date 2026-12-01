<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";

defineOptions({ name: "EfCountdown" });

/**
 * 倒计时。对应 endfield-ui 的 Countdown。
 * @description 充裕时是绿色胶囊，紧迫时变红并多一个 !；不会每秒播报，
 * 读屏拿到的是静态的截止时间，走到这里时才读当前剩余。
 */
const props = withDefaults(defineProps<{
    /** 截止时间：Date、时间戳或能被 new Date() 解析的字符串 */
    to: Date | number | string;
    /** 剩余时间不多于这个毫秒数时进入紧迫态，默认 24 小时 */
    urgentWithin?: number;
    /** 到期后显示的文字 */
    expiredLabel?: string;
    /** 超过一天时"天"的写法 */
    dayUnit?: string;
    /** 给读屏的静态截止时间；默认是"截止 + 本地格式的日期时间" */
    deadlineLabel?: string;
    /** 胶囊尺寸：20 / 28px 高 */
    size?: "sm" | "md";
}>(), {
    urgentWithin: 86_400_000,
    expiredLabel: "已结束",
    dayUnit: "天",
    deadlineLabel: undefined,
    size: "md"
});

const emit = defineEmits<{
    /** 到期的那一刻调用一次；挂载时就已过期则不调用 */
    expire: [];
}>();

const now = ref(Date.now());
let timer: number | undefined;

const target = computed(() => new Date(props.to).getTime());
const valid = computed(() => !Number.isNaN(target.value));
const remaining = computed(() => (valid.value ? Math.max(0, target.value - now.value) : 0));
const state = computed<"ample" | "urgent" | "expired">(() => {
    if (remaining.value === 0) {
        return "expired";
    }
    return remaining.value <= props.urgentWithin ? "urgent" : "ample";
});

const text = computed(() => (state.value === "expired"
    ? props.expiredLabel
    : format(remaining.value, props.dayUnit)));

const deadlineDateTime = computed(() => (valid.value ? new Date(target.value).toISOString() : undefined));
const deadlineText = computed(() => (valid.value ? new Date(target.value).toLocaleString() : ""));

watch(state, (value, oldValue) => {
    // 挂载时就已过期的不算"到点"：watch 不是 immediate，oldValue 是变化前的状态
    if (value === "expired" && oldValue !== "expired") {
        emit("expire");
    }
});

watch(target, () => {
    now.value = Date.now();
    restart();
});

function pad(value: number): string {
    return String(value).padStart(2, "0");
}

/**
 * 把剩余毫秒数写成 3天 04:12:09 或 04:12:09。
 * @param remainingMs 剩余毫秒
 * @param dayUnit 天的写法
 * @returns 展示文字
 */
function format(remainingMs: number, dayUnit: string): string {
    const seconds = Math.ceil(remainingMs / 1000);
    const days = Math.floor(seconds / 86_400);
    const clock = [
        Math.floor((seconds % 86_400) / 3600),
        Math.floor((seconds % 3600) / 60),
        seconds % 60
    ]
        .map(pad)
        .join(":");
    return days > 0 ? `${days}${dayUnit} ${clock}` : clock;
}

/** 每秒走一格；到点就停表 */
function restart() {
    window.clearInterval(timer);
    if (!valid.value || target.value <= Date.now()) {
        return;
    }
    timer = window.setInterval(() => {
        now.value = Date.now();
        if (now.value >= target.value) {
            window.clearInterval(timer);
            timer = undefined;
        }
    }, 1000);
}

onMounted(() => {
    now.value = Date.now();
    restart();
});

onBeforeUnmount(() => {
    if (typeof window !== "undefined") {
        window.clearInterval(timer);
    }
});
</script>

<template>
    <span
        class="ef-countdown"
        :class="`ef-countdown--${size}`"
        :data-state="state"
    >
        <span
            v-if="state === 'urgent'"
            aria-hidden="true"
        >!</span>
        <span
            role="timer"
            aria-live="off"
        >{{ text }}</span>
        <span
            v-if="valid"
            class="ef-countdown__sr"
        >
            {{ deadlineLabel ?? "截止" }}
            <time
                v-if="!deadlineLabel"
                :datetime="deadlineDateTime"
            >{{ deadlineText }}</time>
        </span>
    </span>
</template>

<style scoped>
.ef-countdown {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    gap: 0.25rem;
    padding: 0 0.5rem;
    color: var(--ef-ink-inverse);
    font-family: var(--font-tech);
    font-size: var(--text-xs);
    font-weight: 700;
    line-height: 1;
    white-space: nowrap;
    border-radius: 999px;
    font-variant-numeric: tabular-nums;
    /* 充裕转紧迫是同一个胶囊换底色，渐变过去才不会"跳"一下 */
    transition:
        background-color var(--duration-fast) var(--ease-standard),
        color var(--duration-fast) var(--ease-standard);
}

.ef-countdown--sm {
    height: 1.25rem;
}

.ef-countdown--md {
    height: 1.75rem;
    gap: 0.375rem;
    padding: 0 0.75rem;
    font-size: var(--text-sm);
}

.ef-countdown[data-state="ample"] {
    background-color: var(--ef-success);
}

.ef-countdown[data-state="urgent"] {
    background-color: var(--ef-danger);
}

.ef-countdown[data-state="expired"] {
    color: var(--ef-ink-secondary);
    background-color: var(--ef-surface-muted);
}

/* 读屏专用 */
.ef-countdown__sr {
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
