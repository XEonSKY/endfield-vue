---
title: 文件上传 FileUpload
description: 选文件或者把文件拖进来：真实 input[type=file]、按类型大小个数把关、文件行可显示进度与状态。
---

<script setup lang="ts">
import { ref } from "vue";

const single = ref<File[]>([]);
const many = ref<File[]>([]);
const smFiles = ref<File[]>([]);
const invalidFiles = ref<File[]>([]);
const disabledFiles = ref<File[]>([]);
const message = ref("");
const noop = (): void => {
    // 示例里不真的删
};

function onReject(rejections: { file: File; reason: string }[]): void {
    message.value = rejections.map((item) => `${item.file.name} 没有加进来`).join("；");
}
</script>

# 文件上传 FileUpload

选文件，或者把文件拖进来。它只管"选"和"列"——发请求、算进度是使用方的事。

## 单个文件

里面是一个真的 `<input type="file">`，铺满整个投放区：点哪儿都是打开系统的文件框，键盘聚焦后按空格或回车也一样。文件拖到上面时线变成实线、四角出现取景角、字换成"松开，放进来"。

<Demo label="单个文件">
    <div style="width: 420px">
        <EfFileUpload
            v-model:value="single"
            accept=".pdf,.png"
            :max-size="5 * 1024 * 1024"
            description="PDF 或 PNG，单个不超过 5 MB"
            aria-label="交接附件"
        />
    </div>
</Demo>

## 多个与把关

`accept` 收类型，`maxSize` 限单个大小，`maxFiles` 限个数；同一个文件不重复加。没收的不会静悄悄地消失：投放区下面出一行错误色的说明，同时抛出 `reject`。

<Demo label="多个与限制">
    <div style="width: 420px">
        <EfFileUpload
            v-model:value="many"
            multiple
            accept="image/*,.pdf"
            :max-size="10 * 1024 * 1024"
            :max-files="3"
            description="图片或 PDF，单个不超过 10 MB，最多 3 个"
            aria-label="附件"
            @reject="onReject"
        />
        <p style="margin: 8px 0 0; color: var(--ef-danger); font-size: var(--text-sm)">
            {{ message }}
        </p>
    </div>
</Demo>

## 文件行的状态

`EfFileItem` 单独导出：不经过投放区、只是列"已有的附件"时直接用它。`status="uploading"` 时行底一条进度条、大小的位置换成百分比；`done` 多一个成功图标；`error` 文件名下一行说明，还可以有"重试"。

<Demo label="文件行" column>
    <EfFileItem
        name="field-report.pdf"
        :size="1536 * 1024"
        remove-label="移除 field-report.pdf"
        @remove="noop"
    />
    <EfFileItem
        name="survey.png"
        :size="840 * 1024"
        status="uploading"
        :progress="62"
        remove-label="移除 survey.png"
        @remove="noop"
    />
    <EfFileItem
        name="archive.zip"
        :size="12 * 1024 * 1024"
        status="done"
        remove-label="移除 archive.zip"
        @remove="noop"
    />
    <EfFileItem
        name="broken.mp4"
        :size="0"
        status="error"
        error="连接中断，请重试"
        remove-label="移除 broken.mp4"
        @remove="noop"
        @retry="noop"
    />
</Demo>

## 一行高的小尺寸

`size="sm"` 把投放区压到 40px、文字收成一行，适合塞进筛选栏或面板标题条下面。拖拽与把关行为完全一致。

<Demo label="小尺寸">
    <div style="width: 420px">
        <EfFileUpload
            v-model:value="smFiles"
            size="sm"
            accept=".csv"
            description="仅 CSV"
            aria-label="导入清单"
        />
    </div>
</Demo>

## 错误与禁用

`invalid` 只把虚线改成错误色，仍然是虚线；`disabled` 之后拖进来也不收，原生文件框一起禁用。

<Demo label="错误与禁用" column>
    <div style="width: 420px">
        <EfFileUpload
            v-model:value="invalidFiles"
            invalid
            description="至少上传一份签字扫描件"
            aria-label="签字扫描件"
        />
    </div>
    <div style="width: 420px">
        <EfFileUpload
            v-model:value="disabledFiles"
            disabled
            description="本轮已截止，不能再补充附件"
            aria-label="已截止的附件"
        />
    </div>
</Demo>

## 不确定进度与链接行

`EfFileItem` 的 `status="uploading"` 不传 `progress` 时是不确定进度（一条来回的条），`href` 让文件名变成可点开的链接，`disabled` 只禁用移除钮。

