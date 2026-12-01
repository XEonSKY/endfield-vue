import type { ComputedRef, InjectionKey } from "vue";

/** Schedule 下发给自己几条轨的上下文 */
export interface ScheduleContextValue {
    /** 第一天，YYYY-MM-DD */
    start: string;
    /** 一共几天 */
    days: number;
    /**
     * 读屏听到的起止日期怎么说。
     * @param start 起点
     * @param end 终点（包含）
     * @returns 一句可朗读的日期范围
     */
    describe: (start: string, end: string) => string;
}

/** Schedule 上下文的注入键 */
export const SCHEDULE_CONTEXT: InjectionKey<ComputedRef<ScheduleContextValue>> = Symbol("ef-schedule");
