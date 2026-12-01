/** 投放区的两档尺寸：md 两行、sm 一行 */
export type FileUploadSize = "sm" | "md";

/** 没收的原因：类型不对、太大、个数超了 */
export type FileRejectReason = "type" | "size" | "count";

/** 一个被没收的文件和原因 */
export interface FileRejection {
    file: File;
    reason: FileRejectReason;
}

/** 文件列表的名称、没收时的那几句话 */
export interface FileUploadLabels {
    /** 文件列表的可访问名称 */
    list: string;
    /** 选了几个：读屏的播报 */
    selected: (count: number) => string;
    /** 没收了几个：那一行说明的开头 */
    rejected: (count: number) => string;
    /** 类型不对 */
    type: string;
    /** 超过多大 */
    size: (limit: string) => string;
    /** 超出个数上限 */
    count: (max: number) => string;
}

/** 文件行的状态：只是列出来、正在传、传完了、传失败了 */
export type FileItemStatus = "uploading" | "done" | "error";
