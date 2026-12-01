<script setup lang="ts">
import { provide } from "vue";
import { TABLE_SECTION } from "./context";

defineOptions({ name: "EfTableBody" });

/**
 * 表身。对应 endfield-ui 的 TableBody。
 * @description 每隔五行加重一条线的样式挂在 Table 的容器上，这里只负责把区段标成表身。
 */
provide(TABLE_SECTION, "body");
</script>

<template>
    <tbody>
        <slot />
    </tbody>
</template>
