import type { ComputedRef, InjectionKey } from "vue";

/** 表头的画法：反转标题带 / 浅灰底 */
export type TableHeaderVariant = "band" | "muted";

/** 行高两档：36 / 44px */
export type TableSize = "sm" | "md";

/** 单元格对齐 */
export type TableAlign = "start" | "center" | "end";

/** 列头当前的排序方向 */
export type TableSortDirection = "ascending" | "descending";

/** 表格向单元格下发的配置 */
export interface TableContextValue {
    /** 表头画法 */
    headerVariant: TableHeaderVariant;
    /** 行高 */
    size: TableSize;
    /** 冻结首列 */
    sticky: boolean;
    /** 表头吸顶 */
    stickyHeader: boolean;
    /** 每隔五行加重一条线 */
    ruled: boolean;
}

/** 单元格要知道自己在表头还是表身里 */
export type TableSection = "head" | "body";

/** 能展开的行下发给展开钮的状态 */
export interface TableRowContextValue {
    /** 当前是否展开 */
    expanded: boolean;
    /** 切换展开状态 */
    toggle: () => void;
    /** 明细那一行的 id，展开时给 aria-controls */
    detailId: string;
}

/** 表格配置的注入键；默认值让子组件可以独立使用 */
export const TABLE_CONTEXT: InjectionKey<ComputedRef<TableContextValue>> = Symbol("ef-table");

/** 表头 / 表身区段的注入键 */
export const TABLE_SECTION: InjectionKey<TableSection> = Symbol("ef-table-section");

/** 行状态的注入键，不在能展开的行里时为 null */
export const TABLE_ROW_CONTEXT: InjectionKey<ComputedRef<TableRowContextValue | null>> = Symbol("ef-table-row");

/** 没有 Table 包裹时使用的默认配置 */
export const TABLE_CONTEXT_DEFAULT: TableContextValue = {
    headerVariant: "band",
    size: "md",
    sticky: false,
    stickyHeader: false,
    ruled: false
};
