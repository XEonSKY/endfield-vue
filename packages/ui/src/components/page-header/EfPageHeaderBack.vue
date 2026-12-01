<script setup lang="ts">
import { computed } from "vue";
import { ArrowLeft } from "../../icons";

/**
 * 页头里的返回。对应 endfield-ui 的 PageHeaderBack。
 * @description 40px 的深灰斜纹方块加一个左箭头；放进 PageHeader 的 #back 插槽。
 * 有意不随主题翻转，和 back 按钮是同一块深灰。
 */
const props = withDefaults(defineProps<{
    /** 可访问名称，默认"返回"；建议写成"返回档案" */
    label?: string;
    /** 传了就渲染成链接 */
    href?: string;
    target?: string;
    rel?: string;
    disabled?: boolean;
    /** 原生按钮类型 */
    type?: "button" | "submit" | "reset";
}>(), {
    label: "返回",
    href: undefined,
    target: undefined,
    rel: undefined,
    disabled: false,
    type: "button"
});

const emit = defineEmits<{
    click: [event: MouseEvent];
}>();

const isLink = computed<boolean>(() => props.href !== undefined);

/**
 * 禁用时拦下跳转；正常时把事件交给使用方。
 * @param event 原生点击事件
 */
function onClick(event: MouseEvent) {
    if (props.disabled) {
        event.preventDefault();
        return;
    }
    emit("click", event);
}
</script>

<template>
    <component
        :is="isLink ? 'a' : 'button'"
        class="ef-page-header-back ef-hatch ef-hatch-mid ef-focus-ring"
        :href="isLink ? (disabled ? undefined : href) : undefined"
        :target="isLink ? target : undefined"
        :rel="isLink ? rel : undefined"
        :role="isLink && disabled ? 'link' : undefined"
        :aria-label="label"
        :aria-disabled="disabled || undefined"
        :type="isLink ? undefined : type"
        :disabled="isLink ? undefined : disabled"
        :data-page-header-back="''"
        @click="onClick"
    >
        <ArrowLeft
            :size="20"
            aria-hidden="true"
        />
    </component>
</template>

<style scoped>
.ef-page-header-back {
    position: relative;
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    width: 2.5rem;
    height: 2.5rem;
    color: var(--color-white);
    text-decoration: none;
    cursor: pointer;
    background-color: var(--ef-control);
    border: 0;
    border-radius: var(--radius-sm);
    box-shadow: var(--shadow-xs);
    transition: background-color var(--duration-fast) var(--ease-standard),
        color var(--duration-fast) var(--ease-standard),
        transform var(--duration-instant) var(--ease-standard);
}

/* 悬停时箭头往返回方向挪 2px，暗示"往回走" */
.ef-page-header-back :deep(svg) {
    transition: translate var(--duration-fast) var(--ease-standard);
}

.ef-page-header-back:hover:not([aria-disabled="true"]):not(:disabled) :deep(svg) {
    translate: -2px 0;
}

.ef-page-header-back:hover:not([aria-disabled="true"]):not(:disabled) {
    background-color: var(--color-neutral-600);
}

.ef-page-header-back:active:not([aria-disabled="true"]):not(:disabled) {
    background-color: var(--ef-control-pressed);
    transform: translateY(1px);
}

.ef-page-header-back[aria-disabled="true"],
.ef-page-header-back:disabled {
    color: var(--ef-on-disabled);
    cursor: not-allowed;
    background-color: var(--ef-disabled);
    background-image: none;
    box-shadow: none;
}
</style>
