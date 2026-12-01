<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useAttrs, watch } from "vue";
import { useDropZone, usePreferredReducedMotion } from "@vueuse/core";
import { StatusDanger, Upload } from "../../icons";
import EfFileItem from "./EfFileItem.vue";
import { formatFileSize, matchesAccept, sameFile } from "./file";
import type { FileRejection, FileUploadLabels, FileUploadSize } from "./types";

/**
 * 文件上传。对应 endfield-ui 的 FileUpload。
 * @description 选文件，或者把文件拖进来。它只管"选"和"列"——发请求、算进度是使用方的事。
 * 里面是一个真的 <input type="file">，铺满整个投放区：点哪儿都是打开系统的文件框。
 * 按类型、大小、个数把关；没收的会写在投放区下面，读屏也会播报。
 */
defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<{
    /** 受控的值 */
    value?: File[];
    /** 非受控时的初始值 */
    defaultValue?: File[];
    /** 可以选几个。不开时新选的替掉原来的 */
    multiple?: boolean;
    /** 收哪些类型，写法和原生的一样：.pdf,image/* */
    accept?: string;
    /** 单个文件最大多少字节 */
    maxSize?: number;
    /** 最多几个（multiple 时） */
    maxFiles?: number;
    /** 表单字段名：列表里的文件随表单提交 */
    name?: string;
    /** 投放区的第一行字，后面跟着 browseLabel */
    title?: string;
    /** 带下划线的那几个字 */
    browseLabel?: string;
    /** 文件拖到上面时换成的字 */
    dropLabel?: string;
    /** 第二行：把限制写清楚——"PDF 或图片，单个不超过 10 MB" */
    description?: string;
    /** md 两行（默认）；sm 是 40px 高的一行 */
    size?: FileUploadSize;
    /** 错误态：线变红（仍是虚线） */
    invalid?: boolean;
    disabled?: boolean;
    required?: boolean;
    /** 移除钮的可访问名称，拿到的是文件名 */
    removeLabel?: (name: string) => string;
    /** 文件列表的名称、没收时的那几句话，换哪句传哪句 */
    labels?: Partial<FileUploadLabels>;
}>(), {
    value: undefined,
    defaultValue: () => [],
    multiple: false,
    accept: undefined,
    maxSize: undefined,
    maxFiles: undefined,
    name: undefined,
    title: "把文件拖到这里，或者",
    browseLabel: "选择文件",
    dropLabel: "松开，放进来",
    description: undefined,
    size: "md",
    invalid: false,
    disabled: false,
    required: false,
    removeLabel: (name: string) => `移除${name}`,
    labels: undefined
});

const emit = defineEmits<{
    "update:value": [files: File[]];
    change: [files: File[]];
    /** 有文件没收：拿到每个文件和原因 */
    reject: [rejections: FileRejection[]];
}>();

const DEFAULT_LABELS: FileUploadLabels = {
    list: "已选的文件",
    selected: (count) => (count === 0 ? "没有文件" : `已选 ${count} 个文件`),
    rejected: (count) => `${count} 个文件没有加进来`,
    type: "类型不对",
    size: (limit) => `超过 ${limit}`,
    count: (max) => `超出个数上限（最多 ${max} 个）`
};

const attrs = useAttrs();
const zoneRef = ref<HTMLElement | null>(null);
const inputRef = ref<HTMLInputElement | null>(null);
const listRef = ref<HTMLUListElement | null>(null);

const labels = computed<FileUploadLabels>(() => ({ ...DEFAULT_LABELS, ...props.labels }));

const innerFiles = ref<File[]>([...props.defaultValue]);
const currentFiles = computed<File[]>(() =>
    props.value !== undefined ? props.value : innerFiles.value
);

const rejections = ref<FileRejection[]>([]);
/** 每加一次、删一次就把列表写回原生输入框一次（值没变也要写） */
const revision = ref(0);

/** 减少动态效果：删掉的文件不等退场，当场从列表里拿掉 */
const reduced = usePreferredReducedMotion();

/** 列表里的一行；leaving 的已经不在 currentFiles 里了，内容留着把退场走完 */
type FileRow = {
    key: string;
    file: File;
    leaving: boolean;
};

