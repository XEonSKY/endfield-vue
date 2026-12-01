<script setup lang="ts">
import { computed, provide, ref } from "vue";
import {
    STEPS_KEY,
    type StepStatusLabels,
    type StepsOrientation,
    type StepsSize
} from "./types";

/**
 * 步骤条。对应 endfield-ui 的 Steps。
 * @description 一件事分几步做、一共几步、走到了哪一步；里面只放 Step。
 * 横排在容器窄于 28rem 时自动退回竖排，不用另写一遍。
 */
const props = withDefaults(defineProps<{
    /** 走到了第几步，从 0 起；等于步数时全部已完成 */
    current: number;
    /** horizontal 横排（默认，容器窄时自动竖排）| vertical 一直竖排 */
    orientation?: StepsOrientation;
    /** 两档尺寸，默认 md */
    size?: StepsSize;
    /** 换掉读屏听到的那几句状态 */
    statusLabels?: Partial<StepStatusLabels>;
    /** 这组步骤的名称，比如"建站流程" */
    label?: string;
}>(), {
    orientation: "horizontal",
    size: "md",
    statusLabels: undefined,
    label: "步骤"
});

const ids = ref<symbol[]>([]);
const current = computed<number>(() => props.current);

const labels = computed<StepStatusLabels>(() => ({
    done: "已完成",
    current: "当前步骤",
    invalid: "有误",
    ...props.statusLabels
}));

/**
 * 步在 setup 里按模板顺序登记，位置在首帧就是对的。
 * @param id 步的稳定标识
 */
function register(id: symbol) {
    ids.value = [...ids.value, id];
}

/**
 * 步卸载时摘掉，后面的位置跟着前移。
 * @param id 步的稳定标识
 */
function unregister(id: symbol) {
    ids.value = ids.value.filter((item) => item !== id);
}

provide(STEPS_KEY, {
    register,
    unregister,
    indexOf: (id: symbol) => ids.value.indexOf(id),
    current,
    orientation: props.orientation,
    size: props.size,
    labels
});
</script>

<template>
    <div
        class="ef-steps"
        :data-orientation="orientation"
        :data-size="size"
    >
        <ol
            class="ef-steps__list"
            :aria-label="label"
        >
            <slot />
        </ol>
    </div>
</template>

<style scoped>
.ef-steps {
    container-type: inline-size;
    width: 100%;
    color: var(--ef-ink);
}

/* 竖排是底子，横排是容器够宽时盖上去的一层 */
.ef-steps__list {
    display: flex;
    flex-direction: column;
    padding: 0;
    margin: 0;
    list-style: none;
}

@container (min-width: 28rem) {
    .ef-steps[data-orientation="horizontal"] .ef-steps__list {
        flex-direction: row;
    }
}
</style>
