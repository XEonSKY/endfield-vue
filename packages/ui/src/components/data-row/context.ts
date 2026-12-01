import type { ComputedRef, InjectionKey } from "vue";

/** 数据行带当前显示哪几列：容器变窄时逐列收起 */
export interface DataRowLayout {
    /** 走势列 */
    trend: boolean;
    /** 参考值列 */
    reference: boolean;
}

/** 列名的配置；不给 trend 或 reference 就没有那一列 */
export interface DataRowColumns {
    /** 名称那一列的列名 */
    name: string;
    /** 走势列的列名 */
    trend?: string;
    /** 当前值那一列的列名 */
    value: string;
    /** 参考值列的列名 */
    reference?: string;
}

/** 行带把列布局下发给每一行 */
export const DATA_ROW_LAYOUT: InjectionKey<ComputedRef<DataRowLayout>> = Symbol("ef-data-row-layout");

/** 当前值的含义 */
export type DataRowTone = "neutral" | "info" | "accent" | "danger";
