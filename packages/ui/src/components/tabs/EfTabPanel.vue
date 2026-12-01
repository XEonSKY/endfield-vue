<script setup lang="ts">
import { computed, inject } from "vue";
import { TABS_KEY } from "./types";

/**
 * 页签对应的面板。对应 endfield-ui 的 TabPanel。
 * @description 未选中时保留一个隐藏的空容器，让页签的 aria-controls 始终有所指；
 * 切过来的面板淡入，一开始选中的那一块不动。
 */
const props = defineProps<{
    /** 与 Tab 的 value 对应 */
    value: string;
}>();

const context = inject(TABS_KEY, null);
const selected = computed<boolean>(() => context?.value.value === props.value);

/**
 * 值里可能有不能出现在 IDREF 里的字符，拼 id 之前先换掉。
 * @param value 页签的值
 * @returns 只含字母、数字、下划线与连字符的片段
 */
function toIdPart(value: string) {
    return value.replace(/[^\w-]/g, "_");
}

const panelId = computed<string | undefined>(() => {
    if (!context) {
        return undefined;
    }
    return `${context.baseId}-panel-${toIdPart(props.value)}`;
});

const labelledBy = computed<string | undefined>(() => {
    if (!context) {
        return undefined;
    }
    return `${context.baseId}-tab-${toIdPart(props.value)}`;
});
</script>

<template>
    <div
        :id="panelId"
        class="ef-tabs__panel"
        :class="{ 'is-entering': selected && context?.switched.value }"
        role="tabpanel"
        :aria-labelledby="labelledBy"
        :hidden="!selected"
        tabindex="0"
    >
        <slot v-if="selected" />
    </div>
</template>

<style scoped>
.ef-tabs__panel {
    color: var(--ef-ink);
    outline: none;
}

.ef-tabs__panel:focus-visible {
    outline: 2px solid var(--ef-focus);
    outline-offset: 2px;
}

/* 只淡入、不位移：页签本身已经有"让位"的动作 */
.ef-tabs__panel.is-entering {
    animation: ef-tabs-panel-in var(--duration-fast) var(--ease-standard);
}

@keyframes ef-tabs-panel-in {
    from {
        opacity: 0;
    }
}
</style>
