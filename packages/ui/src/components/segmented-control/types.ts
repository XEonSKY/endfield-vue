import type { ComputedRef, InjectionKey } from "vue";

/** 分段选择的三档尺寸，与输入框一致 */
export type SegmentedControlSize = "sm" | "md" | "lg";

/** 轨道画法，与输入框一致 */
export type SegmentedControlVariant = "sunken" | "outline";

/** 分段选择向下提供的状态 */
export interface SegmentedContext {
    name: string;
    value: ComputedRef<string | undefined>;
    select: (value: string) => void;
    size: ComputedRef<SegmentedControlSize>;
    disabled: ComputedRef<boolean>;
    required: ComputedRef<boolean>;
    invalid: ComputedRef<boolean>;
}

/** 分段选择注入键 */
export const SEGMENTED_CONTEXT: InjectionKey<SegmentedContext> = Symbol("ef-segmented");
