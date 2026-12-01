<script setup lang="ts">
import EfTag from "./EfTag.vue";

/**
 * 名值对标签。对应 endfield-ui 的 TagPair。
 * @description 两半紧贴、中间没有缝也没有分隔线；多组之间由使用方负责间距。
 * 强调时只把"名"换成黄底，值始终是浅灰底的次要信息。
 */
withDefaults(defineProps<{
    /** 属性名，默认走 #name 插槽 */
    name?: string;
    /** 属性值，默认走 #value 插槽 */
    value?: string;
    /** 一组里需要突出的那一项："名"换成黄底 */
    emphasis?: boolean;
    /** 与 Tag 一致的尺寸 */
    size?: "sm" | "md";
}>(), {
    name: undefined,
    value: undefined,
    emphasis: false,
    size: "md"
});
</script>

<template>
    <span class="ef-tag-pair">
        <EfTag
            :variant="emphasis ? 'accent' : 'inverse'"
            :size="size"
        >
            <slot name="name">
                <span>{{ name }}</span>
            </slot>
        </EfTag>
        <EfTag
            variant="muted"
            :size="size"
        >
            <slot name="value">
                <span>{{ value }}</span>
            </slot>
        </EfTag>
    </span>
</template>

<style scoped>
.ef-tag-pair {
    display: inline-flex;
    flex-shrink: 0;
}
</style>
