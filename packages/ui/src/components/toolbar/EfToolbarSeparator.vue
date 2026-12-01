<script setup lang="ts">
import { computed, inject } from "vue";
import { TOOLBAR_KEY } from "./types";

defineOptions({ name: "EfToolbarSeparator" });

/**
 * 工具栏里的分隔线。对应 endfield-ui 的 ToolbarSeparator。
 * @description 一条短线，方向和工具栏垂直；默认由所在工具栏的方向自动决定。
 */
const props = withDefaults(defineProps<{
    /** 线的方向；不传时横排工具栏画竖线、竖排工具栏画横线 */
    orientation?: "horizontal" | "vertical";
}>(), {
    orientation: undefined
});

const toolbar = inject(TOOLBAR_KEY, null);
const resolved = computed<"horizontal" | "vertical">(() => {
    if (props.orientation) {
        return props.orientation;
    }
    return toolbar && toolbar.orientation.value === "vertical" ? "horizontal" : "vertical";
});

const classes = computed(() => [
    "ef-toolbar__separator",
    "ef-toolbar__separator--" + resolved.value
]);
</script>

<template>
    <div
        :class="classes"
        role="separator"
        :aria-orientation="resolved"
    />
</template>

<style scoped>
.ef-toolbar__separator {
    flex-shrink: 0;
    align-self: center;
    background-color: var(--ef-line-strong);
}

.ef-toolbar__separator--vertical {
    width: 1px;
    height: 1rem;
    margin: 0 0.25rem;
}

.ef-toolbar__separator--horizontal {
    width: 1rem;
    height: 1px;
    margin: 0.25rem 0;
}

/* 高对比模式下这条线是底色画的，会不见：用控件的字色 */
@media (forced-colors: active) {
    .ef-toolbar__separator {
        background-color: ButtonText;
    }
}
</style>
