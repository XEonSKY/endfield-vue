import EfTable from "./EfTable.vue";
import EfTableHead from "./EfTableHead.vue";
import EfTableBody from "./EfTableBody.vue";
import EfTableRow from "./EfTableRow.vue";
import EfTableHeaderCell from "./EfTableHeaderCell.vue";
import EfTableCell from "./EfTableCell.vue";
import EfTableExpander from "./EfTableExpander.vue";

export { default as EfTable } from "./EfTable.vue";
export { default as EfTableHead } from "./EfTableHead.vue";
export { default as EfTableBody } from "./EfTableBody.vue";
export { default as EfTableRow } from "./EfTableRow.vue";
export { default as EfTableHeaderCell } from "./EfTableHeaderCell.vue";
export { default as EfTableCell } from "./EfTableCell.vue";
export { default as EfTableExpander } from "./EfTableExpander.vue";
export type {
    TableAlign,
    TableHeaderVariant,
    TableSize,
    TableSortDirection
} from "./context";

/** EfTable 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type TableProps = InstanceType<typeof EfTable>["$props"];

/** EfTableHead 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type TableHeadProps = InstanceType<typeof EfTableHead>["$props"];

/** EfTableBody 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type TableBodyProps = InstanceType<typeof EfTableBody>["$props"];

/** EfTableRow 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type TableRowProps = InstanceType<typeof EfTableRow>["$props"];

/** EfTableHeaderCell 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type TableHeaderCellProps = InstanceType<typeof EfTableHeaderCell>["$props"];

/** EfTableCell 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type TableCellProps = InstanceType<typeof EfTableCell>["$props"];

/** EfTableExpander 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type TableExpanderProps = InstanceType<typeof EfTableExpander>["$props"];
