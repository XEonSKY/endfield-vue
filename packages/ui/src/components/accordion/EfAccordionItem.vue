<script setup lang="ts">
import { computed, inject, useId } from "vue";
import { Minus } from "../../icons";
import { ACCORDION_CONTEXT, type AccordionContextValue } from "./context";

defineOptions({ name: "EfAccordionItem" });

/**
 * 折叠面板里的一节。对应 endfield-ui 的 AccordionItem。
 * @description 标题是一个标题元素里的原生按钮：回车、空格开关，方向键在各项之间移动。
 * 内容用网格行高从 0fr 到 1fr 收放，不量高度。
 */
const props = withDefaults(defineProps<{
    /** 这一项的标识，Accordion 的 value 里放的就是它 */
    value: string;
    /** 标题：写成"里面是什么" */
    title?: string;
    /** 这一项单独禁用 */
    disabled?: boolean;
}>(), {
    title: undefined,
    disabled: false
});

const fallbackContext = computed<AccordionContextValue>(() => ({
    size: "md",
    level: 3,
    disabled: false,
    searchable: false,
    isOpen: () => false,
    toggle: () => undefined
}));
const context = inject(ACCORDION_CONTEXT, fallbackContext);
const uid = useId();
const triggerId = `ef-accordion-trigger-${uid}`;
const panelId = `ef-accordion-panel-${uid}`;

const headingTag = computed(() => `h${context.value.level}`);
const open = computed(() => context.value.isOpen(props.value));
const disabled = computed(() => props.disabled || context.value.disabled);

function onClick() {
    if (disabled.value) {
        return;
    }
    context.value.toggle(props.value);
}

/**
 * 页内查找命中了收起的内容。
 * @description searchable 时收起的内容是 hidden="until-found"，浏览器在揭示前先派发
 * beforematch；不在这里展开，内容虽然被找到，网格仍停在 0fr，看到的还是一块空的。
 */
function onBeforeMatch() {
    if (!open.value) {
        context.value.toggle(props.value);
    }
}

/** 方向键在标题之间移动；原生按钮本身已经处理了回车与空格 */
function onKeydown(event: KeyboardEvent) {
    const keys = ["ArrowDown", "ArrowUp", "Home", "End"];
    if (!keys.includes(event.key)) {
        return;
    }
    const root = (event.currentTarget as HTMLElement).closest(".ef-accordion");
    const triggers = Array.from(root?.querySelectorAll<HTMLButtonElement>(".ef-accordion__trigger") ?? []);
    const index = triggers.indexOf(event.currentTarget as HTMLButtonElement);
    if (index < 0) {
        return;
    }
    event.preventDefault();
    const next = event.key === "Home"
        ? 0
        : event.key === "End"
            ? triggers.length - 1
            : (index + (event.key === "ArrowDown" ? 1 : -1) + triggers.length) % triggers.length;
    triggers[next]?.focus();
}
</script>

<template>
    <div
        class="ef-accordion__item"
        :data-open="open ? '' : undefined"
        :data-disabled="disabled ? '' : undefined"
    >
        <component
            :is="headingTag"
            class="ef-accordion__heading"
        >
            <button
                :id="triggerId"
                type="button"
                class="ef-accordion__trigger ef-focus-ring"
                :class="{ 'is-open': open, 'is-disabled': disabled }"
                :aria-expanded="open"
                :aria-controls="open ? panelId : undefined"
                :aria-disabled="disabled || undefined"
                @click="onClick"
                @keydown="onKeydown"
            >
                <span class="ef-accordion__title">
                    <slot name="title">{{ title }}</slot>
                </span>
                <span
                    v-if="$slots.extra"
                    class="ef-accordion__extra"
                >
                    <slot name="extra" />
                </span>
                <span
                    class="ef-accordion__icon"
                    aria-hidden="true"
                >
                    <Minus :size="16" />
                    <Minus
                        class="ef-accordion__icon-vertical"
                        :size="16"
                    />
                </span>
            </button>
        </component>
        <div
            :id="panelId"
            class="ef-accordion__panel"
            :class="{ 'is-open': open }"
            role="region"
            :aria-labelledby="triggerId"
            :aria-hidden="!open || undefined"
            :inert="!open || undefined"
            :hidden="!open && context.searchable ? 'until-found' : undefined"
            @beforematch="onBeforeMatch"
        >
            <div class="ef-accordion__panel-clip">
                <div class="ef-accordion__content">
                    <slot />
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
.ef-accordion__item {
    border-bottom: 1px solid var(--ef-line);
}

