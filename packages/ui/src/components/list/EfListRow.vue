<script setup lang="ts">
import { computed, getCurrentInstance, inject, useAttrs } from "vue";
import { LIST_VARIANT, type ListRowSize } from "./context";

/**
 * 列表的一行。对应 endfield-ui 的 ListRow。
 * @description 整行可点时只有一个可点击元素：传 href 渲染成链接，传 @click 渲染成按钮。
 * 左缘的黄条只表示选中，不要拿它表示类目。
 */
defineOptions({ name: "EfListRow", inheritAttrs: false });

const props = withDefaults(defineProps<{
    /** 选中：浅灰底 + 左缘黄条 + 标题加粗；band 里整行反转成白底墨字 */
    selected?: boolean;
    /** 已完成：整行降一档对比，行尾前多一个低对比的描边词 */
    completed?: boolean;
    /** 完成态的描边词；传 null 去掉 */
    completedWord?: string | null;
    /** 40px 或 48px 行高 */
    size?: ListRowSize;
    /** 传了就整行渲染成链接 */
    href?: string;
    target?: string;
    rel?: string;
    disabled?: boolean;
}>(), {
    selected: false,
    completed: false,
    completedWord: "DONE",
    size: "md",
    href: undefined,
    target: undefined,
    rel: undefined,
    disabled: false
});

const emit = defineEmits<{
    click: [event: MouseEvent];
}>();

const attrs = useAttrs();
const instance = getCurrentInstance();
/** click 已声明为 emits，不会出现在 attrs 里，只能从 vnode 的原始 props 上判断 */
const hasClickListener = computed(() => Boolean(instance?.vnode.props?.onClick));
/** onClick 只用来决定渲染成按钮，不再重复绑到 li 上，避免点一次触发两遍 */
const liAttrs = computed(() => {
    const { onClick: _onClick, class: _class, style: _style, ...rest } = attrs;
    return rest;
});
const variant = inject(LIST_VARIANT, computed(() => "plain" as const));
const band = computed(() => variant.value === "band");
const isLink = computed(() => props.href !== undefined);

const classes = computed(() => [
    "ef-list__row",
    `ef-list__row--${props.size}`,
    {
        "is-selected": props.selected,
        "is-completed": props.completed,
        "is-link": isLink.value,
        "is-button": !isLink.value && hasClickListener.value,
        "is-disabled": props.disabled
    }
]);

function onClick(event: MouseEvent) {
    if (props.disabled) {
        event.preventDefault();
        return;
    }
    emit("click", event);
}
</script>

<template>
    <li
        class="ef-list__item"
        :data-theme="band ? (selected ? 'light' : 'dark') : undefined"
        :data-list-variant="variant"
        :data-selected="selected ? '' : undefined"
        :data-completed="completed ? '' : undefined"
        :class="attrs.class"
        :style="attrs.style as any"
        v-bind="liAttrs"
    >
        <a
            v-if="isLink"
            :href="disabled ? undefined : href"
            :target="target"
            :rel="rel"
            :role="disabled ? 'link' : undefined"
            :aria-disabled="disabled || undefined"
            :aria-current="selected ? 'true' : undefined"
            :class="[classes, 'ef-focus-ring']"
            @click="onClick"
        >
            <span
                v-if="$slots.start"
                class="ef-list__start"
            >
                <slot name="start" />
            </span>
            <span class="ef-list__main">
                <span class="ef-list__title">
                    <slot />
                    <span
                        v-if="completed"
                        class="ef-list__sr"
                    >（已完成）</span>
                </span>
                <span
                    v-if="$slots.description"
                    class="ef-list__description"
                >
                    <slot name="description" />
                </span>
            </span>
            <span
                v-if="completed && completedWord !== null"
                class="ef-list__done ef-ghost-outline"
                aria-hidden="true"
            >{{ completedWord }}</span>
            <span
                v-if="$slots.end"
                class="ef-list__end"
            >
                <slot name="end" />
            </span>
        </a>
        <button
            v-else-if="hasClickListener"
            type="button"
            :disabled="disabled"
            :aria-pressed="selected"
            :class="[classes, 'ef-focus-ring']"
            @click="onClick"
        >
            <span
                v-if="$slots.start"
                class="ef-list__start"
            >
                <slot name="start" />
            </span>
            <span class="ef-list__main">
                <span class="ef-list__title">
                    <slot />
                    <span
                        v-if="completed"
                        class="ef-list__sr"
                    >（已完成）</span>
                </span>
                <span
                    v-if="$slots.description"
                    class="ef-list__description"
                >
                    <slot name="description" />
                </span>
            </span>
            <span
                v-if="completed && completedWord !== null"
                class="ef-list__done ef-ghost-outline"
                aria-hidden="true"
            >{{ completedWord }}</span>
            <span
                v-if="$slots.end"
                class="ef-list__end"
            >
                <slot name="end" />
            </span>
        </button>
        <div
            v-else
            :class="classes"
        >
            <span
                v-if="$slots.start"
                class="ef-list__start"
            >
                <slot name="start" />
            </span>
            <span class="ef-list__main">
                <span class="ef-list__title">
                    <slot />
                    <span
                        v-if="completed"
                        class="ef-list__sr"
                    >（已完成）</span>
                </span>
                <span
                    v-if="$slots.description"
                    class="ef-list__description"
                >
                    <slot name="description" />
                </span>
            </span>
            <span
                v-if="completed && completedWord !== null"
                class="ef-list__done ef-ghost-outline"
                aria-hidden="true"
            >{{ completedWord }}</span>
            <span
                v-if="$slots.end"
                class="ef-list__end"
            >
                <slot name="end" />
            </span>
        </div>
    </li>
