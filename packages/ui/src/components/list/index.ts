import EfList from "./EfList.vue";
import EfListRow from "./EfListRow.vue";

export { default as EfList } from "./EfList.vue";
export { default as EfListRow } from "./EfListRow.vue";
export type { ListRowSize, ListVariant } from "./context";

/** EfList 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type ListProps = InstanceType<typeof EfList>["$props"];

/** EfListRow 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type ListRowProps = InstanceType<typeof EfListRow>["$props"];