/** 列表的渲染快照：受控 props 把值改掉之后，离开的那一行还要留到动画结束 */
const rows = ref<FileRow[]>([]);
/** 每一行的退场计时；同一个文件又被加回来时撤销 */
const leaveTimers = new Map<string, ReturnType<typeof setTimeout>>();

/** 拖拽用 VueUse 的 useDropZone：进入 / 离开 / 放下都由它管，这里只读"文件在上方" */
const { isOverDropZone } = useDropZone(zoneRef, {
    dataTypes: ["Files"],
    onDrop: (files) => {
        if (props.disabled || !files || files.length === 0) {
            return;
        }
        add(files);
    }
});

const dragging = computed<boolean>(() => !props.disabled && isOverDropZone.value);

const rejectSummary = computed<string>(() => {
    const detail = rejections.value
        .map((rejection) => `${rejection.file.name} ${reasonText(rejection)}`)
        .join("；");
    return `${labels.value.rejected(rejections.value.length)}：${detail}`;
});

const inputAttrs = computed(() => {
    const { class: _class, style: _style, ...rest } = attrs;
    return rest;
});

/** 列表里认一个文件靠的那串字 */
function fileKey(file: File): string {
    return `${file.name}-${file.size}-${file.lastModified}`;
}

/**
 * 把当前文件合进渲染快照。
 * @description 新的一份按现在的顺序来；被删掉的插回它原来挨着的那一项后面，
 * 带着 leaving 留到退场结束。这一次同时有新增的（整批换掉、单文件替换）不留，
 * 免得旧行和新行叠在一起闪一下。
 * @param files 当前的受控 / 非受控文件
 */
function mergeRows(files: File[]): void {
    const keys = files.map(fileKey);
    const now = new Set(keys);
    const next: FileRow[] = files.map((file, index) => ({
        key: keys[index],
        file,
        leaving: false
    }));
    const grew = keys.some((key) => !rows.value.some((row) => row.key === key));
    let anchor: string | null = null;
    for (const row of rows.value) {
        if (now.has(row.key)) {
            anchor = row.key;
            continue;
        }
        if (!row.leaving && grew) {
            continue;
        }
        const at = anchor === null ? -1 : next.findIndex((item) => item.key === anchor);
        next.splice(at + 1, 0, { ...row, leaving: true });
        anchor = row.key;
    }
    rows.value = next;
    for (const row of next) {
        if (row.leaving && !leaveTimers.has(row.key)) {
            scheduleLeave(row.key);
        }
    }
    // 退场途中又被加回来的：撤销计时，行已经在上面按当前文件重建好了
    for (const [key, timer] of leaveTimers) {
        if (!now.has(key)) {
            continue;
        }
        clearTimeout(timer);
        leaveTimers.delete(key);
    }
}

/**
 * 退场时长：直接读动效令牌，和行的 CSS 过渡用同一份数字。
 * @description 读不到（服务端渲染、令牌缺失）时按 0 处理，当场收尾，
 * 不会留下一个永远在退场的行。
 * @returns 毫秒数
 */
function leaveDuration(): number {
    if (typeof window === "undefined") {
        return 0;
    }
    const raw = getComputedStyle(document.documentElement)
        .getPropertyValue("--duration-fast")
        .trim();
    const value = Number.parseFloat(raw);
    return Number.isFinite(value) ? value : 0;
}

/**
 * 等退场走完再从快照里拿掉这一行；减少动态效果时当场拿掉。
 * @param key 行的标识
 */
function scheduleLeave(key: string): void {
    if (reduced.value === "reduce") {
        rows.value = rows.value.filter((row) => row.key !== key);
        return;
    }
    leaveTimers.set(key, setTimeout(() => {
        leaveTimers.delete(key);
        rows.value = rows.value.filter((row) => row.key !== key);
    }, leaveDuration()));
}

function reasonText({ reason }: FileRejection): string {
    if (reason === "type") {
        return labels.value.type;
    }
    if (reason === "size") {
        return labels.value.size(formatFileSize(props.maxSize ?? 0));
    }
    return labels.value.count(props.multiple ? (props.maxFiles ?? 0) : 1);
}