<Demo label="文件行的边界" column>
    <EfFileItem
        name="terrain-scan.bin"
        status="uploading"
        :size="24 * 1024 * 1024"
        progress-label="terrain-scan.bin 的上传进度"
        remove-label="移除 terrain-scan.bin"
        @remove="noop"
    />
    <EfFileItem
        name="inspection-2024.pdf"
        :size="512 * 1024"
        href="#file-upload"
        remove-label="移除 inspection-2024.pdf"
    />
    <EfFileItem
        name="locked-report.pdf"
        :size="2048 * 1024"
        disabled
        remove-label="移除 locked-report.pdf"
        @remove="noop"
    />
</Demo>

## 用法

```vue
<script setup lang="ts">
import { ref } from "vue";
import { EfFileUpload, EfFileItem, type FileRejection } from "endfield-vue";

const files = ref<File[]>([]);
const progress = ref(0);

function onReject(rejections: FileRejection[]) {
    console.warn(rejections.map((item) => `${item.file.name}: ${item.reason}`));
}
</script>

<template>
    <EfFileUpload
        v-model:value="files"
        multiple
        accept=".pdf,image/*"
        :max-size="10 * 1024 * 1024"
        :max-files="5"
        name="attachments"
        description="PDF 或图片，单个不超过 10 MB，最多 5 个"
        aria-label="交接附件"
        @reject="onReject"
    >
        <!-- 选了就要传：自己画每一行，拿到进度就交给 FileItem -->
        <template #file="{ file, remove }">
            <EfFileItem
                :name="file.name"
                :size="file.size"
                status="uploading"
                :progress="progress"
                :remove-label="`移除${file.name}`"
                @remove="remove"
            />
        </template>
    </EfFileUpload>
</template>
```

## API

### Props（FileUpload）

| 名称 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `value` | `File[]` | `undefined` | 受控的值，配合 `v-model:value` |
| `defaultValue` | `File[]` | `[]` | 非受控时的初始值 |
| `multiple` | `boolean` | `false` | 可以选几个；不开时新选的替掉原来的 |
| `accept` | `string` | — | 收哪些类型，写法和原生一样：`.pdf,image/*` |
| `maxSize` | `number` | — | 单个文件最大多少字节 |
| `maxFiles` | `number` | — | 最多几个（`multiple` 时） |
| `name` | `string` | — | 表单字段名：列表里的文件随表单提交 |
| `title` | `string` | `"把文件拖到这里，或者"` | 投放区第一行字 |
| `browseLabel` | `string` | `"选择文件"` | 带下划线的那几个字 |
| `dropLabel` | `string` | `"松开，放进来"` | 拖到上面时换成的字 |
| `description` | `string` | — | 第二行：把限制写清楚 |
| `size` | `"sm" \| "md"` | `"md"` | md 两行；sm 是 40px 高的一行 |
| `invalid` | `boolean` | `false` | 错误态：线变红（仍是虚线） |
| `disabled` | `boolean` | `false` | 禁用；拖进来不收 |
| `required` | `boolean` | `false` | 必填：原生文件框的 `required` |
| `removeLabel` | `(name: string) => string` | `移除${name}` | 移除钮的可访问名称 |
| `labels` | `Partial<FileUploadLabels>` | — | 列表名称与没收时的那几句话，换哪句传哪句 |

`name`、`required`、`disabled` 与其余属性（`aria-label`、`data-*` 等）都会落到内部的原生 `<input type="file">` 上；`class` / `style` 给外框。

### Props（FileItem）

| 名称 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `name` | `string` | 必填 | 文件名；扩展名标签从它里面取，没有扩展名写 `FILE` |
| `size` | `number` | — | 大小，字节；不传不显示 |
| `status` | `"uploading" \| "done" \| "error"` | — | 不传只是列出来 |
| `progress` | `number` | — | uploading 时的进度 0 – 100；不传是不确定进度 |
| `error` | `string` | — | error 时的说明，写在文件名下一行 |
| `href` | `string` | — | 传了文件名就是链接 |
| `target` / `rel` | `string` | — | 链接属性 |
| `disabled` | `boolean` | `false` | 禁用移除与重试，整行降到禁用色 |
| `removeLabel` | `string` | `移除${name}` | 移除钮的可访问名称 |
| `retryLabel` | `string` | `"重试"` | 重试两个字 |
| `doneLabel` | `string` | `"已上传"` | done 时读屏多听到的一句 |
| `progressLabel` | `string` | `${name}的上传进度` | 进度条的可访问名称 |

### Emits

