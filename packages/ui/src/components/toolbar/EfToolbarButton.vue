<script setup lang="ts">
import { computed, inject, useSlots } from "vue";
import { TOOLBAR_GROUP_KEY, TOOLBAR_KEY } from "./types";

defineOptions({ name: "EfToolbarButton" });

/**
 * 工具栏里的一个钮。对应 endfield-ui 的 ToolbarButton。
 * @description 只有图标时是方的，必须有 aria-label；传了 href 渲染成 <a>，禁用时自动去掉地址。
 * 禁用的钮不是真的 disabled：它仍然走得到（读屏会听到 aria-disabled），只是不响应操作。
 */
const props = withDefaults(defineProps<{
    disabled?: boolean;
    /** 传了就渲染成链接 */
    href?: string;
    target?: string;
    rel?: string;
    /** 原生按钮类型 */
    type?: "button" | "submit" | "reset";
    /** 强制按纯图标处理：父级包装组件用它把空插槽传下来时定尺寸 */
    iconOnly?: boolean;
}>(), {
    disabled: false,
    href: undefined,
    target: undefined,
    rel: undefined,
    type: "button",
    iconOnly: false
});

/**
 * 点击显式声明成组件事件。
 * @description 禁用的钮不是原生 disabled（要留在键盘路径里），如果 click 继续作为
 * 透传属性挂在根元素上，外层的 @click 仍会执行；声明成 emits 之后由这里统一拦。
 */
const emit = defineEmits<{
    click: [event: MouseEvent];
}>();

/** 显式标注：useSlots 的返回值会和模板里的插槽判断形成循环推断 */
const slots = useSlots() as Record<string, (() => unknown) | undefined>;
const toolbar = inject(TOOLBAR_KEY, null);
const group = inject(TOOLBAR_GROUP_KEY, null);

const isIconOnly = computed(() => props.iconOnly || !slots.default);
const resolvedDisabled = computed(() => props.disabled
    || (toolbar ? toolbar.disabled.value : false)
    || (group ? group.disabled.value : false));
const size = computed(() => (toolbar ? toolbar.size.value : "md"));

const classes = computed(() => [
    "ef-toolbar__item--" + size.value,
    {
        "ef-toolbar__item--icon": isIconOnly.value,
        "is-disabled": resolvedDisabled.value
    }
]);

/** 禁用时拦下点击（含链接跳转）；键盘 Enter / Space 同样走这里 */
function onClick(event: MouseEvent) {
    if (resolvedDisabled.value) {
        event.preventDefault();
        event.stopPropagation();
        return;
    }
    emit("click", event);
}
</script>

<template>
    <component
        :is="href ? 'a' : 'button'"
        class="ef-toolbar__item ef-focus-ring"
        :class="classes"
        data-ef-toolbar-item=""
        :href="href ? (resolvedDisabled ? undefined : href) : undefined"
        :type="href ? undefined : type"
        :target="href ? target : undefined"
        :rel="href ? rel : undefined"
        :role="href && resolvedDisabled ? 'link' : undefined"
        :aria-disabled="resolvedDisabled || undefined"
        :data-disabled="resolvedDisabled ? '' : undefined"
        @click="onClick"
    >
        <span
            v-if="$slots.icon"
            class="ef-toolbar__icon"
        >
            <slot name="icon" />
        </span>
        <slot />
    </component>
</template>

<style scoped>
.ef-toolbar__item {
    position: relative;
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    gap: 0.375rem;
    color: var(--ef-ink-secondary);
    font-family: inherit;
    font-size: var(--text-sm);
    font-weight: 500;
    line-height: 1;
    white-space: nowrap;
    text-decoration: none;
    background: transparent;
    border: 0;
    cursor: pointer;
    user-select: none;
    transition:
        background-color var(--duration-fast) var(--ease-standard),
        color var(--duration-fast) var(--ease-standard),
        transform calc(var(--duration-fast) / 2) var(--ease-standard);
}

.ef-toolbar__item:active:not(.is-disabled) {
    transform: translateY(1px);
}

.ef-toolbar__item:hover:not(.is-disabled) {
    color: var(--ef-ink);
    background-color: color-mix(in srgb, var(--ef-ink) 5%, transparent);
}

.ef-toolbar__item:active:not(.is-disabled) {
    background-color: color-mix(in srgb, var(--ef-ink) 10%, transparent);
}

/* 焦点环压在旁边的钮上面 */
.ef-toolbar__item:focus-visible {
    z-index: 1;
}

/* 尺寸：图标钮靠 min-width 撑成方的，有字的钮另加横向内边距 */
.ef-toolbar__item--md {
    height: 2.25rem;
    min-width: 2.25rem;
}

.ef-toolbar__item--md:not(.ef-toolbar__item--icon) {
    padding: 0 0.625rem;
}

.ef-toolbar__item--sm {
    height: 1.75rem;
    min-width: 1.75rem;
}

.ef-toolbar__item--sm:not(.ef-toolbar__item--icon) {
    padding: 0 0.5rem;
}

/* 点击区用伪元素补出去：md 四周 2px，sm 横向 2px、纵向 6px */
.ef-toolbar__item::after {
    content: "";
    position: absolute;
}

.ef-toolbar__item--md::after {
    inset: -2px;
}

.ef-toolbar__item--sm::after {
    inset: -6px -2px;
}

.ef-toolbar__icon {
    display: flex;
    flex-shrink: 0;
    align-items: center;
}

.ef-toolbar__icon :deep(svg) {
    width: 1rem;
    height: 1rem;
}

.ef-toolbar__item--icon.ef-toolbar__item--md .ef-toolbar__icon :deep(svg) {
    width: 1.25rem;
    height: 1.25rem;
}

/* 按下的开关钮：填充反转；字是反转的墨色，图标是黄记号 */
.ef-toolbar__item[data-pressed] {
    color: var(--ef-ink-inverse);
    background-color: var(--ef-surface-inverse);
}

.ef-toolbar__item[data-pressed] .ef-toolbar__icon {
    color: var(--ef-accent-ink-inverse);
}

.ef-toolbar__item.is-disabled {
    color: var(--ef-ink-disabled);
    background-color: transparent;
    cursor: not-allowed;
}

.ef-toolbar__item.is-disabled[data-pressed] {
    color: var(--ef-on-disabled);
    background-color: var(--ef-disabled);
}

.ef-toolbar__item.is-disabled[data-pressed] .ef-toolbar__icon {
    color: var(--ef-on-disabled);
}

/* 高对比模式下底色都被系统换掉：按下的改用系统的"选中"色 */
@media (forced-colors: active) {
    .ef-toolbar__item.is-disabled {
        color: GrayText;
    }

    .ef-toolbar__item[data-pressed] {
        forced-color-adjust: none;
        color: HighlightText;
        background-color: Highlight;
        outline: 1px solid Highlight;
    }

    .ef-toolbar__item[data-pressed] .ef-toolbar__icon {
        color: HighlightText;
    }

    .ef-toolbar__item.is-disabled[data-pressed] {
        color: Canvas;
        background-color: GrayText;
    }
}
</style>
