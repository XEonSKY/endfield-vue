<script setup lang="ts">
import { computed, inject, onBeforeUnmount } from "vue";
import { TOC_KEY } from "./types";

/**
 * 目录里的一项。对应 endfield-ui 的 TocItem。
 * @description 一个指向小节的锚点链接；当前项靠引线上的粗条和字色标出来，
 * 不加粗——加粗会让折行变掉，整列目录跟着跳。
 */
const props = withDefaults(defineProps<{
    /** "#小节的 id"；小节就是按 # 后面这一段找的 */
    href?: string;
    /** 小节的 id；地址在路由链接手里时单独传 */
    section?: string;
    /** 第几级，只影响缩进，默认 1 */
    level?: 1 | 2 | 3;
}>(), {
    href: undefined,
    section: undefined,
    level: 1
});

const emit = defineEmits<{
    click: [event: MouseEvent];
}>();

/**
 * 从 "#id" 里取出小节 id。
 * @param href 链接地址
 * @returns 解码后的小节 id，没有哈希时是 undefined
 */
function sectionOf(href: string | undefined) {
    const hash = href?.split("#")[1];
    if (!hash) {
        return undefined;
    }
    try {
        return decodeURIComponent(hash);
    } catch {
        return hash;
    }
}

const context = inject(TOC_KEY, null);
const resolvedSection = computed<string | undefined>(() => props.section ?? sectionOf(props.href));
const current = computed<boolean>(() => resolvedSection.value !== undefined && resolvedSection.value === context?.active.value);

if (context && resolvedSection.value) {
    context.registerSection(resolvedSection.value);
    onBeforeUnmount(() => context.unregisterSection(resolvedSection.value as string));
}

const target = computed<string | undefined>(() => {
    if (props.href !== undefined) {
        return props.href;
    }
    return resolvedSection.value ? `#${resolvedSection.value}` : undefined;
});

/**
 * 点一项：先让使用方处理；没被拦下就把地址写进哈希并平滑滚过去。
 * @param event 原生点击事件
 */
function onClick(event: MouseEvent) {
    emit("click", event);
    if (event.defaultPrevented || !resolvedSection.value) {
        return;
    }
    if (props.href?.startsWith("#") && typeof history !== "undefined") {
        event.preventDefault();
        history.replaceState(null, "", props.href);
    }
    context?.pick(resolvedSection.value);
}
</script>

<template>
    <li class="ef-toc__item">
        <a
            class="ef-toc__link"
            :class="[`ef-toc__link--level-${level}`, { 'is-current': current }]"
            :href="target"
            :data-toc-section="resolvedSection"
            :data-level="level"
            :aria-current="current ? 'location' : undefined"
            @click="onClick"
        >
            <slot />
        </a>
    </li>
</template>

<style scoped>
.ef-toc__item {
    list-style: none;
}

.ef-toc__link {
    position: relative;
    z-index: 1;
    display: block;
    padding: 0.5rem 0.5rem 0.5rem 1rem;
    color: var(--ef-ink-secondary);
    line-height: 1.375;
    text-decoration: none;
    overflow-wrap: anywhere;
    transition: color var(--duration-fast) var(--ease-standard);
}

.ef-toc__link--level-2 {
    padding-left: 1.75rem;
}

.ef-toc__link--level-3 {
    padding-left: 2.5rem;
}

.ef-toc__link:hover {
    color: var(--ef-ink);
}

/* 目录自己可能在会滚动的容器里：环画在里面 */
.ef-toc__link:focus-visible {
    outline: 2px solid var(--ef-focus);
    outline-offset: -2px;
}

.ef-toc__link.is-current {
    color: var(--ef-ink);
}

/* 3px 粗条压在上面的引线上，比当前项上下各短 4px；
   每一项都画，靠透明度和纵向缩放切换，当前项变化时是"长出来"而不是突然出现 */
.ef-toc__link::before {
    position: absolute;
    top: 0.25rem;
    bottom: 0.25rem;
    left: 0;
    width: 3px;
    background-color: var(--ef-ink);
    content: "";
    opacity: 0;
    scale: 1 0.5;
    transition: opacity var(--duration-fast) var(--ease-standard),
        scale var(--duration-fast) var(--ease-exit);
}

.ef-toc__link.is-current::before {
    opacity: 1;
    scale: 1;
}

/* 高对比模式下当前项的墨色粗条会被系统抹平：换成高亮色，文字再加下划线 */
@media (forced-colors: active) {
    .ef-toc__link.is-current {
        text-decoration: underline;
    }

    .ef-toc__link.is-current::before {
        background-color: Highlight;
    }
}
</style>