| 组件 | 名称 | 参数 | 说明 |
| --- | --- | --- | --- |
| FileUpload | `update:value` | `File[]` | 文件列表变化，配合 `v-model:value` |
| FileUpload | `change` | `File[]` | 与 `update:value` 同一时刻抛出 |
| FileUpload | `reject` | `FileRejection[]` | 有文件没收：每个文件和原因 |
| FileItem | `remove` | — | 点了移除钮（没监听时不画叉） |
| FileItem | `retry` | — | 点了"重试"（没监听时不画） |

### Slots

| 名称 | 参数 | 说明 |
| --- | --- | --- |
| `file` | `{ file: File, index: number, remove: () => void }` | 自己画每个文件的那一行，通常是带进度 / 状态的 `EfFileItem` |

FileItem 没有插槽：它的三段结构（扩展名、文件名与说明、状态与按钮）由状态决定。

### 类型

```ts
type FileRejectReason = "type" | "size" | "count";
interface FileRejection {
    file: File;
    reason: FileRejectReason;
}
interface FileUploadLabels {
    /** 文件列表的可访问名称 */
    list: string;
    /** 选了几个：读屏的播报 */
    selected: (count: number) => string;
    /** 没收了几个：那一行说明的开头 */
    rejected: (count: number) => string;
    type: string;
    size: (limit: string) => string;
    count: (max: number) => string;
}
```

## 状态与交互

| 状态 | 投放区 | 文件行 |
| --- | --- | --- |
| 默认 | 凹陷底 + 1px 虚线 `line-strong` | `surface-muted` 底、40px 高 |
| 悬停 | 虚线加深到 `ink-secondary` | 无变化 |
| 键盘聚焦 | 2px 焦点环画在投放区上，内层 input 没有 outline | 移除钮自己带焦点环 |
| 拖拽经过 | 虚线变实线、四角取景角、字换成 `dropLabel` | — |
| `invalid` | 线变 `--ef-danger`，仍是虚线 | — |
| `disabled` | 字色禁用、线降到 `--ef-line`、不接收拖拽 | 移除 / 重试按钮 `disabled` |
| uploading | — | 行底进度条，大小位置换成百分比 |
| uploading 无 progress | — | 不确定进度条来回走 |
| done | — | 多一个成功图标，读屏多一句"已上传" |
| error | — | 文件名下一行错误说明；有 `@retry` 才画"重试" |

## 键盘

| 按键 | 行为 |
| --- | --- |
| `Tab` | 焦点按顺序到投放区、每一行的移除钮 / 重试钮 |
| `Enter` / `Space` | 焦点在投放区上时打开系统的文件框 |
| `Esc` | 关掉系统文件框（由浏览器处理） |
| 删除后 | 焦点落到下一行的移除钮；没有下一行就是上一行；一个都不剩就回到投放区 |

## 无障碍

- 投放区下面是一个真实 `<input type="file">`，可聚焦、可提交、能被读屏识别；`aria-label` 请传给它（会落在 input 上）。
- 禁用的类型、必填、字段名都是原生的：禁用时读屏会读出"不可用"，`required` 会参与表单校验。
- 没收的文件用 `aria-live="polite"` 报出（"N 个文件没有加进来：某某 类型不对"），不会静默失败。
- 文件列表是带 `aria-label` 的 `<ul>`，每个文件一行；移除钮是纯图标按钮，必须有 `removeLabel`。
- 进度条是 `role="progressbar"`，名称来自 `progressLabel`；不确定进度时不输出 `aria-valuenow`。

## 设计说明

- **投放区**是"空状态"的虚线框 + 输入框的凹陷底：`surface-sunken` 底、1px `line-strong` 虚线、直角。悬停时线加深；键盘聚焦时焦点环画在投放区上（那个原生 input 看不见）。
- **拖到上面**三样一起变，不只靠颜色：线变成实线、四角出现取景角（"正在瞄准"）、字换成"松开，放进来"。
- **选的、拖进来的、删掉之后剩下的都会写回那个原生输入框**——表单提交的就是下面列出来的那几个。禁用的字色、必填、名称都是原生的。
- **文件行** 40px 高、直角、`surface-muted` 底。前面的扩展名是一个直角标签（填充反转、`font-tech`、加粗、大写；没有扩展名写 `FILE`），文件名过长截断、完整的在 `title` 里，大小用 `font-tech` 等宽。
- **移除之后焦点有去处**：落到下一行的移除钮上，没有下一行就是上一行，一个都不剩就回到投放区。
- 没有做发请求、分片、断点续传、缩略图、从剪贴板粘贴、收整个文件夹。

## 相关

- [字段 Field](/components/field)：上传字段同样需要标签、帮助与错误关联，包一层即可。
- [面板 Panel](/components/panel)：附件列表常放在右侧面板里，文件行可直接复用。
- [按钮 Button](/components/button)：提交与取消放在列表下方，不要塞进每一行。
