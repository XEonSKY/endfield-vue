<script setup lang="ts">
import { computed } from "vue";
import type { RegistrationStripOrientation } from "./types";

defineOptions({ name: "EfRegistrationStrip" });

/**
 * 注册色条。对应 endfield-ui 的 RegistrationStrip。
 * @description 品红、青、黄三段的微条，印刷品语气的点缀。纯装饰，
 * 不承担任何数据或状态含义；一个版块最多一处，页面里有图表时离图表远一点。
 * 三个颜色两个主题下相同：它们是印刷校准色，有意不随主题变。
 */
const props = withDefaults(defineProps<{
    /** 横条高 3px、每段 64px；竖条是三段 6 × 14px 叠放 */
    orientation?: RegistrationStripOrientation;
    /** 横条后面接一段灰线并撑满容器：用作名称下方的分隔线 */
    rule?: boolean;
}>(), {
    orientation: "horizontal",
    rule: false
});

const SEGMENTS = ["magenta", "cyan", "yellow"] as const;

const vertical = computed(() => props.orientation === "vertical");

const classes = computed(() => [
    "ef-registration-strip",
    "ef-registration-strip--" + props.orientation,
    { "is-rule": props.rule && !vertical.value }
]);
</script>

<template>
    <div
        :class="classes"
        :data-orientation="orientation"
        aria-hidden="true"
    >
        <span
            v-for="segment in SEGMENTS"
            :key="segment"
            class="ef-registration-strip__segment"
            :class="'ef-registration-strip__segment--' + segment"
        />
        <span
            v-if="rule && !vertical"
            class="ef-registration-strip__rule"
        />
    </div>
</template>

<style scoped>
.ef-registration-strip {
    pointer-events: none;
    user-select: none;
}

.ef-registration-strip--horizontal {
    display: flex;
    height: 3px;
    max-width: 100%;
}

.ef-registration-strip--horizontal.is-rule {
    width: 100%;
}

.ef-registration-strip--vertical {
    display: inline-flex;
    flex-direction: column;
}

.ef-registration-strip__segment {
    flex-shrink: 1;
}

/* 横条：每段 64px，放不下时等比收窄 */
.ef-registration-strip--horizontal .ef-registration-strip__segment {
    width: 4rem;
    min-width: 0;
}

/* 竖条：每段 6 × 14px */
.ef-registration-strip--vertical .ef-registration-strip__segment {
    flex-shrink: 0;
    width: 6px;
    height: 14px;
}

.ef-registration-strip__segment--magenta {
    background-color: var(--color-reg-magenta);
}

.ef-registration-strip__segment--cyan {
    background-color: var(--color-reg-cyan);
}

.ef-registration-strip__segment--yellow {
    background-color: var(--color-reg-yellow);
}

/* 分隔线：剩余宽度由这条灰线撑满 */
.ef-registration-strip__rule {
    flex: 1 1 0;
    min-width: 0;
    background-color: var(--ef-line);
}
</style>
