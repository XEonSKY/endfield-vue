/** 三档尺寸，和输入框一致 */
export type TagInputSize = "sm" | "md" | "lg";

/** 外框的画法，和输入框一致 */
export type TagInputVariant = "sunken" | "outline";

/** 一个词没加成的原因：已经有了、到了上限、没过 validate */
export type TagInputRejectReason = "duplicate" | "max" | "invalid";

/** 读屏听到的那几句话，换哪句传哪句 */
export interface TagInputLabels {
    /** 框里现在有哪些，作为输入框的补充说明 */
    summary: (tags: readonly string[]) => string;
    added: (tag: string) => string;
    removed: (tag: string) => string;
    duplicate: (tag: string) => string;
    max: (max: number) => string;
}
