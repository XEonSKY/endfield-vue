import EfPanel from "./EfPanel.vue";
import EfPanelHeader from "./EfPanelHeader.vue";
import EfPanelBody from "./EfPanelBody.vue";
import EfPanelRows from "./EfPanelRows.vue";
import EfPanelRow from "./EfPanelRow.vue";

export { default as EfPanel } from "./EfPanel.vue";
export { default as EfPanelHeader } from "./EfPanelHeader.vue";
export { default as EfPanelBody } from "./EfPanelBody.vue";
export { default as EfPanelRows } from "./EfPanelRows.vue";
export { default as EfPanelRow } from "./EfPanelRow.vue";
export type { PanelHeaderLevel, PanelHeaderVariant } from "./types";

/** EfPanel 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type PanelProps = InstanceType<typeof EfPanel>["$props"];

/** EfPanelHeader 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type PanelHeaderProps = InstanceType<typeof EfPanelHeader>["$props"];

/** EfPanelBody 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type PanelBodyProps = InstanceType<typeof EfPanelBody>["$props"];

/** EfPanelRows 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type PanelRowsProps = InstanceType<typeof EfPanelRows>["$props"];

/** EfPanelRow 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type PanelRowProps = InstanceType<typeof EfPanelRow>["$props"];
