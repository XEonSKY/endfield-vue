import type { ComputedRef, InjectionKey } from "vue";

/** 单选组向下提供的状态 */
export interface RadioGroupContext {
    /** 组内共用的字段名，浏览器据此把方向键与选中限定在一组里 */
    name: string;
    /** 当前选中的值 */
    value: ComputedRef<string | undefined>;
    /** 选中一个值 */
    select: (value: string) => void;
    disabled: ComputedRef<boolean>;
    required: ComputedRef<boolean>;
    invalid: ComputedRef<boolean>;
}

/** 单选组注入键 */
export const RADIO_GROUP: InjectionKey<RadioGroupContext> = Symbol("ef-radio-group");

/** 单选组的排列方向 */
export type RadioGroupOrientation = "vertical" | "horizontal";