function commit(next: File[]): void {
    innerFiles.value = next;
    emit("update:value", next);
    emit("change", next);
}

/** 每加一次、删一次都把列表写回原生输入框：表单提交的就是下面列出来的那几个 */
function syncInput(): void {
    const input = inputRef.value;
    if (!input || typeof DataTransfer === "undefined") {
        return;
    }
    try {
        const transfer = new DataTransfer();
        for (const file of currentFiles.value) {
            transfer.items.add(file);
        }
        input.files = transfer.files;
    } catch {
        // 写不回去的环境里表单提交的是最后一次选的，列表照常显示
    }
}

function applyFocus(): void {
    const index = pendingFocus;
    if (index === null) {
        return;
    }
    pendingFocus = null;
    // 正在退场的行里也有移除钮：它已经不算数了，焦点不能落进去
    const buttons = listRef.value?.querySelectorAll<HTMLElement>(
        ".ef-file-upload__row:not([data-leaving]) [data-file-remove]"
    ) ?? [];
    const target = buttons[Math.min(index, buttons.length - 1)];
    if (target) {
        target.focus();
    } else {
        inputRef.value?.focus();
    }
}

let pendingFocus: number | null = null;

/** 只收合格的：类型、大小、个数，同一个文件不重复加 */
function add(incoming: readonly File[]): void {
    const rejected: FileRejection[] = [];
    let next = props.multiple ? [...currentFiles.value] : [];
    for (const file of incoming) {
        if (!matchesAccept(file, props.accept)) {
            rejected.push({ file, reason: "type" });
        } else if (props.maxSize !== undefined && file.size > props.maxSize) {
            rejected.push({ file, reason: "size" });
        } else if (!props.multiple) {
            // 只收一个：第一个合格的替掉原来的，再多的算超了
            if (next.length === 0) {
                next = [file];
            } else {
                rejected.push({ file, reason: "count" });
            }
        } else if (next.some((existing) => sameFile(existing, file))) {
            // 同一个文件不重复加，也不算错
        } else if (props.maxFiles !== undefined && next.length >= props.maxFiles) {
            rejected.push({ file, reason: "count" });
        } else {
            next.push(file);
        }
    }
    // 只收一个、这次又一个合格的都没有：原来的留着
    if (!props.multiple && next.length === 0) {
        next = [...currentFiles.value];
    }

    const changed =
        next.length !== currentFiles.value.length ||
        next.some((file, index) => file !== currentFiles.value[index]);
    if (changed) {
        commit(next);
    }
    rejections.value = rejected;
    revision.value += 1;
    if (rejected.length > 0) {
        emit("reject", rejected);
    }
}

/**
 * 删掉一个文件。
 * @description 数据当场更新；快照里把它标成 leaving，等退场动画走完再摘掉。
 * @param key 文件的标识
 */
function removeByKey(key: string): void {
    const index = currentFiles.value.findIndex((file) => fileKey(file) === key);
    if (index < 0) {
        return;
    }
    pendingFocus = index;
    commit(currentFiles.value.filter((_, position) => position !== index));
    rejections.value = [];
    revision.value += 1;
    void nextTick(applyFocus);
}

function onChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    add([...(input.files ?? [])]);
}

watch(currentFiles, (files) => {
    mergeRows(files);
}, { immediate: true });

watch([currentFiles, revision], () => {
    syncInput();
}, { flush: "post" });

onMounted(() => {
    syncInput();
});

onBeforeUnmount(() => {
    for (const timer of leaveTimers.values()) {
        clearTimeout(timer);
    }
    leaveTimers.clear();
});
</script>

