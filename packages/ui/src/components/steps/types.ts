import type { ComputedRef, InjectionKey } from "vue";

/** 步骤条的排列方向 */
export type StepsOrientation = "horizontal" | "vertical";

/** 步骤条的两档尺寸 */
export type StepsSize = "sm" | "md";

/** 每一步由位置算出来的状态 */
export type StepStatus = "done" | "current" | "upcoming";

/** 读屏听到的状态文字；未到的步骤不另说 */
export interface StepStatusLabels {
    done: string;
    current: string;
    invalid: string;
}

/** Steps 与 Step 之间的小协议 */
export interface StepsContext {
    /** 登记一步，返回它在模板里的位置 */
    register: (id: symbol) => void;
    /** 步卸载时注销 */
    unregister: (id: symbol) => void;
    /** 当前步的位置，未知时是 -1 */
    indexOf: (id: symbol) => number;
    /** 走到了第几步 */
    current: ComputedRef<number>;
    orientation: StepsOrientation;
    size: StepsSize;
    labels: ComputedRef<StepStatusLabels>;
}

export const STEPS_KEY: InjectionKey<StepsContext> = Symbol("ef-steps");
