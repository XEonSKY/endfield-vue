<script setup lang="ts">
import { computed, getCurrentInstance } from "vue";
import { Close, StatusDanger, StatusSuccess } from "../../icons";
import { fileExtension, formatFileSize } from "./file";
import type { FileItemStatus } from "./types";

/**
 * 一个文件一行。对应 endfield-ui 的 FileItem。
 * @description 扩展名、文件名、大小、状态、移除钮。FileUpload 里每个文件默认渲染一行；
 * 也可以单独拿去列"已有的附件"。发请求、算进度由使用方给。
 */
const props = withDefaults(defineProps<{
    /** 文件名。前面的扩展名标签是从它里面取的 */
    name: string;
    /** 大小，字节 */
    size?: number;
    /** 传到哪一步了：不传只是列出来；uploading 行底一条进度条；done 多一个成功图标；error 文件名下一行说明 */
    status?: FileItemStatus;
    /** uploading 时的进度，0 – 100。不传就是不确定进度 */
    progress?: number;
    /** error 时的说明：写"怎么了、怎么办" */
    error?: string;
    /** 传了文件名就是链接：已有的附件可以点开 */
    href?: string;
    target?: string;
    rel?: string;
    disabled?: boolean;
    /** 移除钮的可访问名称，默认"移除某某" */
    removeLabel?: string;
    /** "重试"两个字 */
    retryLabel?: string;
    /** done 时读屏多听到的一句 */
    doneLabel?: string;
    /** 进度条的可访问名称 */
    progressLabel?: string;
}>(), {
    size: undefined,
    status: undefined,
    progress: undefined,
    error: undefined,
    href: undefined,
    target: undefined,
    rel: undefined,
    disabled: false,
    removeLabel: undefined,
    retryLabel: "重试",
    doneLabel: "已上传",
    progressLabel: undefined
});

const emit = defineEmits<{
    remove: [];
    retry: [];
}>();

const instance = getCurrentInstance();
/** 调用方给没给 @retry：没给就不画"重试"，免得点了没反应 */
const hasRetry = computed<boolean>(() => Boolean(instance?.vnode.props?.onRetry));
/** 调用方给没给 @remove：没给就只列出来，右端不画叉 */
const hasRemove = computed<boolean>(() => Boolean(instance?.vnode.props?.onRemove));

const extension = computed<string>(() => fileExtension(props.name) || "FILE");
const uploading = computed<boolean>(() => props.status === "uploading");
const failed = computed<boolean>(() => props.status === "error");
const isLink = computed<boolean>(() => props.href !== undefined);

const percent = computed<number | undefined>(() => {
    if (props.progress === undefined) {
        return undefined;
    }
    return Math.round(Math.min(Math.max(props.progress, 0), 100));
});

const meta = computed<string | null>(() => {
    if (uploading.value && percent.value !== undefined) {
        return `${percent.value}%`;
    }
    if (!uploading.value && props.size !== undefined) {
        return formatFileSize(props.size);
    }
    return null;
});

const label = computed<string>(() => props.removeLabel ?? `移除${props.name}`);
const progressName = computed<string>(() => props.progressLabel ?? `${props.name}的上传进度`);
</script>

<template>
    <div
        class="ef-file-item"
        :data-status="status"
        :data-disabled="disabled ? '' : undefined"
    >
        <span
            class="ef-file-item__extension"
            aria-hidden="true"
        >{{ extension }}</span>

        <span class="ef-file-item__body">
            <a
                v-if="isLink"
                class="ef-file-item__name ef-file-item__link ef-focus-ring"
                :href="href"
                :target="target"
                :rel="rel"
                :title="name"
            >{{ name }}</a>
            <span
                v-else
                class="ef-file-item__name"
                :title="name"
            >{{ name }}</span>
            <span
                v-if="failed && error"
                class="ef-file-item__error"
            >
                <StatusDanger
                    :size="12"
                    aria-hidden="true"
                />
                <span>{{ error }}</span>
            </span>
        </span>

        <span
            v-if="meta !== null"
            class="ef-file-item__meta"
        >{{ meta }}</span>
        <template v-if="status === 'done'">
            <StatusSuccess
                class="ef-file-item__success"
                :size="16"
                aria-hidden="true"
            />
            <span class="ef-file-item__sr">{{ doneLabel }}</span>
        </template>
        <button
            v-if="failed && hasRetry"
            type="button"
            class="ef-file-item__retry ef-focus-ring"
            :disabled="disabled"
            @click="emit('retry')"
        >
            {{ retryLabel }}
        </button>
        <button
            v-if="hasRemove"
            type="button"
            data-file-remove=""
            class="ef-file-item__remove"
            :aria-label="label"
            :disabled="disabled"
            @click="emit('remove')"
        >
            <Close :size="14" />
        </button>

        <span
            v-if="uploading"
            class="ef-file-item__progress"
            role="progressbar"
            :aria-label="progressName"
            :aria-valuenow="percent"
            aria-valuemin="0"
            aria-valuemax="100"
        >
            <span
                class="ef-file-item__bar"
                :class="{ 'is-indeterminate': percent === undefined }"
                :style="percent === undefined ? undefined : { width: `${percent}%` }"
            />
        </span>
    </div>
