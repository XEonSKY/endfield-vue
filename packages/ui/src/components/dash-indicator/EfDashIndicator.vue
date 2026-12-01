<script setup lang="ts">
import { computed } from "vue";

defineOptions({ name: "EfDashIndicator" });

/**
 * 进度短横。对应 endfield-ui 的 DashIndicator。
 * @description 一排短横线表示"共几项、在第几项"。只做指示，不可点击；
 * 要能翻动，旁边配一个 EfNavigator 或一对翻页钮。
 */
const props = defineProps<{
    /** 一共几项 */
    count: number;
    /** 当前是第几项，从 0 起 */
    index: number;
}>();

const total = computed(() => Math.max(0, Math.floor(props.count)));
const current = computed(() => Math.min(Math.max(Math.floor(props.index), 0), total.value - 1));
const label = computed(() => "第 " + (current.value + 1) + " 项，共 " + total.value + " 项");
const positions = computed(() => Array.from({ length: total.value }, (_item, position) => position));
</script>

<template>
    <span
        class="ef-dash-indicator"
        role="img"
        :aria-label="label"
    >
        <span
            v-for="position in positions"
            :key="position"
            class="ef-dash-indicator__dash"
            :class="{ 'is-current': position === current }"
            :data-current="position === current ? '' : undefined"
        />
    </span>
</template>

<style scoped>
/* 放不下时各根等比收窄，不顶出容器 */
.ef-dash-indicator {
    display: inline-flex;
    max-width: 100%;
    min-width: 0;
    align-items: center;
    gap: 4px;
}

.ef-dash-indicator__dash {
    flex: 0 1 auto;
    width: 1rem;
    min-width: 0;
    height: 2px;
    background-color: var(--ef-line-strong);
    transition:
        width var(--duration-base) var(--ease-standard),
        background-color var(--duration-base) var(--ease-standard);
}

/* 当前一根除了换色还加长一倍，不只靠颜色 */
.ef-dash-indicator__dash.is-current {
    width: 2rem;
    background-color: var(--ef-accent-ink);
}

/* 高对比模式下底色被系统换掉：当前一根用"选中"色，其余用页面字色 */
@media (forced-colors: active) {
    .ef-dash-indicator__dash {
        background-color: CanvasText;
    }

    .ef-dash-indicator__dash.is-current {
        background-color: Highlight;
    }
}
</style>
