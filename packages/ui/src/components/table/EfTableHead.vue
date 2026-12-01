<script setup lang="ts">
import { computed, inject, provide } from "vue";
import { TABLE_CONTEXT, TABLE_CONTEXT_DEFAULT, TABLE_SECTION } from "./context";

defineOptions({ name: "EfTableHead" });

/**
 * 表头。对应 endfield-ui 的 TableHead。
 * @description band 画法整块换成反转主题，列头的焦点环、排序三角跟着标题带取值。
 */
const context = inject(TABLE_CONTEXT, computed(() => TABLE_CONTEXT_DEFAULT));
provide(TABLE_SECTION, "head");
</script>

<template>
    <thead
        :data-theme="context.headerVariant === 'band' ? 'inverse' : undefined"
    >
        <slot />
    </thead>
</template>
