<script setup lang="ts">
import { computed, inject, ref } from "vue";
import EfToolbarButton from "./EfToolbarButton.vue";
import { TOOLBAR_GROUP_KEY, TOOLBAR_KEY, TOOLBAR_TOGGLE_GROUP_KEY } from "./types";

defineOptions({ name: "EfToolbarToggle", inheritAttrs: false });

/**
 * 开关钮。对应 endfield-ui 的 ToolbarToggle。
 * @description 按下是墨底黄记号。单独用时受控传 pressed、非受控用 defaultPressed；
 * 放进 EfToolbarToggleGroup 时改用组上的 v-model:value，本组件的 value 就是这一项的标识。
 */
const props = withDefaults(defineProps<{
    /** 受控的按下状态 */
    pressed?: boolean;
    /** 非受控时一开始是不是按下的 */
    defaultPressed?: boolean;
    /** 在 EfToolbarToggleGroup 里是这一项的标识 */
    value?: string;
    disabled?: boolean;
}>(), {
    pressed: undefined,
    defaultPressed: false,
    value: undefined,
    disabled: false
});

const emit = defineEmits<{
    "update:pressed": [pressed: boolean];
    change: [pressed: boolean];
}>();

const toolbar = inject(TOOLBAR_KEY, null);
const group = inject(TOOLBAR_GROUP_KEY, null);
const toggleGroup = inject(TOOLBAR_TOGGLE_GROUP_KEY, null);
const inner = ref(props.defaultPressed);

const selected = computed(() => {
    if (toggleGroup) {
        return props.value !== undefined && toggleGroup.selected.value.includes(props.value);
    }
    return props.pressed ?? inner.value;
});

/** 任何一层（整条 / 分组 / 开关组 / 自己）禁用都算禁用 */
const resolvedDisabled = computed(() => props.disabled
    || (toolbar ? toolbar.disabled.value : false)
    || (group ? group.disabled.value : false)
    || (toggleGroup ? toggleGroup.disabled.value : false));

/** 组内交给组统一改值；单独用时自己维护状态并抛出事件 */
function onToggle() {
    if (resolvedDisabled.value) {
        return;
    }
    if (toggleGroup) {
        toggleGroup.toggle(props.value ?? "");
        return;
    }
    const next = !selected.value;
    if (props.pressed === undefined) {
        inner.value = next;
    }
    emit("update:pressed", next);
    emit("change", next);
}
</script>

<template>
    <EfToolbarButton
        v-bind="$attrs"
        :disabled="resolvedDisabled"
        :icon-only="!$slots.default"
        :aria-pressed="selected ? 'true' : 'false'"
        :data-pressed="selected ? '' : undefined"
        @click="onToggle"
    >
        <template
            v-if="$slots.icon"
            #icon
        >
            <slot name="icon" />
        </template>
        <slot />
    </EfToolbarButton>
</template>
