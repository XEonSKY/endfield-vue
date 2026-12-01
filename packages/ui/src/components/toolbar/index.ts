import EfToolbar from "./EfToolbar.vue";
import EfToolbarButton from "./EfToolbarButton.vue";
import EfToolbarGroup from "./EfToolbarGroup.vue";
import EfToolbarToggle from "./EfToolbarToggle.vue";
import EfToolbarToggleGroup from "./EfToolbarToggleGroup.vue";
import EfToolbarSeparator from "./EfToolbarSeparator.vue";

export { default as EfToolbar } from "./EfToolbar.vue";
export { default as EfToolbarButton } from "./EfToolbarButton.vue";
export { default as EfToolbarGroup } from "./EfToolbarGroup.vue";
export { default as EfToolbarToggle } from "./EfToolbarToggle.vue";
export { default as EfToolbarToggleGroup } from "./EfToolbarToggleGroup.vue";
export { default as EfToolbarSeparator } from "./EfToolbarSeparator.vue";
export type { ToolbarOrientation, ToolbarSize, ToolbarVariant } from "./types";

/** EfToolbar 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type ToolbarProps = InstanceType<typeof EfToolbar>["$props"];

/** EfToolbarButton 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type ToolbarButtonProps = InstanceType<typeof EfToolbarButton>["$props"];

/** EfToolbarGroup 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type ToolbarGroupProps = InstanceType<typeof EfToolbarGroup>["$props"];

/** EfToolbarToggle 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type ToolbarToggleProps = InstanceType<typeof EfToolbarToggle>["$props"];

/** EfToolbarToggleGroup 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type ToolbarToggleGroupProps = InstanceType<typeof EfToolbarToggleGroup>["$props"];

/** EfToolbarSeparator 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type ToolbarSeparatorProps = InstanceType<typeof EfToolbarSeparator>["$props"];