.ef-accordion__heading {
    display: flex;
    margin: 0;
    font: inherit;
}

.ef-accordion__trigger {
    display: flex;
    width: 100%;
    min-height: 3rem;
    align-items: center;
    gap: 0.75rem;
    padding: 0.5rem 1rem;
    color: inherit;
    font: inherit;
    font-weight: 500;
    text-align: left;
    cursor: pointer;
    background: transparent;
    border: 0;
    transition: background-color var(--duration-fast) var(--ease-standard);
}

[data-size="sm"] .ef-accordion__trigger {
    min-height: 2.5rem;
    padding-top: 0.375rem;
    padding-bottom: 0.375rem;
    font-size: var(--text-sm);
}

.ef-accordion__trigger.ef-focus-ring:focus-visible {
    outline-offset: -2px;
}

@media (hover: hover) {
    .ef-accordion__trigger:hover:not(.is-disabled) {
        background-color: color-mix(in srgb, var(--ef-ink) 5%, transparent);
    }
}

.ef-accordion__trigger:active:not(.is-disabled) {
    background-color: color-mix(in srgb, var(--ef-ink) 10%, transparent);
}

.ef-accordion__trigger.is-open {
    font-weight: 700;
}

.ef-accordion__trigger.is-disabled {
    color: var(--ef-ink-disabled);
    cursor: not-allowed;
}

.ef-accordion__title {
    min-width: 0;
    flex: 1;
    overflow-wrap: anywhere;
}

.ef-accordion__extra {
    display: flex;
    flex-shrink: 0;
    align-items: center;
    gap: 0.5rem;
    color: var(--ef-ink-secondary);
    font-size: var(--text-sm);
    font-weight: 400;
}

.ef-accordion__trigger.is-disabled .ef-accordion__extra {
    color: var(--ef-ink-disabled);
}

/* 加号：两笔叠着，竖的那一笔在展开时转平，和横的重合成减号 */
.ef-accordion__icon {
    position: relative;
    display: flex;
    width: 1rem;
    height: 1rem;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    color: var(--ef-ink-secondary);
}

.ef-accordion__trigger.is-disabled .ef-accordion__icon {
    color: var(--ef-ink-disabled);
}

.ef-accordion__icon-vertical {
    position: absolute;
    transition: transform var(--duration-fast) var(--ease-standard);
}

.ef-accordion__trigger.is-open .ef-accordion__icon-vertical {
    transform: rotate(0deg);
}

.ef-accordion__trigger:not(.is-open) .ef-accordion__icon-vertical {
    transform: rotate(90deg);
}

/*
 * 内容按高度收放：网格行在 0fr 和 1fr 之间走，不量高度。
 * hidden="until-found" 要留给浏览器：它自带 content-visibility: hidden，
 * 页内查找命中时才会派发 beforematch；这里只管普通的 hidden
 */
.ef-accordion__panel[hidden]:not([hidden="until-found"]) {
    display: none;
}

.ef-accordion__panel {
    display: grid;
    grid-template-rows: 0fr;
    transition: grid-template-rows var(--duration-fast) var(--ease-standard);
}

.ef-accordion__panel.is-open {
    grid-template-rows: 1fr;
    transition-duration: var(--duration-base);
}

.ef-accordion__panel-clip {
    min-height: 0;
    overflow: hidden;
    opacity: 0;
    transition: opacity var(--duration-fast) var(--ease-standard);
}

.ef-accordion__panel.is-open .ef-accordion__panel-clip {
    opacity: 1;
}

.ef-accordion__content {
    padding: 0 1rem 1rem;
}

[data-size="sm"] .ef-accordion__content {
    font-size: var(--text-sm);
}

/* 高对比模式下灰字被系统抬成正文色：禁用项与加减号要自己写明不可用的灰 */
@media (forced-colors: active) {
    .ef-accordion__trigger.is-disabled,
    .ef-accordion__trigger.is-disabled .ef-accordion__icon,
    .ef-accordion__trigger.is-disabled .ef-accordion__extra {
        color: GrayText;
    }

    .ef-accordion__icon {
        color: CanvasText;
    }
}
</style>
