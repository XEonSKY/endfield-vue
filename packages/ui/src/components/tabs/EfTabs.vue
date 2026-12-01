<script setup lang="ts">
import { computed, provide, ref, useId, watch } from "vue";
import { TABS_KEY, type TabsSize, type TabsVariant } from "./types";

/**
 * 页签容器。对应 endfield-ui 的 Tabs。
 * @description 三种外观：block 直角的格子、capsule 横向胶囊、wedge 黄底斜切楔形。
 * 值用 v-model:value 绑定，里面放 TabList / Tab / TabPanel。
 */
const props = withDefaults(defineProps<{
    /** 受控的当前页签，配合 v-model:value */
    value?: string;
    /** 非受控时的初始页签 */
    defaultValue?: string;
    /** 外观变体，默认 block */
    variant?: TabsVariant;
    /** 两档尺寸，默认 md */
    size?: TabsSize;
}>(), {
    value: undefined,
    defaultValue: "",
    variant: "block",
    size: "md"
});

const emit = defineEmits<{
    "update:value": [value: string];
    change: [value: string];
}>();

const inner = ref<string>(props.defaultValue);
const current = computed<string>(() => props.value ?? inner.value);

/* 一开始选中的那块面板是静止的，切过来的才淡入 */
const switched = ref(false);
watch(current, () => {
    switched.value = true;
});

const baseId = useId();

/**
 * 选中一个页签：受控时只通知外面。
 * @param value 页签的值
 */
function select(value: string) {
    if (value === current.value) {
        return;
    }
    if (props.value === undefined) {
        inner.value = value;
    }
    emit("update:value", value);
    emit("change", value);
}

provide(TABS_KEY, {
    value: current,
    select,
    baseId,
    variant: props.variant,
    size: props.size,
    switched
});
</script>

<template>
    <div
        class="ef-tabs"
        :data-variant="variant"
        :data-size="size"
    >
        <slot />
    </div>
</template>

<style scoped>
.ef-tabs {
    color: var(--ef-ink);
}
</style>
