import EfDataRowList from "./EfDataRowList.vue";
import EfDataRow from "./EfDataRow.vue";

export { default as EfDataRowList } from "./EfDataRowList.vue";
export { default as EfDataRow } from "./EfDataRow.vue";
export type { DataRowColumns, DataRowLayout, DataRowTone } from "./context";

/** EfDataRowList 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type DataRowListProps = InstanceType<typeof EfDataRowList>["$props"];

/** EfDataRow 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type DataRowProps = InstanceType<typeof EfDataRow>["$props"];