<template>
    <div
        class="ef-file-upload"
        :class="attrs.class"
        :style="attrs.style as any"
        :data-size="size"
        :data-invalid="invalid ? '' : undefined"
    >
        <div
            ref="zoneRef"
            class="ef-file-upload__zone"
            :data-size="size"
            :data-dragging="dragging ? '' : undefined"
            :data-disabled="disabled ? '' : undefined"
            :data-invalid="invalid ? '' : undefined"
        >
            <Upload
                class="ef-file-upload__icon"
                :size="size === 'sm' ? 20 : 24"
                aria-hidden="true"
            />
            <span class="ef-file-upload__text">
                <span class="ef-file-upload__title">
                    <template v-if="dragging">
                        {{ dropLabel }}
                    </template>
                    <template v-else>
                        {{ title }}<span class="ef-file-upload__browse">{{ browseLabel }}</span>
                    </template>
                </span>
                <span
                    v-if="description"
                    class="ef-file-upload__description"
                >{{ description }}</span>
            </span>

            <!-- 拖到上面时的取景角：正在瞄准 -->
            <span
                v-if="dragging"
                class="ef-file-upload__brackets ef-corner-brackets"
                aria-hidden="true"
            />

            <!-- 真的文件输入框，看不见，铺满投放区：点哪儿都是它 -->
            <input
                ref="inputRef"
                v-bind="inputAttrs"
                class="ef-file-upload__input"
                type="file"
                :name="name"
                :multiple="multiple"
                :accept="accept"
                :disabled="disabled"
                :required="required"
                :aria-invalid="invalid || undefined"
                title=""
                @change="onChange"
            >
        </div>

        <!-- 这一行是播报给读屏的状态区，元素本身要一直在 -->
        <div
            class="ef-file-upload__status"
            aria-live="polite"
        >
            <p
                v-if="rejections.length > 0"
                class="ef-file-upload__reject"
            >
                <StatusDanger
                    :size="16"
                    aria-hidden="true"
                />
                <span>{{ rejectSummary }}</span>
            </p>
        </div>

        <ul
            v-if="rows.length > 0"
            ref="listRef"
            class="ef-file-upload__list"
            :aria-label="labels.list"
            :data-emptying="currentFiles.length === 0 ? '' : undefined"
        >
            <li
                v-for="row in rows"
                :key="row.key"
                class="ef-file-upload__row"
                :data-leaving="row.leaving ? '' : undefined"
                :inert="row.leaving || undefined"
                :aria-hidden="row.leaving ? 'true' : undefined"
            >
                <slot
                    name="file"
                    :file="row.file"
                    :index="currentFiles.indexOf(row.file)"
                    :remove="() => removeByKey(row.key)"
                >
                    <EfFileItem
                        :name="row.file.name"
                        :size="row.file.size"
                        :disabled="disabled"
                        :remove-label="removeLabel(row.file.name)"
                        @remove="removeByKey(row.key)"
                    />
                </slot>
            </li>
        </ul>

        <span
            class="ef-file-upload__sr"
            aria-live="polite"
        >{{ labels.selected(currentFiles.length) }}</span>
    </div>
</template>

<style scoped>
.ef-file-upload {
    display: flex;
    min-width: 0;
    flex-direction: column;
    gap: 8px;
    color: var(--ef-ink);
}

.ef-file-upload__zone {
    position: relative;
    display: flex;
    align-items: center;
    cursor: pointer;
    background-color: var(--ef-surface-sunken);
    border: 1px dashed var(--ef-line-strong);
    transition: border-color var(--duration-fast) var(--ease-standard),
        border-style var(--duration-fast) var(--ease-standard);
}

.ef-file-upload__zone[data-size="md"] {
    gap: 12px;
    padding: 16px;
}

.ef-file-upload__zone[data-size="sm"] {
    min-height: 2.5rem;
    flex-wrap: wrap;
    gap: 4px 12px;
    padding: 8px 12px;
    font-size: var(--text-sm);
}

.ef-file-upload__zone:hover:not([data-disabled]):not([data-dragging]) {
    border-color: var(--ef-ink-secondary);
}

/* 焦点环画在投放区上：里面那个原生 input 是看不见的 */
.ef-file-upload__zone:focus-within {
    outline: 2px solid var(--ef-focus);
    outline-offset: 2px;
}

.ef-file-upload__zone[data-dragging] {
    border-style: solid;
    border-color: var(--ef-ink);
}

.ef-file-upload__zone[data-invalid] {
    border-color: var(--ef-danger);
}