</template>

<style scoped>
.ef-list__item {
    container-type: inline-size;
    color: var(--ef-ink);
}

.ef-list__row {
    position: relative;
    display: flex;
    width: 100%;
    align-items: center;
    gap: 0.75rem;
    padding: 0 1rem;
    color: inherit;
    font: inherit;
    text-align: left;
    text-decoration: none;
    background: transparent;
    border: 0;
}

.ef-list__row--sm {
    min-height: 2.5rem;
    padding-top: 0.5rem;
    padding-bottom: 0.5rem;
}

.ef-list__row--md {
    min-height: 3rem;
    padding-top: 0.625rem;
    padding-bottom: 0.625rem;
}

.ef-list__row.is-link,
.ef-list__row.is-button {
    cursor: pointer;
    transition:
        background-color var(--duration-fast) var(--ease-standard),
        transform calc(var(--duration-instant) * 2) var(--ease-standard);
}

.ef-list__row.is-link.ef-focus-ring:focus-visible,
.ef-list__row.is-button.ef-focus-ring:focus-visible {
    outline-offset: -2px;
}

.ef-list__item[data-list-variant="plain"] .ef-list__row.is-selected {
    background-color: var(--ef-surface-muted);
}

.ef-list__item[data-list-variant="plain"] .ef-list__row.is-selected::before {
    position: absolute;
    top: 0;
    bottom: 0;
    left: 0;
    width: 0.25rem;
    content: "";
    background-color: var(--ef-action);
}

/* 行带：固定深色的一块，选中时整行反转成浅色 */
.ef-list__item[data-list-variant="band"] {
    background-color: var(--ef-surface);
    border: 1px solid var(--ef-line);
}

@media (hover: hover) {
    .ef-list__item[data-list-variant="plain"] .ef-list__row.is-link:hover:not(.is-selected),
    .ef-list__item[data-list-variant="plain"] .ef-list__row.is-button:hover:not(.is-selected) {
        background-color: color-mix(in srgb, var(--ef-ink) 5%, transparent);
    }

    .ef-list__item[data-list-variant="band"] .ef-list__row.is-link:hover:not(.is-selected),
    .ef-list__item[data-list-variant="band"] .ef-list__row.is-button:hover:not(.is-selected) {
        background-color: var(--ef-surface-raised);
    }
}

/* 按下时再深一档：plain 叠一层墨色，band 换成实色的 muted（半透明底会透出画布） */
.ef-list__item[data-list-variant="plain"] .ef-list__row.is-link:active:not(.is-selected),
.ef-list__item[data-list-variant="plain"] .ef-list__row.is-button:active:not(.is-selected) {
    background-color: color-mix(in srgb, var(--ef-ink) 10%, transparent);
}

.ef-list__item[data-list-variant="band"] .ef-list__row.is-link:active:not(.is-selected),
.ef-list__item[data-list-variant="band"] .ef-list__row.is-button:active:not(.is-selected) {
    background-color: var(--ef-surface-muted);
}

/* 按下时整行往下让 1px：底色之外再给一点"压下去"的手感 */
.ef-list__row.is-link:active:not(.is-disabled),
.ef-list__row.is-button:active:not(.is-disabled) {
    transform: translateY(1px);
}

.ef-list__row.is-completed {
    color: var(--ef-ink-secondary);
}

.ef-list__row.is-disabled {
    color: var(--ef-ink-disabled);
    cursor: not-allowed;
}

.ef-list__start {
    display: flex;
    flex-shrink: 0;
    align-items: center;
}

.ef-list__main {
    min-width: 0;
    flex: 1;
}

.ef-list__title {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.ef-list__row.is-selected .ef-list__title {
    font-weight: 700;
}

.ef-list__description {
    display: block;
    overflow: hidden;
    color: var(--ef-ink-secondary);
    font-size: var(--text-xs);
    text-overflow: ellipsis;
    white-space: nowrap;
}

.ef-list__row.is-disabled .ef-list__description {
    color: var(--ef-ink-disabled);
}

/* 描边词不能比一行文字高，否则会把行撑开；窄容器里让给标题 */
.ef-list__done {
    display: none;
    flex-shrink: 0;
    font-size: var(--text-lg);
    line-height: 1;
}

@container (min-width: 24rem) {
    .ef-list__done {
        display: block;
    }
}

.ef-list__row--md .ef-list__done {
    font-size: var(--text-xl);
}

.ef-list__end {
    display: flex;
    flex-shrink: 0;
    align-items: center;
    color: var(--ef-ink-secondary);
    font-size: var(--text-sm);
}

.ef-list__end {
    font-family: var(--font-tech);
    font-variant-numeric: tabular-nums;
}

.ef-list__row.is-selected .ef-list__end {
    color: var(--ef-ink);
}

.ef-list__row.is-disabled .ef-list__end {
    color: var(--ef-ink-disabled);
}

/* 读屏专用 */
.ef-list__sr {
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
