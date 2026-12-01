<script setup lang="ts">
import { computed, ref, watch } from "vue";

/**
 * 头像。对应 endfield-ui 的 Avatar。
 * @description 圆形图，代表一个人或一个角色，自己不能点。有图时显示图片，
 * 没有图、加载失败时回落到名字首字（中文取首字，拉丁名取前两个词的首字母），
 * 也可以用默认插槽塞一个图标。可访问名称默认取 name，同时写了名字时传 alt="" 让它变成装饰。
 */
const props = withDefaults(defineProps<{
    /** 名字；没有图时显示首字，也是默认的可访问名称 */
    name?: string;
    /** 图片地址；加载失败时回落到首字 */
    src?: string;
    /** 可访问名称，默认取 name；传空串表示纯装饰 */
    alt?: string;
    /** sm 32px / md 40px / lg 56px / xl 80px */
    size?: "sm" | "md" | "lg" | "xl";
    /** 选中：外面一圈行动色的环 */
    selected?: boolean;
    /** 右下角的状态点 */
    status?: "online" | "away" | "busy" | "offline";
    /** 状态点的读屏说明，如"在线"；会拼进头像的可访问名称 */
    statusLabel?: string;
}>(), {
    name: undefined,
    src: undefined,
    alt: undefined,
    size: "md",
    selected: false,
    status: undefined,
    statusLabel: undefined
});

/** 图片加载失败后不再重试，直到 src 变化 */
const imageFailed = ref(false);

watch(
    () => props.src,
    () => {
        imageFailed.value = false;
    }
);

const showImage = computed<boolean>(() => Boolean(props.src) && !imageFailed.value);

/**
 * 取名字的缩写。
 * @description 中文取第一个字；拉丁字母取前两个词的首字母。
 * 用展开运算符按码位取，生僻字不会只拿到半个代理对。
 * @param name 完整名字
 * @returns 一到两个字符，没有名字时为空串
 */
function initialsOf(name: string): string {
    const words = name.trim().split(/\s+/).filter(Boolean);
    const firstWord = words[0] ?? "";
    const first = [...firstWord][0];
    if (!first) {
        return "";
    }
    if (!/[a-z]/i.test(first)) {
        return first;
    }
    const secondWord = words.length > 1 ? words[1] ?? "" : "";
    const second = secondWord ? [...secondWord][0] ?? "" : "";
    return (first + second).toUpperCase();
}

const initials = computed<string>(() => (props.name ? initialsOf(props.name) : ""));

/** 可访问名称：alt 显式优先，其次 name */
const accessibleName = computed<string>(() => props.alt ?? props.name ?? "");

/** 名字拼接状态说明，让读屏一次听到"陈知远，在线" */
const rootLabel = computed<string>(() =>
    [accessibleName.value, props.statusLabel].filter(Boolean).join("，")
);

const decorative = computed<boolean>(() => rootLabel.value === "");

const classes = computed(() => [
    `ef-avatar--${props.size}`,
    {
        "is-selected": props.selected,
        "has-status": Boolean(props.status)
    }
]);

/**
 * 图片加载失败。
 * @description 不再尝试同一张图，直接显示首字，避免闪烁。
 */
function onError() {
    imageFailed.value = true;
}
</script>

<template>
    <span
        class="ef-avatar"
        :class="classes"
        :data-size="size"
        :data-selected="selected ? '' : undefined"
        :role="decorative ? undefined : 'img'"
        :aria-label="decorative ? undefined : rootLabel"
        :aria-hidden="decorative ? 'true' : undefined"
    >
        <img
            v-if="showImage"
            class="ef-avatar__image"
            :src="src"
            alt=""
            draggable="false"
            @error="onError"
        >
        <span
            v-else
            class="ef-avatar__fallback"
            aria-hidden="true"
        >
            <slot>{{ initials }}</slot>
        </span>
        <span
            v-if="status"
            class="ef-avatar__status"
            :class="`ef-avatar__status--${status}`"
            aria-hidden="true"
        />
    </span>
</template>

<style scoped>
.ef-avatar {
    position: relative;
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    font-weight: 500;
    line-height: 1;
    color: var(--ef-ink-secondary);
    user-select: none;
    background-color: var(--ef-surface-muted);
    border-radius: 999px;
    transition: box-shadow var(--duration-fast) var(--ease-standard);
}

.ef-avatar--sm {
    width: 2rem;
    height: 2rem;
    font-size: var(--text-xs);
}

.ef-avatar--md {
    width: 2.5rem;
    height: 2.5rem;
    font-size: var(--text-sm);
}

.ef-avatar--lg {
    width: 3.5rem;
    height: 3.5rem;
    font-size: var(--text-lg);
}

.ef-avatar--xl {
    width: 5rem;
    height: 5rem;
    font-size: var(--text-2xl);
}

/*
 * 选中环：2px 间隔 + 3px 行动色 + 1px 墨线。
 * 墨线是给亮色页面准备的——信号黄在白底上单看不出来。
 */
.ef-avatar.is-selected {
    box-shadow:
        0 0 0 2px var(--ef-surface),
        0 0 0 5px var(--ef-action),
        0 0 0 6px var(--ef-ink);
}

.ef-avatar__image {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    border-radius: inherit;
}

.ef-avatar__fallback {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;
    overflow: hidden;
    border-radius: inherit;
}

.ef-avatar__fallback :slotted(svg) {
    width: 50%;
    height: 50%;
}

/* 状态点：贴右下，用页面底色描一圈把头像与点隔开 */
.ef-avatar__status {
    position: absolute;
    right: 4%;
    bottom: 4%;
    width: 0.625rem;
    height: 0.625rem;
    border: 2px solid var(--ef-surface);
    border-radius: 999px;
}

.ef-avatar--sm .ef-avatar__status {
    width: 0.5rem;
    height: 0.5rem;
    border-width: 2px;
}

.ef-avatar--xl .ef-avatar__status {
    width: 0.875rem;
    height: 0.875rem;
    border-width: 3px;
}

.ef-avatar__status--online {
    background-color: var(--color-confirm);
}

.ef-avatar__status--away {
    background-color: var(--color-rarity-3);
}

.ef-avatar__status--busy {
    background-color: var(--ef-danger);
}

.ef-avatar__status--offline {
    background-color: var(--ef-ink-tertiary);
}

/* 高对比模式下阴影不画，换成头像内部一圈系统选中色 */
@media (forced-colors: active) {
    .ef-avatar.is-selected {
        background-color: Highlight;
        border: 3px solid Highlight;
        box-shadow: none;
    }
}
</style>
