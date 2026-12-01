<script setup lang="ts">
import { computed, inject, onBeforeUnmount, onMounted } from "vue";
import EfAvatar from "./EfAvatar.vue";
import { AVATAR_SWITCHER_KEY } from "./types";

/**
 * 头像切换里的一项。对应 endfield-ui 的 AvatarSwitcherItem。
 * @description 用原生 radio 做基座：方向键、表单提交与读屏都由浏览器负责，
 * 外面那层 label 只负责视觉。头像本身是装饰，可访问名称来自 radio 的 aria-label。
 */
const props = withDefaults(defineProps<{
    /** 这一项提交的值 */
    value: string;
    /** 名字：这一项的可访问名称，没有图时显示它的首字 */
    label: string;
    /** 头像的图片地址 */
    src?: string;
    disabled?: boolean;
}>(), {
    src: undefined,
    disabled: false
});

const context = inject(AVATAR_SWITCHER_KEY);
if (!context) {
    throw new Error("EfAvatarSwitcherItem 必须放在 EfAvatarSwitcher 内使用");
}

const checked = computed<boolean>(() => context.value === props.value);
const classes = computed(() => [
    {
        "is-disabled": props.disabled,
        "is-current": checked.value
    }
]);

let unregister: (() => void) | null = null;

onMounted(() => {
    unregister = context.register({
        value: props.value,
        isDisabled: () => props.disabled
    });
});

onBeforeUnmount(() => {
    unregister?.();
});
</script>

<template>
    <label
        class="ef-avatar-switcher__item"
        :class="classes"
        :data-current="checked ? '' : undefined"
    >
        <input
            class="ef-avatar-switcher__radio"
            type="radio"
            :name="context.name"
            :value="value"
            :checked="checked"
            :disabled="disabled"
            :aria-label="label"
            @change="context.select(value)"
        >
        <EfAvatar
            class="ef-avatar-switcher__avatar"
            :name="label"
            :src="src"
            alt=""
            :size="context.size"
            :selected="checked"
        >
            <slot />
        </EfAvatar>
    </label>
</template>

<style scoped>
.ef-avatar-switcher__item {
    position: relative;
    display: flex;
    flex-shrink: 0;
    cursor: pointer;
    border-radius: 999px;
}

.ef-avatar-switcher__item.is-disabled {
    cursor: not-allowed;
}

/* 透明 radio 铺满整个头像：点击与聚焦都落在原生控件上 */
.ef-avatar-switcher__radio {
    position: absolute;
    inset: 0;
    z-index: 1;
    width: 100%;
    height: 100%;
    margin: 0;
    cursor: inherit;
    appearance: none;
    border-radius: 999px;
    outline: none;
}

/* 选中不只靠那一圈黄：其余的退后一档 */
.ef-avatar-switcher__avatar {
    pointer-events: none;
    opacity: 0.6;
    transition: opacity var(--duration-fast) var(--ease-standard);
}

.ef-avatar-switcher__item:hover .ef-avatar-switcher__avatar,
.ef-avatar-switcher__avatar[data-selected] {
    opacity: 1;
}

.ef-avatar-switcher__item.is-disabled .ef-avatar-switcher__avatar,
.ef-avatar-switcher__item.is-disabled:hover .ef-avatar-switcher__avatar {
    opacity: 0.3;
}

/* 焦点环画在选中环（6px）外面，隔 1px */
.ef-avatar-switcher__item:has(.ef-avatar-switcher__radio:focus-visible) .ef-avatar-switcher__avatar {
    outline: 2px solid var(--ef-focus);
    outline-offset: 7px;
}
</style>
