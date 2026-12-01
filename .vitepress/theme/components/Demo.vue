<script setup lang="ts">
import { computed, ref, useSlots } from "vue";

/**
 * 示例卡片：预览与代码放在同一张卡里。
 * @description 文档里的示例用 <Demo> 包住真实组件；紧跟其后的 ```vue 代码块
 * 由 .vitepress/plugins/demo-code.ts 在 markdown 阶段塞进 #code 插槽，
 * 于是「长什么样」和「怎么写」始终挨在一起，还能一键复制。
 */
const props = withDefaults(defineProps<{
    /** 示例名，显示在卡片左上角 */
    label?: string;
    /** 内容对齐方式 */
    align?: "start" | "center" | "end";
    /** 使用凹陷底色，适合看浅色控件 */
    sunken?: boolean;
    /** 纵向排列 */
    column?: boolean;
    /** 代码面板默认展开 */
    open?: boolean;
}>(), {
    label: undefined,
    align: "start",
    sunken: false,
    column: false,
    open: false
});

const slots = useSlots();
/** 有没有配套代码：只有配对成功的示例才出工具条 */
const hasCode = computed(() => Boolean(slots.code));
const expanded = ref(props.open);
const copied = ref(false);
const codeEl = ref<HTMLElement | null>(null);

/**
 * 复制示例源码。
 * @description 从渲染后的 <pre> 里取纯文本，拿到的是读者看到的同一份代码，
 * 不受源码里缩进写法影响；剪贴板不可用时静默失败，不打断阅读。
 */
async function copyCode(): Promise<void> {
    const text = codeEl.value?.querySelector("pre")?.textContent ?? "";
    if (!text.trim()) return;
    try {
        await navigator.clipboard.writeText(text.replace(/\n+$/, "\n"));
        copied.value = true;
        window.setTimeout(() => {
            copied.value = false;
        }, 1600);
    } catch {
        copied.value = false;
    }
}
</script>

<template>
    <div class="ef-demo">
        <div
            v-if="label || hasCode"
            class="ef-demo__bar"
        >
            <span
                v-if="label"
                class="ef-demo__label"
            >{{ label }}</span>
            <span
                v-else
                class="ef-demo__label"
            >示例</span>
            <div
                v-if="hasCode"
                class="ef-demo__actions"
            >
                <button
                    type="button"
                    class="ef-demo__action"
                    @click="copyCode"
                >
                    {{ copied ? "已复制" : "复制代码" }}
                </button>
                <button
                    type="button"
                    class="ef-demo__action ef-demo__action--toggle"
                    :aria-expanded="expanded"
                    @click="expanded = !expanded"
                >
                    {{ expanded ? "收起代码" : "查看代码" }}
                </button>
            </div>
        </div>
        <div
            class="ef-demo__stage"
            :class="[
                `ef-demo__stage--${align}`,
                { 'ef-demo__stage--sunken': sunken, 'ef-demo__stage--column': column }
            ]"
        >
            <!-- 组件可能读取 window，示例只在客户端渲染，避免 SSR 阶段报错 -->
            <ClientOnly>
                <slot />
            </ClientOnly>
        </div>
        <div
            v-if="hasCode"
            v-show="expanded"
            ref="codeEl"
            class="ef-demo__code"
        >
            <slot name="code" />
        </div>
    </div>
</template>

<style scoped>
.ef-demo {
    margin: 16px 0 24px;
    border: 1px solid var(--ef-line);
}

.ef-demo__bar {
    display: flex;
    gap: 12px;
    align-items: center;
    justify-content: space-between;
    min-height: 36px;
    padding: 0 8px 0 16px;
    background: var(--ef-surface-muted);
    border-bottom: 1px solid var(--ef-line);
}

.ef-demo__label {
    overflow: hidden;
    color: var(--ef-ink-tertiary);
    font-family: var(--font-tech);
    font-size: var(--text-micro);
    letter-spacing: var(--tracking-label);
    text-overflow: ellipsis;
    text-transform: uppercase;
    white-space: nowrap;
}

.ef-demo__actions {
    display: flex;
    flex-shrink: 0;
    gap: 4px;
}

.ef-demo__action {
    padding: 4px 8px;
    color: var(--ef-ink-secondary);
    font-family: var(--font-tech);
    font-size: var(--text-micro);
    letter-spacing: 0.08em;
    cursor: pointer;
    background: transparent;
    border: 0;
}

.ef-demo__action:hover {
    color: var(--ef-ink);
    background: var(--ef-surface);
}

.ef-demo__action:focus-visible {
    outline: 2px solid var(--ef-focus);
    outline-offset: 1px;
}

.ef-demo__stage {
    position: relative;
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
    align-items: center;
    padding: 24px;
    color: var(--ef-ink);
    background-color: var(--ef-surface);
    background-image: radial-gradient(
        circle,
        color-mix(in srgb, var(--ef-ink) 8%, transparent) 1px,
        transparent 1.5px
    );
    background-size: 16px 16px;
}

.ef-demo__stage--sunken {
    background-color: var(--ef-surface-sunken);
}

.ef-demo__stage--center {
    justify-content: center;
}

.ef-demo__stage--end {
    justify-content: flex-end;
}

.ef-demo__stage--column {
    flex-direction: column;
    align-items: stretch;
}

.ef-demo__code {
    border-top: 1px solid var(--ef-line);
}

.ef-demo__code :deep(div[class*="language-"]) {
    margin: 0;
    border-radius: 0;
}

/* 代码块自带一份复制按钮与语言标签，卡片工具条已经有了，这里隐藏避免重复 */
.ef-demo__code :deep(.copy),
.ef-demo__code :deep(.lang) {
    display: none;
}

.ef-demo__code :deep(pre) {
    /* 卡片里的代码通常只有几行到几十行：给一个上限并允许内部滚动，不要把卡片撑破 */
    max-height: 420px;
    padding: 14px 18px;
    margin: 0;
    overflow: auto;
    font-size: 13px;
    line-height: 1.6;
}

/* 行号在演示卡片里没有价值，还会和自绘工具条抢位置，直接收掉 */
.ef-demo__code :deep(.line-numbers-mode) {
    padding-left: 0;
}

.ef-demo__code :deep(.line-numbers-wrapper) {
    display: none;
}
</style>