.ef-file-upload__zone[data-disabled] {
    color: var(--ef-ink-disabled);
    cursor: not-allowed;
    border-color: var(--ef-line);
}

.ef-file-upload__icon {
    flex-shrink: 0;
    color: var(--ef-ink-secondary);
    transition:
        color var(--duration-fast) var(--ease-standard),
        translate var(--duration-fast) var(--ease-standard);
}

/* 文件悬在投放区上时图标抬 2px：和取景角一起表示"正等着放下" */
.ef-file-upload__zone[data-dragging] .ef-file-upload__icon {
    translate: 0 -2px;
}

.ef-file-upload__zone[data-disabled] .ef-file-upload__icon {
    color: var(--ef-ink-disabled);
}

.ef-file-upload__text {
    display: flex;
    min-width: 0;
    flex-direction: column;
    gap: 2px;
}

.ef-file-upload__zone[data-size="sm"] .ef-file-upload__text {
    flex: 1;
    flex-direction: row;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 0 12px;
}

.ef-file-upload__title {
    font-weight: 500;
}

.ef-file-upload__browse {
    margin-left: 4px;
    text-decoration: underline;
    text-underline-offset: 4px;
}

.ef-file-upload__description {
    font-size: var(--text-sm);
    color: var(--ef-ink-secondary);
}

.ef-file-upload__zone[data-disabled] .ef-file-upload__description {
    color: var(--ef-ink-disabled);
}

/* 拖到上面时的取景角 */
.ef-file-upload__brackets {
    --bracket-color: var(--ef-ink);
    --bracket-offset: 0px;
    position: absolute;
    inset: 6px;
    pointer-events: none;
}

.ef-file-upload__brackets::after {
    animation: ef-bracket-in var(--duration-base) var(--ease-exit);
}

/* 真的文件输入框：铺满投放区，自己看不见 */
.ef-file-upload__input {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    cursor: inherit;
    opacity: 0;
    outline: none;
}

.ef-file-upload__input:focus-visible {
    outline: none;
}

/* 禁用时让开：拖放的事件要落到投放区上，由它拦下，免得浏览器自己去打开那个文件 */
.ef-file-upload__input:disabled {
    pointer-events: none;
}

.ef-file-upload__status:empty {
    display: none;
}

.ef-file-upload__reject {
    display: flex;
    align-items: flex-start;
    gap: 6px;
    margin: 0;
    font-size: var(--text-sm);
    color: var(--ef-danger);
}

.ef-file-upload__reject > span {
    min-width: 0;
    overflow-wrap: anywhere;
}

.ef-file-upload__list {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 0;
    margin: 0;
    list-style: none;
    transition: margin var(--duration-fast) var(--ease-standard);
}

/* 最后一行也在收了：列表和上面之间那 8px 跟着收，卸载的那一刻后面的内容不跳 */
.ef-file-upload__list[data-emptying] {
    margin-top: -8px;
}

/*
 * 行高用网格行收放：平时 1fr，退场时收到 0fr，行距和淡出一起走。
 * 内容由使用方通过 #file 给，可能更高；内层一律允许缩到 0，收的时候裁掉。
 */
.ef-file-upload__row {
    display: grid;
    min-width: 0;
    grid-template-rows: 1fr;
    animation: ef-file-row-in var(--duration-fast) var(--ease-standard);
    transition:
        grid-template-rows var(--duration-fast) var(--ease-standard),
        margin var(--duration-fast) var(--ease-standard),
        opacity var(--duration-fast) var(--ease-standard);
}

.ef-file-upload__row > :deep(*) {
    min-height: 0;
}

.ef-file-upload__row[data-leaving] {
    grid-template-rows: 0fr;
    margin-bottom: -4px;
    overflow: hidden;
    opacity: 0;
}

/* 收的时候裁掉放不下的那一段；平时不裁，行里的焦点环要画得出去 */
.ef-file-upload__row[data-leaving] > :deep(*) {
    overflow: hidden;
}

@keyframes ef-file-row-in {
    from {
        opacity: 0;
    }
}

.ef-file-upload__sr {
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
</style>
