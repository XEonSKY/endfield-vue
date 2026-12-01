<script setup lang="ts">
import { computed, provide, ref, useAttrs } from "vue";
import {
    ACCORDION_CONTEXT,
    type AccordionContextValue,
    type AccordionLevel,
    type AccordionSize
} from "./context";

/**
 * 折叠面板。对应 endfield-ui 的 Accordion。
 * @description 一摞可以各自展开收起的小节。默认只开一个；multiple 时可以同时开几个。
 * value 不传时由组件自己记着，传了就是受控的。
 */
defineOptions({ name: "EfAccordion", inheritAttrs: false });

const props = withDefaults(defineProps<{
    /** 可以同时展开几项；默认开了这个，那个就收起来 */
    multiple?: boolean;
    /** 展开着的那几项的 value，受控 */
    value?: string[];
    /** 非受控时一开始展开的那几项 */
    defaultValue?: string[];
    /** 标题行高 40 / 48px */
    size?: AccordionSize;
    /** 标题的层级，默认 3（<h3>） */
    level?: AccordionLevel;
    /** 收起的内容也留在页面里，浏览器的页内查找找得到 */
    searchable?: boolean;
    disabled?: boolean;
}>(), {
    multiple: false,
    value: undefined,
    defaultValue: () => [],
    size: "md",
    level: 3,
    searchable: false,
    disabled: false
});

const emit = defineEmits<{
    "update:value": [value: string[]];
    "value-change": [value: string[]];
}>();

const attrs = useAttrs();
/** class / style 单独绑，其余属性原样给外框 */
const rootAttrs = computed(() => {
    const { class: _class, style: _style, ...rest } = attrs;
    return rest;
});
const innerValue = ref<string[]>([...props.defaultValue]);
const current = computed(() => props.value ?? innerValue.value);

function isOpen(value: string) {
    return current.value.includes(value);
}

/**
 * 开关一项。
 * @description 单开模式下开新的就收起旧的；受控时只发事件，等外面把 value 改过来。
 */
function toggle(value: string) {
    if (props.disabled) {
        return;
    }
    const list = current.value;
    const next = list.includes(value)
        ? list.filter((item) => item !== value)
        : props.multiple
            ? [...list, value]
            : [value];
    if (props.value === undefined) {
        innerValue.value = next;
    }
    emit("update:value", next);
    emit("value-change", next);
}

const context = computed<AccordionContextValue>(() => ({
    size: props.size,
    level: props.level,
    disabled: props.disabled,
    searchable: props.searchable,
    isOpen,
    toggle
}));

provide(ACCORDION_CONTEXT, context);
</script>

<template>
    <div
        class="ef-accordion"
        :class="attrs.class"
        :style="attrs.style as any"
        :data-size="size"
        :data-disabled="disabled ? '' : undefined"
        v-bind="rootAttrs"
    >
        <slot />
    </div>
</template>

<style scoped>
.ef-accordion {
    display: flex;
    flex-direction: column;
    color: var(--ef-ink);
    border-top: 1px solid var(--ef-line);
}
</style>