</template>

<style scoped>
.ef-file-item {
    position: relative;
    display: flex;
    min-width: 0;
    min-height: 2.5rem;
    align-items: center;
    gap: 12px;
    padding-left: 8px;
    overflow: hidden;
    font-size: var(--text-sm);
    color: var(--ef-ink);
    background-color: var(--ef-surface-muted);
}

.ef-file-item[data-disabled] {
    color: var(--ef-ink-disabled);
}

/* 扩展名：直角标签，填充反转 */
.ef-file-item__extension {
    display: flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    min-width: 2.5rem;
    height: 1.5rem;
    padding: 0 4px;
    font-family: var(--font-tech);
    font-size: var(--text-xs);
    font-weight: 700;
    color: var(--ef-ink-inverse);
    background-color: var(--ef-surface-inverse);
}

.ef-file-item[data-disabled] .ef-file-item__extension {
    color: var(--ef-ink-disabled);
}

.ef-file-item__body {
    display: flex;
    min-width: 0;
    flex: 1;
    flex-direction: column;
    padding: 6px 0;
}

.ef-file-item__name {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.ef-file-item__link {
    color: inherit;
    text-decoration: underline;
    text-underline-offset: 4px;
}

.ef-file-item__error {
    display: flex;
    align-items: flex-start;
    gap: 4px;
    font-size: var(--text-xs);
    color: var(--ef-danger);
}

.ef-file-item__error span {
    min-width: 0;
    overflow-wrap: anywhere;
}

.ef-file-item__meta {
    flex-shrink: 0;
    font-family: var(--font-tech);
    font-size: var(--text-xs);
    color: var(--ef-ink-secondary);
    font-variant-numeric: tabular-nums;
}

.ef-file-item[data-disabled] .ef-file-item__meta {
    color: var(--ef-ink-disabled);
}

.ef-file-item__success {
    flex-shrink: 0;
    color: var(--ef-success);
}

.ef-file-item__retry {
    flex-shrink: 0;
    padding: 0;
    font: inherit;
    font-weight: 500;
    color: var(--ef-ink);
    text-decoration: underline;
    text-underline-offset: 4px;
    cursor: pointer;
    background: transparent;
    border: 0;
}

.ef-file-item__retry:disabled {
    color: var(--ef-ink-disabled);
    cursor: not-allowed;
}

.ef-file-item__remove {
    display: flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    width: 2rem;
    height: 2rem;
    color: var(--ef-ink-secondary);
    cursor: pointer;
    background: transparent;
    border: 0;
    transition: color var(--duration-fast) var(--ease-standard),
        background-color var(--duration-fast) var(--ease-standard);
}

.ef-file-item__remove:hover:not(:disabled) {
    color: var(--ef-ink);
    background-color: var(--ef-line);
}

.ef-file-item__remove:focus-visible {
    outline: 2px solid var(--ef-focus);
    outline-offset: -2px;
}

.ef-file-item__remove:disabled {
    color: var(--ef-ink-disabled);
    cursor: not-allowed;
}

/* 进度条：贴着行底 */
.ef-file-item__progress {
    position: absolute;
    right: 0;
    bottom: 0;
    left: 0;
    height: 4px;
    overflow: hidden;
    background-color: var(--ef-line);
}

.ef-file-item__bar {
    display: block;
    height: 100%;
    background-color: var(--ef-action);
    transition: width var(--duration-fast) var(--ease-standard);
}

.ef-file-item__bar.is-indeterminate {
    width: 100%;
    background-color: var(--ef-ink-disabled);
    animation: ef-file-indeterminate 1s var(--ease-standard) infinite;
}

.ef-file-item__sr {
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

@keyframes ef-file-indeterminate {
    from {
        translate: -100% 0;
    }

    to {
        translate: 100% 0;
    }
}
</style>
